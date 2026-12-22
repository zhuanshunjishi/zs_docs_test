# Genisom L2 Robot Control

[SDK API Reference](./07-sdk-api-reference.md) | [Common Parameters and Return Values](./07-sdk-api-reference.md#common-parameters-and-return-values)

In v1.0.1, get the quadruped handler with `auto dog = client.GetDogHandler();`. The methods below belong to [`DogHandler`](./07-sdk-api-reference.md#sdk-versions). Use `client` to manage the connection.

## Control Ownership

### TakeControl

```cpp
std::error_code TakeControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

When another client holds control, wait for `OnControlAvailable()` before making an explicit request. [`WriteHandler`](./07-sdk-api-reference.md#common-parameters-and-return-values) reports an asynchronous send result. A synchronous call returns the send result directly. For an explicit request, confirm `error_code == 0` in [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol). See the [handoff example](#handoff).

### ReleaseControl

```cpp
std::error_code ReleaseControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Release the control currently held by the client. Before exiting the application, stop the robot's motion and then call this API. Also release control when switching to the app or when no control commands are expected for an extended period. Check [`OnReleaseControlAck()`](./09-control-ownership-tasks-and-peripherals.md#releasecontrol) to confirm the result.

For how to request, take over, and regain control, see the [Genisom L2 SDK Control Workflow](./09-control-ownership-tasks-and-peripherals.md#control-ownership-model).

## Safety Control

### SoftEmergencyStop

```cpp
std::error_code SoftEmergencyStop(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Set `on == true` to trigger the software emergency stop or `on == false` to clear it. The software emergency stop is available regardless of control ownership. Keep on-site emergency stop controls available independently of the SDK. Before operating, verify that the remote controller's emergency stop is available. For the Genisom L2-W Ultra, also verify that the physical emergency stop on the robot is available. See [Genisom L2 Operation and Safety](./04-device-controller-and-app-guide.md#软件急停).

[`IDogControlCallback::OnSoftEmergencyStop(bool on)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) reports the acknowledgment. Read [`RobotState::software_emergency_status`](./08-callbacks-data-types-and-status-reference.md#control-source-and-emergency-stop) to confirm the current state.

## Posture Control

| API | Function | Genisom L2 Series Support |
| --- | --- | --- |
| `StandUp()` | Stand up | Supported |
| `Walk()` | Switch to the walking posture | Supported |
| `BalanceStandUp()` | Stand in a balanced posture in place | Supported |
| `LieDown()` | Lie down | Supported |
| `Stair()` | Switch to a stair-climbing posture | Supported |
| `Crawl()` | Switch to a crawling posture | Supported |
| `CrawlWalk()` | Move while crawling | Supported |
| `Climb()` | Switch to a posture for climbing onto a raised platform | L2-W and L2-W Ultra only |
| `Gait()` | Switch to a precision gait | Wheeled-legged device types only |
| `PosControl()` | Switch to the position-control posture | Supported |
| `Locked()` | Lock the current posture | Supported |
| `Slim()` | Switch to a posture for narrow passages | Unsupported |
| `SkWalk()` | Switch to the same-knee posture | Unsupported |
| `Sand()` | Switch to a posture for sandy terrain | Unsupported |
| `ReverseHeadTail()` | Reverse the front and rear directions | Unsupported |

These APIs use the common [`timeout_ms`](./07-sdk-api-reference.md#common-parameters-and-return-values) and [`WriteHandler`](./07-sdk-api-reference.md#common-parameters-and-return-values) parameters. Check [`RobotState::motion_status`](./08-callbacks-data-types-and-status-reference.md#motion-status) to confirm when the posture change is complete.

When you call `Walk()` asynchronously, [`IDogControlCallback::OnWalk()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) acknowledges that the robot received the posture command. After the acknowledgment, check `RobotState::motion_status` for [`MotionStatus::MOTION_STATUS_WALK`](./08-callbacks-data-types-and-status-reference.md#motion-status) to confirm the transition.

## Motion Control

Check the **order of the first two arguments** and their units when switching APIs. After `StandUp()`, wait for a new [`MOTION_STATUS_WALK` report](./08-callbacks-data-types-and-status-reference.md#motion-status) before starting motion.

| Argument | [`Move()`](#move) · normalized | [`MoveVelocity()`](#movevelocity) · physical units |
| --- | --- | --- |
| First | `left_right` · positive left | `x` · positive forward, m/s |
| Second | `forward_back` · positive forward | `y` · positive left, m/s |
| Third | `yaw` · positive left turn | `yaw` · positive by the right-hand rule, rad/s |

Both methods send continuous control values without a dedicated acknowledgment. Check the synchronous return value or the asynchronous [`WriteHandler`](./07-sdk-api-reference.md#common-parameters-and-return-values) for the send result.

### Move

```cpp
std::error_code Move(
    float left_right, float forward_back, float yaw,
    int timeout_ms = 0, WriteHandler handler = ...);
```

| Parameter | Range | Description |
| --- | --- | --- |
| `left_right` | `[-1.0, 1.0]` | Positive values move left and negative values move right. |
| `forward_back` | `[-1.0, 1.0]` | Positive values move forward and negative values move backward. |
| `yaw` | `[-1.0, 1.0]` | Positive values turn left and negative values turn right. |

For continuous movement, send the command at 10 to 20 Hz. To stop, send `Move(0, 0, 0)` explicitly. Stopping the application loop alone is insufficient.

### MoveVelocity

```cpp
std::error_code MoveVelocity(
    float x, float y, float yaw,
    int timeout_ms = 0, WriteHandler handler = ...);
```

Send a body-frame velocity command in physical units.

| Parameter | Unit | Positive Direction |
| --- | --- | --- |
| `x` | m/s | Forward |
| `y` | m/s | Left |
| `yaw` | rad/s | Rotation about the body's vertical axis, following the right-hand rule |

The SDK rejects `NaN` and infinite inputs with [`std::errc::invalid_argument`](./07-sdk-api-reference.md#standard-errors). It forwards finite values unchanged. **The robot applies velocity limits** according to the current [`SetSpeed()`](#setspeed) level. Motion timeout protection still applies. For continuous motion the [v1.0.1 API guide](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_client_api_en.md#L406-L416) recommends sending at 10–20 Hz. Check measured velocity through [`OnSpeedData()`](./08-callbacks-data-types-and-status-reference.md#data-events) after enabling speed reports.

### PosMove

```cpp
std::error_code PosMove(
    PosControlCmd cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Send a target body pose. Call [`PosControl()`](#posture-control) first and verify that [`RobotState::motion_status`](./08-callbacks-data-types-and-status-reference.md#motion-status) has reached `MOTION_STATUS_POS_CONTROL` before sending the target.

```cpp
struct PosControlCmd {
    float x = 0.0f;
    float y = 0.0f;
    float z = 0.0f;
    float roll = 0.0f;
    float pitch = 0.0f;
    float yaw = 0.0f;
};
```

`x`, `y`, and `z` specify the target position in m. `roll`, `pitch`, and `yaw` specify the target roll, pitch, and yaw angles, respectively, in rad.

`WriteHandler` reports the asynchronous send result. A successful result confirms transmission only. See [Common Parameters and Return Values](./07-sdk-api-reference.md#common-parameters-and-return-values).

### Body Control

| API | Parameters | Description |
| --- | --- | --- |
| [`Turn()`](#turn) | `direction` | Tilt the body left or right about its longitudinal axis (roll). |
| [`ControlHead()`](#controlhead) | `left_right`, `up_down` | Lean the head left or right and raise or lower it. |
| [`HighLowStance()`](#highlowstance) | `stance` | Adjust the standing height. |
| [`SetSpeed()`](#setspeed) | [`speed_level`](./08-callbacks-data-types-and-status-reference.md#robotstate) | Set the movement speed level. |

Before using [`Turn()`](#turn), [`ControlHead()`](#controlhead), or [`HighLowStance()`](#highlowstance), call [`BalanceStandUp()`](#posture-control) and verify that [`RobotState::motion_status`](./08-callbacks-data-types-and-status-reference.md#motion-status) is `MOTION_STATUS_BALANCE_STAND`.

#### Turn

```cpp
std::error_code Turn(
    int direction, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

In balance stand, `Turn()` adjusts **body roll**. Set `direction` to `0` to return to neutral, `1` to roll left or `2` to roll right. Other values return [`std::errc::invalid_argument`](./07-sdk-api-reference.md#standard-errors). For a change in heading, see the `yaw` argument of [`Move()`](#move) and [`MoveVelocity()`](#movevelocity).

#### ControlHead

```cpp
std::error_code ControlHead(
    float left_right, float up_down, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

| Parameter | Range | Description |
| --- | --- | --- |
| `left_right` | `[-1.0, 1.0]` rad/s | Positive values lean the head left and negative values lean it right. |
| `up_down` | `[-1.0, 1.0]` rad/s | Positive values raise the head and negative values lower it. |

Out-of-range values return [`std::errc::invalid_argument`](./07-sdk-api-reference.md#common-parameters-and-return-values).

#### HighLowStance

```cpp
std::error_code HighLowStance(
    int stance, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Set `stance` to `0` to restore the default stance, `1` for a high stance, or `2` for a low stance.

#### SetSpeed

```cpp
std::error_code SetSpeed(
    int speed_level, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Set [`speed_level`](./08-callbacks-data-types-and-status-reference.md#robotstate) to `1`, `2`, or `3` for low, medium, or high speed, respectively. This setting determines the actual speed limit for [`Move()`](#move) in general motion mode. The default is low speed. Other values return [`std::errc::invalid_argument`](./07-sdk-api-reference.md#common-parameters-and-return-values).

When the robot receives the command, it acknowledges it through [`IDogControlCallback::OnSpeed(int speed_level)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback). Read `RobotState::speed_level` for the current speed level.

<a id="minimal-safe-control-example"></a>

## Requesting and releasing control {#handoff}

This example demonstrates an **observer** taking over after the app disconnects. Begin with the app in control and run the program only when an ownership transfer is intended. Pass the robot IP as the sole argument. If your client acquired control by connecting first, follow [the first-client path](./09-control-ownership-tasks-and-peripherals.md#control-ownership-rules) instead of waiting for an availability event.

| Step | Condition and response |
| --- | --- |
| Wait for availability | Allow up to 30 seconds for `OnControlAvailable()`. The app may still be connected if this wait expires. |
| Request control | Allow 1 second for sending and 2 seconds for the acknowledgment. A rejection reports `ack.reason`. |
| Release control | On a grant, immediately request release. Wait for `OnReleaseControlAck()` with `error_code == 0`. |
| Interruption | Stop on loss of ownership, disconnection or timeout. Recheck ownership before any new attempt. |

The program sends no motion commands. All waits and synchronous SDK calls run on the application thread. The time limits are choices for this example.

::: details Show C++ example
```cpp
#include <chrono>
#include <condition_variable>
#include <iostream>
#include <memory>
#include <mutex>
#include <string>
#include "robot_sdk/dog_handler.hpp"

using namespace robot_sdk;
using namespace std::chrono_literals;

struct Handoff final : IDogDataCallback, IDogControlCallback {
    enum class Step { waiting, available, granted, released, stopped };

    std::mutex mutex;
    std::condition_variable changed;
    Step step = Step::waiting;
    std::string reason;

    void report(Step next, const std::string& why = {}) {
        std::lock_guard<std::mutex> lock(mutex);
        if (step == Step::stopped || step == Step::released) return;
        if (next == Step::available && step != Step::waiting) return;
        reason = why;
        step = next;
        changed.notify_one();
    }

    void OnControlAvailable(const ControlAvailableInfo&) override {
        report(Step::available);
    }
    void OnControlLost(const ControlLostInfo&) override {
        report(Step::stopped, "control lost");
    }
    void OnTakeControlAck(const TakeControlAck& ack) override {
        report(ack.error_code == 0 ? Step::granted : Step::stopped, ack.reason);
    }
    void OnReleaseControlAck(const ReleaseControlAck& ack) override {
        report(ack.error_code == 0 ? Step::released : Step::stopped, ack.reason);
    }

    bool wait(Step expected, std::chrono::seconds timeout, const char* label) {
        std::unique_lock<std::mutex> lock(mutex);
        bool ready = changed.wait_for(lock, timeout, [&] {
            return step == expected || step == Step::stopped;
        });
        if (ready && step == expected) return true;
        auto message = ready ? reason : "timeout";
        lock.unlock();
        std::cerr << label << ": " << (message.empty() ? "denied" : message) << '\n';
        return false;
    }
};

int main(int argc, char** argv) {
    if (argc != 2) return 1;
    auto cb = std::make_shared<Handoff>();
    SDKClient client;
    auto dog = client.GetDogHandler();
    dog->SetDataCallback(cb);
    dog->SetControlCallback(cb);
    client.SetConnectionStateHandler([cb](const ConnectionStateEvent& e) {
        if (e.old_state == ConnectionState::CONNECTED &&
            e.new_state != ConnectionState::CONNECTED) {
            cb->report(Handoff::Step::stopped, "connection interrupted");
        }
    });
    if (auto ec = client.Connect(argv[1], "8082", true)) {
        std::cerr << ec.message() << '\n';
        return 1;
    }

    using Step = Handoff::Step;
    bool ok = false;
    if (cb->wait(Step::available, 30s, "availability") && client.IsConnected()) {
        if (auto ec = dog->TakeControl(1000)) {
            std::cerr << "TakeControl: " << ec.message() << '\n';
        } else if (cb->wait(Step::granted, 2s, "request") && client.IsConnected()) {
            if (auto ec = dog->ReleaseControl(1000)) {
                std::cerr << "ReleaseControl: " << ec.message() << '\n';
            } else {
                ok = cb->wait(Step::released, 2s, "release");
            }
        }
    }
    const auto ec = client.Disconnect(true);
    if (ec) std::cerr << ec.message() << '\n';
    return ok && !ec ? 0 : 1;
}
```
:::

## Lowlevel joint control {#lowlevel}

The [URDF model](./03-hardware-interfaces-and-system-architecture.md#urdf-models) may use names such as `FBL_FOOT_JOINT`. The SDK example looks for `fl4_foot` and three other names. Read `joint_names` from the current session and verify each mapping before using simulation data.

Use [`MoveVelocity()`](#movevelocity) for a body velocity target. For an application that calculates individual joint targets, v1.0.1 adds a separate Lowlevel session. Regular control ownership and Lowlevel admission have distinct acknowledgments.

<SdkFlow variant="levels" />

| Method on `dog` | What to check |
| --- | --- |
| `EnterLowlevel(request_id)` | Keep one request ID for the entry attempt and its retries. The SDK caches the session ID on a `granted` reply. |
| `IsLowlevelActive()` | Wait for `true`, then check the metadata and the first valid [feedback frame](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback). |
| `GetLowlevelMetadata()` | Match `joint_names` and `imu_names` to the current session. Rebuild the mapping after each entry. |
| `JointControl(targets)` | A target frame goes to UDP 8083. There is no per-frame acknowledgment. Compare measured values with the targets using the feedback on local UDP 8084. |
| `QueryLowlevelState()` | The SDK reuses the cached identifiers. A `released` reply clears the local active flag. |
| `ExitLowlevel()` | Stop the sending loop first. On `accepted` the SDK clears the flag and stops listening on 8084. |

Each `JointControlTarget` names a joint with `joint_name` and specifies `position` (rad), `velocity` (rad/s), `effort` (N·m), `kp` and `kd`. A partial update **retains the previous targets for omitted joints**. Initialize the full set using a verified baseline for the current session. Discard cached targets on disconnection.

An inactive session returns `std::errc::operation_not_permitted`. For `std::errc::invalid_argument`, check for unknown or duplicate names, nonfinite values and negative gains. See the [quadruped example](./10-examples-and-troubleshooting.md#dog-lowlevel) and [v1.0.1 API](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_client_api_en.md).
