# Genisom L2 Peripherals and Cameras

[SDK API Reference](./07-sdk-api-reference.md) | [Genisom L2 SDK Control Workflow](./09-control-ownership-tasks-and-peripherals.md)

In v1.0.1, call `auto dog = client.GetDogHandler();` before [registering callbacks](./07-03-data-reporting.md#callback-registration). All methods on this page belong to `DogHandler`. For example, `dog->UpdateCameraBitrate(cmd)` sets the encoder bitrate and `OnUpdateCameraBitrateAck()` reports the applied value.

## Lighting APIs

Fill lights provide illumination. [Status LEDs](#led-control) indicate device states, warnings, tasks, or user events and have their own control mode.

```cpp
std::error_code FrontLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
std::error_code AutoModeLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

| API | Purpose | Device Acknowledgment | [`RobotState`](./08-callbacks-data-types-and-status-reference.md#robotstate) Field |
| --- | --- | --- | --- |
| `FrontLight()` | Turn the front fill light on or off | [`OnFrontLight(bool on)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | `front_fill_light` |
| `AutoModeLight()` | Enable or disable automatic fill lighting | [`OnAutoModeLight(bool on)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | `auto_mode_light` |

For both functions, set `on` to `true` to enable the feature or `false` to disable it. Turning the front fill light on or off manually disables automatic fill lighting. Read the current state from [RobotState reports](./08-callbacks-data-types-and-status-reference.md#robotstate).

The Genisom L2 series does not support `BackLight()` (rear fill light). Calling it returns [`Errc::UnsupportedDeviceOperation`](./07-sdk-api-reference.md#common-parameters-and-return-values) without sending the command.

## Camera Bitrate

### UpdateCameraBitrate

```cpp
std::error_code UpdateCameraBitrate(
    CameraBitrateCmd cmd, int timeout_ms = 0, WriteHandler handler = ...);
```

| Field | Allowed Values |
| --- | --- |
| `camera_name` | `camera_front` or `camera_back` |
| `camera_bps` | The initial value is `0`. Set a value from 50,000 to 100,000,000 bit/s before sending. |

[`OnUpdateCameraBitrateAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) reports the bitrate applied by the device.

See [Camera Nodes and Topic Configuration](./camera-topic-configuration.md) for image formats, resolutions, and topic paths.

<a id="peripheral-power"></a>

## Peripheral Power Control

Use a [`PeripheralPower`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L339-L346) member in C++. When reading communication logs, compare it with the [protocol target](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L870-L887).

| C++ `power` field | Enum value | Protocol `target` | Protocol description |
| --- | ---: | ---: | --- |
| `PeripheralPower::L2_24V` | 4 | 826 | L2 24 V peripheral power |
| `PeripheralPower::L2_AVIA` | 5 | 827 | L2 aviation connector |

Use the first column in your C++ configuration. See [hardware interfaces](./03-hardware-interfaces-and-system-architecture.md#power-limits) for connector locations and power limits. Verify the physical output controlled by each channel against the board and harness documentation for your unit.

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

| Operation | `PowerCtrlCfg` input | How to read the reply |
| --- | --- | --- |
| `dog->SetPeriphPower(cfg)` | Set `power` and `enable`. | [`OnSetPeriphPower()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) echoes the requested channel and switch state. |
| `dog->GetPeriphPower(cfg)` | Specify `power`. | [`OnGetPeriphPower()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) reports the queried state. Match `ack.power` before reading `ack.enable`. |

To verify state after a change, query the channel after the setting acknowledgment. Then verify power at the peripheral. See [setting and querying power](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L697-L708).

### Power Safety

- Before calling either API, verify which protocol channels correspond to the M12 connector's 24 V output and the M14 connector's VBAT output on the current system. See [Interface Functions and Specifications](./03-hardware-interfaces-and-system-architecture.md#interface-functions-and-specifications).
- The M12 connector's 24 V output and the M14 connector's VBAT output each have a total power limit of 100 W. Verify the actual VBAT voltage before connecting a peripheral.
- Check the peripheral's rated voltage, polarity, and startup current, and inspect the cable insulation before enabling power.
- Let the peripheral save its data and shut down normally before disabling the channel.
- After a successful acknowledgment, verify power at the peripheral by checking its state or measuring voltage.
- Do not substitute software switching for fuses, emergency stops, or hardware isolation.

## LED Control

Genisom L2 series models pass the SDK capability check for all three status LED APIs. The available LED groups depend on the device configuration. [API Support by Model](./07-sdk-api-reference.md#api-support-by-model)

### APIs and Acknowledgments

#### SetLedAutoMode

```cpp
std::error_code SetLedAutoMode(
    bool auto_mode, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Set `auto_mode` to `true` for automatic mode or `false` for manual mode. Read `ack.auto_mode` in [`OnSetLedAutoMode(const LedAutoModeAck& ack)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) to confirm the mode acknowledged by the device.

#### GetLedAutoMode

```cpp
std::error_code GetLedAutoMode(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

[`OnGetLedAutoMode(const LedAutoModeAck& ack)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) reports the current mode. `ack.auto_mode` is `true` for automatic mode and `false` for manual mode.

#### SetLedCommand

```cpp
std::error_code SetLedCommand(
    const LedCommand& cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

The SDK immediately returns [`std::errc::invalid_argument`](./07-sdk-api-reference.md#common-parameters-and-return-values) if `cmd.id` is [`LedId::UNKNOWN`](#led-groups-effects-and-parameters) or `cmd.effect` is [`LedEffect::UNKNOWN`](#led-groups-effects-and-parameters). [`OnSetLedCommand(const LedCommandAck& ack)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) reports the device's acknowledgment of the group, effect, color, and period.

Register an [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) with [`dog->SetControlCallback()`](./07-03-data-reporting.md#callback-registration) before issuing commands. With `timeout_ms == 0`, check the function return value for submission and [`WriteHandler`](./07-sdk-api-reference.md#common-parameters-and-return-values) for the asynchronous send result. With [`timeout_ms > 0`](./07-sdk-api-reference.md#common-parameters-and-return-values), the SDK waits for sending to complete or time out and returns that result. Check the control acknowledgment for the device result and observe the LEDs to verify the displayed effect.

### LED Groups, Effects, and Parameters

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

| [`LedCommand`](#led-groups-effects-and-parameters) Field | Description |
| --- | --- |
| `id` | Status LED group |
| `effect` | Lighting effect |
| `color` | RGBA color with `r`, `g`, `b`, and `a` each ranging from 0 to 255 |
| `duration_ms` | Period or blink interval in ms. Use `0` for `OFF` and `ON` in typical cases. For breathing or blinking effects, set the intended period or interval, such as 300 ms. |

| [`LedId`](#led-groups-effects-and-parameters) | Meaning |
| --- | --- |
| `ALL` | All LEDs |
| `FRONT` | Front LEDs |
| `BACK` | Rear status LED group |

| [`LedEffect`](#led-groups-effects-and-parameters) | Protocol Value | Meaning |
| --- | --- | --- |
| `OFF` | `off` | Off |
| `ON` | `on` | Steady on |
| `BREATH` | `breath` | Pulsing |
| `BLINK` | `blink` | Blinking |
| `BLINK_TRANSIENT` | `blink_transient` | Brief blinking |

### Automatic and Manual Modes

| Mode | How to Use It |
| --- | --- |
| Manual | Call [`SetLedAutoMode(false)`](#setledautomode) and wait for [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) to report `ack.auto_mode == false` before calling [`SetLedCommand()`](#setledcommand). The application manages the LED state. The device stops switching effects based on its operating state. |
| Automatic | Call [`SetLedAutoMode(true)`](#setledautomode) and wait for [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) to report `ack.auto_mode == true`. The device manages effects according to states and events. [`SetLedCommand()`](#setledcommand) submits a user event. |

The table shows the official guide's reference priority order in automatic mode. The device decides whether an effect appears, how long it stays visible, and when a higher-priority event preempts it.

| Priority (Highest First) | Event |
| --- | --- |
| 1 | System fault or emergency stop |
| 2 | Warning |
| 3 | Low battery |
| 4 | User LED event |
| 5 | Task execution state |
| 6 | Normal operation |

### Usage Examples

This example tracks a single LED command. `sendLed()` checks submission, then waits up to two seconds on the application thread for the `WriteHandler` result and the `OnSetLedCommand()` acknowledgment.

Before connecting, create `auto result = std::make_shared<LedResult>();` and register it with `dog->SetControlCallback(result)`. Use the result object for one request only. If your project already has a control callback, integrate the acknowledgment logic into that object.

::: details Show C++ example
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

After confirming ownership and receiving the manual-mode acknowledgment for [`SetLedAutoMode(false)`](#setledautomode), request an orange blink from the application thread. Check the physical LEDs even if the acknowledgment matches.

```cpp
const LedCommand manual_effect{LedId::ALL, LedEffect::BLINK, {255, 128, 0, 255}, 300};
const bool acknowledged = sendLed(*dog, result, manual_effect);
```

Restore automatic mode with `SetLedAutoMode(true)` and verify its acknowledgment. The next two alternatives request a brief blue blink or clear a user effect. Use the same checks with a fresh result for each request. Resolve the previous request before sending another one.

```cpp
const LedCommand user_event{LedId::ALL, LedEffect::BLINK_TRANSIENT, {0, 0, 255, 255}, 500};
const LedCommand clear_event{LedId::ALL, LedEffect::OFF, {0, 0, 0, 255}, 0};
```

During integration, query the current mode with [`GetLedAutoMode()`](#getledautomode), check the device acknowledgments, and observe the LEDs. [SDK Example](./10-examples-and-troubleshooting.md#led-cpp) · [Official LED Guide](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_led_control_en.md)
