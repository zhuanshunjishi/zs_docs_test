# L2 数据上报

[SDK 接口参考](./07-sdk-api-reference.md) | [回调、数据类型与状态](./08-callbacks-data-types-and-status-reference.md)

## 回调注册

v1.0.1 通过 `client.GetDogHandler()` 取得四足处理器。在该对象上注册两类回调：数据回调接收测量值和状态事件，控制回调接收命令应答。详见[新旧注册方式对照](./sdk-version-compatibility.md#callback-migration)。

下面是可独立编译的 C++17 示例。参照[自建工程](./06-sdk-quickstart.md#自建-cmake-工程)编译，运行时只传机器人 IP。示例会临时开启 20 Hz 的速度上报，观测约 2 秒，然后请求关闭上报。请在允许调整订阅的环境运行。

`dog`、`data` 和 `ack` 在同一个 `main()` 中创建。先注册回调，再调用 [`Connect()`](./07-01-connection-and-device-info.md#connect)。`1000` 是同步发送超时（毫秒），配置应答另等 2 秒。

::: details 展开 C++ 示例源码
```cpp
#include <atomic>
#include <chrono>
#include <cstdint>
#include <iostream>
#include <memory>
#include <thread>
#include "robot_sdk/dog_handler.hpp"

using namespace robot_sdk;
using namespace std::chrono_literals;
using Clock = std::chrono::steady_clock;

struct Data final : IDogDataCallback {
    std::atomic<unsigned> samples{0};

    void OnSpeedData(const SpeedData&) override {
        ++samples;
    }
};

struct Ack final : IDogControlCallback {
    std::atomic<int> frequency_hz{-1};

    void OnSpeedReportConfig(bool on, std::uint32_t hz) override {
        frequency_hz = on ? static_cast<int>(hz) : 0;
    }
};

int main(int argc, char** argv) {
    if (argc != 2) return 1;
    auto data = std::make_shared<Data>();
    auto ack = std::make_shared<Ack>();
    auto interrupted = std::make_shared<std::atomic_bool>(false);
    SDKClient client;
    auto dog = client.GetDogHandler();
    dog->SetDataCallback(data);
    dog->SetControlCallback(ack);
    client.SetConnectionStateHandler([interrupted](const ConnectionStateEvent& e) {
        if (e.old_state == ConnectionState::CONNECTED &&
            e.new_state != ConnectionState::CONNECTED) {
            interrupted->store(true);
        }
    });
    if (auto ec = client.Connect(argv[1], "8082", true)) {
        std::cerr << "Connect: " << ec.message() << '\n';
        return 1;
    }

    auto configure = [&](bool enable) {
        ack->frequency_hz = -1;
        auto ec = dog->SetSpeedReportConfig(enable, enable ? 20 : 0, 1000);
        if (ec) {
            std::cerr << "SetSpeedReportConfig: " << ec.message() << '\n';
            return false;
        }
        const auto deadline = Clock::now() + 2s;
        while (ack->frequency_hz == -1 && client.IsConnected()
               && Clock::now() < deadline) {
            std::this_thread::sleep_for(10ms);
        }
        const int hz = ack->frequency_hz.load();
        std::cout << "ack_hz=" << hz << '\n';
        return client.IsConnected() && (enable ? hz > 0 : hz == 0);
    };

    const bool enabled = configure(true);
    bool measured = false;
    if (enabled && !interrupted->load()) {
        const auto start = Clock::now();
        const int rate = ack->frequency_hz.load();
        const unsigned before = data->samples.load();
        std::this_thread::sleep_for(2s);
        const unsigned count = data->samples.load() - before;
        const auto elapsed = Clock::now() - start;
        const double seconds = std::chrono::duration<double>(elapsed).count();
        if (client.IsConnected() && !interrupted->load() && rate > 0 &&
            rate == ack->frequency_hz.load() && seconds > 0) {
            std::cout << "samples=" << count << " received_hz=" << count / seconds << '\n';
            measured = count > 0;
        } else {
            std::cerr << "Measurement interrupted\n";
        }
    }
    const bool disabled = enabled && !interrupted->load() &&
                          client.IsConnected() && configure(false);
    const auto ec = client.Disconnect(true);
    if (ec) std::cerr << ec.message() << '\n';
    return measured && disabled && !ec ? 0 : 1;
}
```
:::

`ack_hz=-1` 表示在等待窗口内尚未收到配置应答，`0` 表示关闭。开启时先核对应答频率，再核对[实际到达率](#speed-measurement)。若连接中断或状态改变，请丢弃该次测量，重新核对订阅状态。

调用 `dog->SetControlCallback(nullptr)` 取消控制应答回调，调用 `dog->SetDataCallback(nullptr)` 取消数据回调。取消注册后，已经开始执行的回调会继续执行完毕。

## 数据上报配置

| 接口 | 参数 | 数据回调 |
| --- | --- | --- |
| `SetImuConfig(freq)` | 参数和频率存在[版本资料差异](#imu-reporting)，需结合设备应答核对 | [`OnImuData()`](./08-callbacks-data-types-and-status-reference.md#data-events) |
| `SetLuxConfig(on)` | v1.0.1 能力表将 L2 各型号列为不支持 | [`OnLuxData()`](./08-callbacks-data-types-and-status-reference.md#data-events) |
| `SetMcConfig(on)` | 开关，开启后 50 Hz | [`OnMcData()`](./08-callbacks-data-types-and-status-reference.md#data-events) |
| `SetSpeedReportConfig(on, frequency)` | 开启时为 1 至 50 Hz。官方 data.cpp 关闭时传 `false, 0` | [`OnSpeedData()`](./08-callbacks-data-types-and-status-reference.md#data-events) |
| `SetJointStateConfig(on)` | 开关 | [`OnJointStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) |

### 核对 IMU 上报频率 {#imu-reporting}

[头文件](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp#L139-L141)声明的首个参数为 `int freq`。v1.0.1 各份资料对它的解释存在差异。

| 依据 | 资料中的写法 |
| --- | --- |
| [接口说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L523-L529)与[回调说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_callback_zh.md#L85) | `0` 关闭，`1` 开启，列出的频率为 200 Hz |
| [数据类型说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_type_zh.md#L221) | 频率范围为 0 至 100 Hz，`0` 关闭 |
| [通用示例 data.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L185-L191) | 开启时传 `200`，关闭时传 `0` |
| [协议 1.3.0 的 IMU 示例](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L1135-L1140) | 应答示例为 `freq=100`。该文标题标注“中狗”，用于对照协议字段 |

确认 L2 的实际行为时，记录机型、系统与 SDK 版本、请求参数和 [`OnImuConfig(int freq)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 的回值。对连续的 `OnImuData()` 记录单调时钟接收时间，按下节方法统计，分别保留请求值、应答值和实际到达率。

### 如何测量速度上报的实际到达率 {#speed-measurement}

[`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L214-L218) 请求 20 Hz。应答确认配置，数据回调计数反映应用实际收到的报告。

<SdkFlow variant="callbacks" />

在应答 [`OnSpeedReportConfig()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 到达后开始计时。**平均到达率（Hz）= [`OnSpeedData()`](./08-callbacks-data-types-and-status-reference.md#data-events) 计数增量 ÷ 实际经过的秒数**。例如，2.00 秒内新增 38 次回调，平均到达率为 19 Hz（计算示例）。速度分量和单位见 [`SpeedData`](./08-callbacks-data-types-and-status-reference.md#speeddata-与-jointstatedata)。
