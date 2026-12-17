# Data Reporting

[Overview of interfaces](./06-sdk-api-reference.md) | [Common parameters and return values](./06-sdk-api-reference.md#common-parameters-and-return-values)

## Callback Settings

Obtain the [`DogHandler`](./06-sdk-api-reference.md#sdk-versions) with `client.GetDogHandler()` and [register both callbacks](./07-callbacks-data-types-and-status-reference.md#callback-registration-example) before `Connect()`. Use `dog->SetDataCallback()` for [`IDogDataCallback`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback) to receive measurements, state and ownership events. Use `dog->SetControlCallback()` for [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) to receive acknowledgments.

Call `dog->SetControlCallback(nullptr)` to unregister the control acknowledgment callback and `dog->SetDataCallback(nullptr)` to unregister the data callback. Any callback invocation already in progress runs to completion.

## Data Reporting Configuration

The robot reports [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) and [faults](./07-callbacks-data-types-and-status-reference.md#fault-data) by default. For the sensor streams below, register the callbacks first, then call the configuration method from the application thread.

<div class="m1-reference-table" data-preview-side>

| Configuration | Acknowledgment | Report and type | Settings and checks |
| --- | --- | --- | --- |
| `SetImuConfig` | [`OnImuConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnImuData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`ImuData`](./07-callbacks-data-types-and-status-reference.md#imudata) | [Check the IMU references](#imu-reporting) and record both the acknowledgment and measured arrival rate. |
| `SetLuxConfig` | [`OnLuxConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnLuxData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`LuxData`](./07-callbacks-data-types-and-status-reference.md#luxdata) | M1 supports illuminance reports. Pass `true` to enable at a target rate of 1 Hz. |
| `SetMcConfig` | [`OnMcConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnMcData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`MotionData`](./07-callbacks-data-types-and-status-reference.md#motiondata) | `on` toggles motion reports at 50 Hz. |
| `SetSpeedReportConfig` | [`OnSpeedReportConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnSpeedData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`SpeedData`](./07-callbacks-data-types-and-status-reference.md#speeddata-and-jointstatedata) | Enable at 1–50 Hz. Pass `false, 0` to disable. See the [measurement example](#speed-measurement). |
| `SetJointStateConfig` | [`OnJointStateConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) | [`OnJointStateData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)<br>[`JointStateData`](./07-callbacks-data-types-and-status-reference.md#speeddata-and-jointstatedata) | Toggle high-level joint reports with `on`. For compound feedback see [Lowlevel sessions](./09-lowlevel.md#session). |

</div>

<details>
<summary>View the five C++ signatures</summary>

The signatures abbreviate the default handler as `...`. See [command results](./06-sdk-api-reference.md#command-results) for `timeout_ms` and `WriteHandler`.

```cpp
std::error_code SetImuConfig(int freq, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetLuxConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetMcConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetSpeedReportConfig(bool on, uint32_t frequency, int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SetJointStateConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...);
```

</details>

### Checking the IMU reporting rate {#imu-reporting}

The [header](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp#L139-L141) declares an `int freq` parameter. The v1.0.1 references describe it differently.

| Reference | Setting or rate shown |
| --- | --- |
| [API guide](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L523-L529) and [callback guide](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_callback_zh.md#L85) | `0` disables, `1` enables. The listed rate is 200 Hz. |
| [Data type guide](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_type_zh.md#L221) | 0–100 Hz, with `0` disabling reports. |
| [Generic data.cpp example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L185-L191) | Passes `200` to enable and `0` to disable. |
| [IMU example in protocol 1.3.0](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L1135-L1140) | The response shows `freq=100`. See the [target rate limit](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/protocol/Protocol-1.3.0.md#L617). |

For M1, record the model, robot system and SDK versions, the request value, and the result in [`OnImuConfig(int freq)`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback). Timestamp consecutive `OnImuData()` reports with a monotonic clock. Record the requested, acknowledged and measured values separately.

### Measuring the speed report arrival rate {#speed-measurement}

[`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L214-L218) requests 20 Hz. The acknowledgment describes the configuration. The callback count measures reports delivered to the application.

<SdkFlow variant="callbacks" />

Start timing after [`OnSpeedReportConfig()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback). **Average arrival rate (Hz) = increase in [`OnSpeedData()`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback) count ÷ elapsed seconds**. For example, 38 new reports in 2.00 seconds would give 19 Hz. See [`SpeedData`](./07-callbacks-data-types-and-status-reference.md#speeddata-and-jointstatedata) for units and components.

Build this complete C++17 example using the [CMake instructions](./04-sdk-quickstart.md#custom-cmake-project). Pass only the robot IP. The program requests speed reports at 20 Hz, observes them for about two seconds, then requests that reporting be disabled. Run it where you can change subscriptions.

`main()` creates `dog`, `data` and `ack` in the same scope. Register both callbacks before [`Connect()`](./06-01-connection-and-device-info.md#connect). A synchronous send has a 1,000 ms timeout. The application then allows two seconds for acknowledgment.

::: details Show the speed subscription example (C++17)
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

`ack_hz=-1` means no configuration acknowledgment arrived during the wait. `0` indicates disabled reporting. Compare the enabled rate with the [measured arrival rate](#speed-measurement). If the connection or subscription changes, discard the measurement and recheck the configuration.
