# Peripherals and Cameras

[Overview of interfaces](./06-sdk-api-reference.md) | [Common parameters and return values](./06-sdk-api-reference.md#common-parameters-and-return-values)

Use the [`DogHandler`](./06-sdk-api-reference.md#sdk-versions) returned by `auto dog = client.GetDogHandler();`. [Register callbacks](./06-03-data-reporting.md#callback-settings) before connecting, then check device type and ownership.

## Lights and Sensor Switches {#lights-and-sensor-switches}

The front and rear fill lights provide illumination. The [status LEDs](#led-effects) indicate faults, emergency stops, task status, and custom events.

```cpp
std::error_code FrontLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
std::error_code BackLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
std::error_code AutoModeLight(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
std::error_code ObstacleAvoidance(bool on, int timeout_ms = 0, WriteHandler handler = ...);
```

| Function | Behavior | Device Acknowledgment | [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) Field |
| --- | --- | --- | --- |
| `FrontLight()` | Turn the front fill light on or off | `OnFrontLight(bool on)` | `front_fill_light` |
| `BackLight()` | Turn the rear fill light on or off | `OnBackLight(bool on)` | `back_fill_light` |
| `AutoModeLight()` | Enable or disable automatic fill lighting | `OnAutoModeLight(bool on)` | `auto_mode_light` |
| `ObstacleAvoidance()` | Enable or disable obstacle stop | `OnObstacleAvoidance(bool on)` | `obstacle_avoidance` |

For all four functions, pass `true` to enable the feature or `false` to disable it. Setting a fill light manually through `FrontLight()` or `BackLight()` disables automatic fill lighting. Call `AutoModeLight(true)` to restore it.

`BackLight()` returns [`Errc::UnsupportedDeviceOperation`](./06-sdk-api-reference.md#errors) if the device does not support rear fill light control. See the [official API capability matrix](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_api_capability_en.md) for support by model.

## Camera Bitrate {#camera-bitrate}

### UpdateCameraBitrate

```cpp
std::error_code UpdateCameraBitrate(
    CameraBitrateCmd cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

```cpp
struct CameraBitrateCmd {
    std::string camera_name;
    uint32_t camera_bps = 0;
};
```

| Field | Request |
| --- | --- |
| `camera_name` | `camera_front` or `camera_back` |
| `camera_bps` | 50000 to 100000000 bit/s |

Check `camera_name` and `camera_bps` in the [`CameraBitrateAck`](./07-callbacks-data-types-and-status-reference.md#structure-of-command-and-response) delivered to `OnUpdateCameraBitrateAck()`. Observe the [matching RTSP stream](./video-stream-reading.md#connections-and-stream-urls) and network load. Check [version compatibility](./sdk-version-compatibility.md#sdk-compatibility-notes) before changing the bitrate.

Set a valid bitrate explicitly. The initial `camera_bps` is `0`. This method configures the encoder. See [RTSP streams](./video-stream-reading.md) for playback and [ROS 2 NV12 topics](./sensor-data-reading.md#ultra-nv12) for raw M1 Ultra stereo images.

## External Power Supply

C++ enum values and protocol `target` IDs use separate numbering. Compare the [`PeripheralPower` definition](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L339-L346) with the [power protocol](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L870-L887).

| `PeripheralPower` | Enum | `target` | Channel |
| --- | ---: | ---: | --- |
| `M1_48V` | 1 | 806 | 48 V |
| `M1_24V` | 2 | 807 | 24 V |
| `M1_12V` | 3 | 808 | 12 V |

Check the physical connector, supply, and hardware revision against the [expansion compartment and pinouts](./03-system-components-and-hardware-interfaces.md#aviation-connector-pinouts) before attaching a payload. `ack.enable` is the switch state reported by the device.

### SetPeriphPower

```cpp
std::error_code SetPeriphPower(
    const PowerCtrlCfg& cfg, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

```cpp
struct PowerCtrlCfg {
    PeripheralPower power = PeripheralPower::UNKNOWN;
    bool enable = false;
};
```

Set `power` to `M1_12V`, `M1_24V`, or `M1_48V`. Set `enable` to `true` to turn on the output or `false` to turn it off. `OnSetPeriphPower()` reports the acknowledgment. See [peripheral power values](./07-callbacks-data-types-and-status-reference.md#external-with-led-counts).

### GetPeriphPower

```cpp
std::error_code GetPeriphPower(
    const PowerCtrlCfg& cfg, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Select the channel with `cfg.power` when calling `GetPeriphPower()`. The [`PowerCtrlAck`](./07-callbacks-data-types-and-status-reference.md#structure-of-command-and-response) passed to `OnGetPeriphPower()` identifies the channel in `ack.power` and its current power state in `ack.enable`.

## LED Effects {#led-effects}

Status LEDs can indicate device state, warnings, task progress, or application events. The available light groups depend on the robot variant and hardware configuration.

### APIs and Acknowledgments

#### SetLedAutoMode

```cpp
std::error_code SetLedAutoMode(
    bool auto_mode, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Pass `true` to request automatic mode or `false` to request manual mode. Read `ack.auto_mode` in `OnSetLedAutoMode(const LedAutoModeAck& ack)` to confirm the mode reported by the robot.

#### GetLedAutoMode

```cpp
std::error_code GetLedAutoMode(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Query the current status LED mode. Read `ack.auto_mode` in `OnGetLedAutoMode(const LedAutoModeAck& ack)`.

#### SetLedCommand

```cpp
std::error_code SetLedCommand(
    const LedCommand& cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Send an LED group, effect, color, and period. The SDK returns `std::errc::invalid_argument` if `cmd.id == LedId::UNKNOWN` or `cmd.effect == LedEffect::UNKNOWN`. The device reports `id`, `effect`, `color`, and `duration_ms` in `OnSetLedCommand(const LedCommandAck& ack)`.

All three LED methods share the [timeout and callback parameters](./06-sdk-api-reference.md#command-results). Check `WriteHandler` for the asynchronous send result and [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#acknowledgment-callback-categories) for the settings confirmed by the device. Then inspect the LEDs on the robot.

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

| `LedCommand` Field | Value and Purpose |
| --- | --- |
| `id` | `LedId::ALL` selects all status LEDs, `LedId::FRONT` selects the front group, and `LedId::BACK` selects the rear group |
| `effect` | An enum value from the `LedEffect` table below |
| `color` | `LedColor` in `{r, g, b, a}` order, with each channel ranging from 0 to 255 |
| `duration_ms` | The effect period or blink interval in ms. Use `0` for the off or steady-on effect in typical cases. Set an interval such as `300` or `1000` for breathing and blinking effects |

| `LedEffect` | Protocol Value | Displayed Effect |
| --- | --- | --- |
| `OFF` | `off` | Off |
| `ON` | `on` | Steady on |
| `BREATH` | `breath` | Gradual brightening and dimming |
| `BLINK` | `blink` | Repeated blinking |
| `BLINK_TRANSIENT` | `blink_transient` | Transient blinking |

### Automatic and Manual Modes {#auto-and-manual-mode}

| Mode | Device Behavior | Switching Sequence |
| --- | --- | --- |
| Manual | The application controls the status LEDs directly and tracks their state. Use this mode for debugging or custom effects | Call `SetLedAutoMode(false)`. Send the effect after `OnSetLedAutoMode()` reports `ack.auto_mode == false` |
| Automatic | The robot manages the status LEDs. `SetLedCommand()` submits a user lighting event | Call `SetLedAutoMode(true)`. Submit an event after `OnSetLedAutoMode()` reports `ack.auto_mode == true` |

The device's policy determines whether a user effect displays, how long it lasts, and whether a higher-priority indication interrupts it. The SDK guide gives this reference order for automatic mode, with 1 as the highest priority.

| Priority | Scenario |
| --- | --- |
| 1 | System fault or emergency stop |
| 2 | Warning |
| 3 | Low battery |
| 4 | User event |
| 5 | Running task |
| 6 | Normal operation |

### Usage Examples

These snippets use the connected `dog` handler and the `robot_sdk` namespace. Read the mode with `dog->GetLedAutoMode()`. After a mode change, wait for `OnSetLedAutoMode()` and verify `ack.auto_mode`. Check each send result and compare the group, color, effect and period in `OnSetLedCommand()`.

**Manual effect.** Call [`SetLedAutoMode(false)`](#setledautomode). After the robot confirms manual mode, set all status LEDs to blink orange at a 400 ms interval.

```cpp
const LedCommand manual_blink{
    LedId::ALL, LedEffect::BLINK, {255, 160, 0, 255}, 400};
if (auto ec = dog->SetLedCommand(manual_blink, 1000)) {
    std::cerr << "SetLedCommand: " << ec.message() << '\n';
}
```

**User event in automatic mode.** Call [`SetLedAutoMode(true)`](#setledautomode). After the robot confirms automatic mode, request a transient blue blink on the front status LEDs.

```cpp
const LedCommand blue_event{
    LedId::FRONT, LedEffect::BLINK_TRANSIENT, {0, 96, 255, 255}, 600};
if (auto ec = dog->SetLedCommand(blue_event, 1000)) {
    std::cerr << "SetLedCommand: " << ec.message() << '\n';
}
```

To clear the user event while remaining in automatic mode, send `OFF` to all groups. Other status indications continue to follow the device's priorities.

```cpp
const LedCommand clear_event{LedId::ALL, LedEffect::OFF, {0, 0, 0, 0}, 0};
if (auto ec = dog->SetLedCommand(clear_event, 1000)) {
    std::cerr << "SetLedCommand: " << ec.message() << '\n';
}
```

During integration, check the mode and effect parameters in the acknowledgments, then verify what the robot displays. See the [official LED control guide](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_led_control_en.md) for the full sequence.

If your application took over the LEDs, restore the original mode and wait for confirmation while still connected and in control. [Application shutdown](./08-examples-and-troubleshooting.md#application-exit-processing)
