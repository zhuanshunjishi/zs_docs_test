# L2 外设与相机

[SDK 接口参考](./07-sdk-api-reference.md) | [L2 SDK 控制流程](./09-control-ownership-tasks-and-peripherals.md)

v1.0.1 中，先通过 `auto dog = client.GetDogHandler();` 取得四足处理器，再[注册回调](./07-03-data-reporting.md#回调注册)。本页接口均由 `DogHandler` 提供。例如，`dog->UpdateCameraBitrate(cmd)` 设置编码码率，`OnUpdateCameraBitrateAck()` 返回设备实际采用的值。

## 灯光接口

补光灯用于照明。[状态 LED](#led-控制)用于显示设备状态、告警、任务或用户事件，具有独立的控制模式。

```cpp
std::error_code FrontLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
std::error_code AutoModeLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

| 接口 | 功能 | 设备应答 | [`RobotState`](./08-callbacks-data-types-and-status-reference.md#robotstate) 字段 |
| --- | --- | --- | --- |
| `FrontLight()` | 开关前补光灯 | [`OnFrontLight(bool on)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | `front_fill_light` |
| `AutoModeLight()` | 开关自动补光模式 | [`OnAutoModeLight(bool on)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | `auto_mode_light` |

两个函数的 `on` 参数均为 `true` 时开启，`false` 时关闭。手动开关前补光灯会关闭自动补光模式。通过 [RobotState 状态上报](./08-callbacks-data-types-and-status-reference.md#robotstate)读取当前状态。

L2 系列不支持 `BackLight()`（后补光灯）。调用该接口时，SDK 返回 [`Errc::UnsupportedDeviceOperation`](./07-sdk-api-reference.md#通用参数和返回值)，不发送命令。

## 相机码率

### UpdateCameraBitrate

```cpp
std::error_code UpdateCameraBitrate(
    CameraBitrateCmd cmd, int timeout_ms = 0, WriteHandler handler = ...);
```

| 字段 | 取值 |
| --- | --- |
| `camera_name` | `camera_front` 或 `camera_back` |
| `camera_bps` | 初值为 `0`。发送前填写 50,000 至 100,000,000 bit/s 范围内的码率。 |

设备生效值通过 [`OnUpdateCameraBitrateAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 返回。

图像格式、分辨率和 Topic 路径见[相机节点与 Topic 配置](./camera-topic-configuration.md)。

<a id="外设电源"></a>

## 外设供电控制

先用 [`PeripheralPower`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L339-L346) 的枚举项指定通道。排查通信日志时再核对[协议 `target`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L870-L887)。

| C++ `power` 字段 | 枚举值 | 协议 `target` | 协议中的含义 |
| --- | ---: | ---: | --- |
| `PeripheralPower::L2_24V` | 4 | 826 | L2 24 V 外设电源 |
| `PeripheralPower::L2_AVIA` | 5 | 827 | L2 航插口 |

代码中的 `power` 使用第一列。连接器的物理位置、针脚和供电限制见[硬件接口](./03-hardware-interfaces-and-system-architecture.md#power-limits)。现场使用前，按对应板卡和线束资料核实每个通道控制的实际输出。

```cpp
struct PowerCtrlCfg {
    PeripheralPower power = PeripheralPower::UNKNOWN;
    bool enable = false;
};

std::error_code SetPeriphPower(
    const PowerCtrlCfg& cfg, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code GetPeriphPower(
    const PowerCtrlCfg& cfg, int timeout_ms = 0, WriteHandler handler = ...);
```

| 操作 | `PowerCtrlCfg` 入参 | 应答如何解读 |
| --- | --- | --- |
| `dog->SetPeriphPower(cfg)` | 填写 `power` 和 `enable` | [`OnSetPeriphPower()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 回显所请求的通道和开关状态 |
| `dog->GetPeriphPower(cfg)` | 指定 `power` | [`OnGetPeriphPower()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 返回查询结果。先核对 `ack.power`，再读取 `ack.enable` |

需要确认设备端状态时，在收到设置回显后发起查询，最后核对外设实际供电。详见[设置与查询语义](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L697-L708)。

### 供电安全

- 调用接口前，必须确认当前系统中的协议通道与 M12 的 24 V 输出、M14 的 VBAT 输出的对应关系，见[接口功能与参数](./03-hardware-interfaces-and-system-architecture.md#接口功能与参数)。
- M12 的 24 V 输出与 M14 的 VBAT 输出各自的总功率均不超过 100 W。外设接入前确认 VBAT 的实际输出电压。
- 上电前检查外设额定电压、极性、启动电流和线束绝缘。
- 关闭通道前先让外设完成数据保存和正常停止。
- 应答成功后仍应通过外设状态或电压检测确认实际供电。
- 不得用软件开关代替保险、急停或硬件隔离。

## LED 控制

L2 系列通过三个状态 LED 接口的 SDK 机型能力检查。可点亮的灯组取决于设备的实际配置。[接口能力表](./07-sdk-api-reference.md#接口能力表)

### 接口与应答

#### SetLedAutoMode

```cpp
std::error_code SetLedAutoMode(
    bool auto_mode, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`auto_mode` 为 `true` 时启用自动模式，为 `false` 时切换到手动模式。从 [`OnSetLedAutoMode(const LedAutoModeAck& ack)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 的 `ack.auto_mode` 字段确认设备应答的模式。

#### GetLedAutoMode

```cpp
std::error_code GetLedAutoMode(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

[`OnGetLedAutoMode(const LedAutoModeAck& ack)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 返回查询结果。`ack.auto_mode` 为 `true` 表示自动模式，为 `false` 表示手动模式。

#### SetLedCommand

```cpp
std::error_code SetLedCommand(
    const LedCommand& cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

当 `cmd.id` 为 [`LedId::UNKNOWN`](#灯组、灯效与参数) 或 `cmd.effect` 为 [`LedEffect::UNKNOWN`](#灯组、灯效与参数) 时，SDK 直接返回 [`std::errc::invalid_argument`](./07-sdk-api-reference.md#通用参数和返回值)。通过 [`OnSetLedCommand(const LedCommandAck& ack)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 读取设备对分组、灯效、颜色和周期的应答。

调用前使用 [`dog->SetControlCallback()`](./07-03-data-reporting.md#回调注册) 注册 [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback)。`timeout_ms == 0` 时异步发送，先检查函数返回值是否成功提交请求，再从 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) 获取发送结果。[`timeout_ms > 0`](./07-sdk-api-reference.md#通用参数和返回值) 时同步等待发送完成或超时，结果由函数返回值报告。设备结果以控制应答为准，实际灯效通过现场观察确认。

### 灯组、灯效与参数

```cpp
struct LedColor {
    uint8_t r = 0;
    uint8_t g = 0;
    uint8_t b = 0;
    uint8_t a = 0;
};

struct LedCommand {
    LedId id = LedId::UNKNOWN;
    LedEffect effect = LedEffect::UNKNOWN;
    LedColor color;
    uint32_t duration_ms = 0;
};
```

| `LedCommand` 字段 | 说明 |
| --- | --- |
| `id` | 状态 LED 分组 |
| `effect` | 灯效 |
| `color` | RGBA 颜色，`r`、`g`、`b`、`a` 各通道范围为 0 至 255 |
| `duration_ms` | 周期或闪烁间隔，单位为 ms。`OFF` 和 `ON` 通常填 `0`。呼吸和闪烁灯效填写所需周期或间隔，例如 300 ms。 |

| `LedId` | 含义 |
| --- | --- |
| `ALL` | 全部 LED |
| `FRONT` | 前部 LED |
| `BACK` | 后部状态 LED 分组 |

| `LedEffect` | 协议值 | 含义 |
| --- | --- | --- |
| `OFF` | `off` | 关闭 |
| `ON` | `on` | 常亮 |
| `BREATH` | `breath` | 呼吸 |
| `BLINK` | `blink` | 闪烁 |
| `BLINK_TRANSIENT` | `blink_transient` | 瞬时闪烁 |

### 自动与手动模式

| 模式 | 使用方式 |
| --- | --- |
| 手动 | 调用 [`SetLedAutoMode(false)`](#setledautomode) 后，等待 [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认 `ack.auto_mode == false`，再调用 [`SetLedCommand()`](#setledcommand)。应用负责管理灯态，设备停止按运行状态自动切换灯效。 |
| 自动 | 调用 [`SetLedAutoMode(true)`](#setledautomode) 后，等待 [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认 `ack.auto_mode == true`。设备根据当前状态和事件管理灯效，[`SetLedCommand()`](#setledcommand) 提交用户事件。 |

下表是官方指南给出的自动模式参考优先级。实际显示、持续时间和中断行为由设备端决定，较高优先级的事件可覆盖较低优先级的灯效。

| 优先级（从高到低） | 事件 |
| --- | --- |
| 1 | 系统故障或急停 |
| 2 | 告警 |
| 3 | 低电量 |
| 4 | 用户灯效事件 |
| 5 | 任务执行状态 |
| 6 | 正常运行状态 |

### 调用示例

以下片段演示单条 LED 命令。`sendLed()` 先检查请求提交结果，再等 `WriteHandler` 的发送结果与 `OnSetLedCommand()` 的应答。只在应用线程调用。示例等待窗口为 2 秒。

连接前创建 `auto result = std::make_shared<LedResult>();`，在四足处理器上调用 `dog->SetControlCallback(result)`。本例的 `result` 只对应一次请求。若工程已有控制回调，将应答处理合并到现有对象中。

::: details 展开 C++ 示例源码
```cpp
#include <chrono>
#include <condition_variable>
#include <iostream>
#include <memory>
#include <mutex>
#include <optional>
#include "robot_sdk/dog_handler.hpp"

using namespace robot_sdk;

struct LedResult final : IDogControlCallback {
    std::mutex mutex;
    std::condition_variable changed;
    std::optional<std::error_code> sent;
    std::optional<LedCommandAck> reply;

    void OnSetLedCommand(const LedCommandAck& ack) override {
        std::lock_guard<std::mutex> lock(mutex);
        reply = ack;
        changed.notify_one();
    }
};

bool sendLed(DogHandler& dog, const std::shared_ptr<LedResult>& result,
             const LedCommand& command) {
    auto ec = dog.SetLedCommand(command, 0,
        [result](const std::error_code& error, std::size_t) {
            std::lock_guard<std::mutex> lock(result->mutex);
            result->sent = error;
            result->changed.notify_one();
        });
    if (ec) {
        std::cerr << "Submission failed: " << ec.message() << '\n';
        return false;
    }

    std::unique_lock<std::mutex> lock(result->mutex);
    const bool ready = result->changed.wait_for(lock, std::chrono::seconds(2), [&] {
        return result->sent && (*result->sent || result->reply.has_value());
    });
    const auto sent = result->sent;
    const auto reply = result->reply;
    lock.unlock();

    if (!ready) {
        std::cerr << (sent ? "LED acknowledgment timeout\n" : "Send timeout\n");
        return false;
    }
    if (*sent) {
        std::cerr << "Send failed: " << sent->message() << '\n';
        return false;
    }
    const auto& a = *reply;
    const auto& c = command.color;
    const bool matches = a.id == command.id && a.effect == command.effect &&
        a.duration_ms == command.duration_ms && a.color.r == c.r &&
        a.color.g == c.g && a.color.b == c.b && a.color.a == c.a;
    if (!matches) std::cerr << "LED acknowledgment differs from request\n";
    return matches;
}
```
:::

确认控制权并收到 [`SetLedAutoMode(false)`](#setledautomode) 的手动模式应答后，在应用线程中请求橙色闪烁。应答字段匹配后还要观察设备灯效。

```cpp
const LedCommand manual_effect{LedId::ALL, LedEffect::BLINK, {255, 128, 0, 255}, 300};
const bool acknowledged = sendLed(*dog, result, manual_effect);
```

手动测试结束后，调用 `SetLedAutoMode(true)` 并确认自动模式已恢复。以下两条是自动模式下的备选参数，分别用于请求蓝色瞬时闪烁和清除用户灯效。每次调用沿用上例的检查步骤，前一条请求的结果已明确后再发下一条。

```cpp
const LedCommand user_event{LedId::ALL, LedEffect::BLINK_TRANSIENT, {0, 0, 255, 255}, 500};
const LedCommand clear_event{LedId::ALL, LedEffect::OFF, {0, 0, 0, 255}, 0};
```

联调时可先用 [`GetLedAutoMode()`](#getledautomode) 查询模式，再核对设备应答和实际显示。[SDK 示例](./10-examples-and-troubleshooting.md#led-cpp) · [官方 LED 指南](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_led_control_zh.md)
