# 数据上报

[接口概览](./06-sdk-api-reference.md) | [通用参数和返回值](./06-sdk-api-reference.md#通用参数和返回值)

## 回调设置

通过 `client.GetDogHandler()` 获取 [`DogHandler`](./06-sdk-api-reference.md#sdk-versions)，在 `Connect()` 之前完成[回调注册](./07-callbacks-data-types-and-status-reference.md#注册回调示例)。`dog->SetDataCallback()` 注册 [`IDogDataCallback`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)，接收状态、传感器数据和控制权事件。`dog->SetControlCallback()` 注册 [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback)，接收配置和控制应答。

调用 `dog->SetControlCallback(nullptr)` 取消控制应答回调，调用 `dog->SetDataCallback(nullptr)` 取消数据回调。取消注册后，已经开始执行的回调会继续执行完毕。

## 数据上报配置

机器人默认上报 [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) 和[故障信息](./07-callbacks-data-types-and-status-reference.md#故障数据)。读取下表中的传感器数据时，先注册回调，再从应用线程调用对应的配置接口。

<div class="m1-reference-table" data-preview-side>

| 配置接口 | 配置应答 | 数据回调与结构体 | 设置与核对 |
| --- | --- | --- | --- |
| `SetImuConfig` | [`OnImuConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnImuData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`ImuData`](./07-callbacks-data-types-and-status-reference.md#imudata) | 上报频率见[IMU 资料差异](#imu-reporting)，记录设备实际应答和接收速率。 |
| `SetLuxConfig` | [`OnLuxConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnLuxData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`LuxData`](./07-callbacks-data-types-and-status-reference.md#luxdata) | M1 系列支持照度上报。`true` 开启，目标频率 1 Hz。 |
| `SetMcConfig` | [`OnMcConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnMcData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`MotionData`](./07-callbacks-data-types-and-status-reference.md#motiondata) | `on` 开关运动数据上报，开启后固定为 50 Hz。 |
| `SetSpeedReportConfig` | [`OnSpeedReportConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnSpeedData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`SpeedData`](./07-callbacks-data-types-and-status-reference.md#speeddata-和-jointstatedata) | 开启时为 1–50 Hz。关闭时传 `false, 0`。见[测速示例](#speed-measurement)。 |
| `SetJointStateConfig` | [`OnJointStateConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnJointStateData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`JointStateData`](./07-callbacks-data-types-and-status-reference.md#speeddata-和-jointstatedata) | 通过 `on` 开关高层关节上报。低层复合反馈见[关节会话](./09-lowlevel.md#session)。 |

</div>

<details>
<summary>查看这五个接口的 C++ 原型</summary>

原型中的 `...` 代表默认回调。`timeout_ms` 和 `WriteHandler` 的用法见[如何判断调用结果](./06-sdk-api-reference.md#command-results)。

```cpp
std::error_code SetImuConfig(int freq, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetLuxConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetMcConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetSpeedReportConfig(bool on, uint32_t frequency, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetJointStateConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...);
```

</details>

### 核对 IMU 上报频率 {#imu-reporting}

[头文件](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp#L139-L141)声明的首个参数为 `int freq`。v1.0.1 各份资料对它的解释存在差异。

| 依据 | 资料中的写法 |
| --- | --- |
| [接口说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L523-L529)与[回调说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_callback_zh.md#L85) | `0` 关闭，`1` 开启，列出的频率为 200 Hz |
| [数据类型说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_type_zh.md#L221) | 频率范围为 0 至 100 Hz，`0` 关闭 |
| [通用示例 data.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L185-L191) | 开启时传 `200`，关闭时传 `0` |
| [协议 1.3.0 的 IMU 示例](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L1135-L1140) | 应答示例为 `freq=100`。协议另列出[固定目标上限](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L617) |

确认 M1 的实际行为时，记录机型、系统与 SDK 版本、请求参数和 [`OnImuConfig(int freq)`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 的回值。对连续的 `OnImuData()` 记录单调时钟接收时间，按下节方法统计，分别保留请求值、应答值和实际到达率。

### 如何测量速度上报的实际到达率 {#speed-measurement}

[`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L214-L218) 请求 20 Hz。应答确认配置，数据回调计数反映应用实际收到的报告。

<SdkFlow variant="callbacks" />

在应答 [`OnSpeedReportConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 到达后开始计时。**平均到达率（Hz）= [`OnSpeedData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback) 计数增量 ÷ 实际经过的秒数**。例如，2.00 秒内新增 38 次回调，平均到达率为 19 Hz（计算示例）。速度分量和单位见 [`SpeedData`](./07-callbacks-data-types-and-status-reference.md#speeddata-和-jointstatedata)。

下面是可独立编译的 C++17 示例。参照[自建工程](./04-sdk-quickstart.md#自定义-cmake-项目)编译，运行时只传机器人 IP。示例会临时开启 20 Hz 的速度上报，观测约 2 秒，然后请求关闭上报。请在允许调整订阅的环境运行。

`dog`、`data` 和 `ack` 在同一个 `main()` 中创建。先注册回调，再调用 [`Connect()`](./06-01-connection-and-device-info.md#connect)。`1000` 是同步发送超时（毫秒），配置应答另等 2 秒。

::: details 展开速度订阅示例（C++17）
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
