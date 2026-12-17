# Genisom M1 Robot Control

<script setup>
import MotionGuide from '../../m1/.vitepress/theme/MotionGuide.vue'
</script>

[Overview of interfaces](./06-sdk-api-reference.md) | [Common parameters and return values](./06-sdk-api-reference.md#common-parameters-and-return-values)

Use `auto dog = client.GetDogHandler();` to get the [`DogHandler`](./06-sdk-api-reference.md#sdk-versions), then call these methods on `dog`. Check [ownership and posture](./05-sdk-control-flow-and-task-handling.md#acquiring-and-releasing-control) before regular motion commands. [Test a handover](#handoff) · [Joint-level control](#lowlevel)

## Control Ownership {#control-ownership}

### TakeControl

```cpp
std::error_code TakeControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`TakeControl()` requests control of the robot. Check the [submission and send results](./06-sdk-api-reference.md#command-results), then inspect [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#structure-of-control-response). A value of `0` in `ack.error_code` confirms the request succeeded. On failure, check `ack.reason`.

### ReleaseControl

```cpp
std::error_code ReleaseControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Call `ReleaseControl()` when the application finishes controlling the robot. In [`OnReleaseControlAck()`](./07-callbacks-data-types-and-status-reference.md#structure-of-control-response), `ack.error_code == 0` confirms that control was released.

See [Control ownership](./05-sdk-control-flow-and-task-handling.md#control-ownership-mechanism) for takeover and recovery.

## Safety Controls {#security-control}

### SoftEmergencyStop

```cpp
std::error_code SoftEmergencyStop(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Set `on == true` to trigger the software emergency stop or `on == false` to clear it. The software emergency stop is available regardless of control ownership. The software emergency stop cannot replace the robot’s physical emergency stop. See [operation and maintenance](./02-operation-and-maintenance.md#physical-emergency-stop) for the physical controls.

The robot acknowledges the command through `OnSoftEmergencyStop(bool on)` in [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback). Read `software_emergency_status` in [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) to check the current state.

## Posture Control

These methods take only the common parameters `timeout_ms` and `handler`.

| Function | Prototype | Behavior |
| --- | --- | --- |
| `StandUp` | `std::error_code StandUp(int timeout_ms = 0, WriteHandler handler = ...)` | Stand |
| `Walk` | `std::error_code Walk(int timeout_ms = 0, WriteHandler handler = ...)` | Switch to a posture that allows walking |
| `BalanceStandUp` | `std::error_code BalanceStandUp(int timeout_ms = 0, WriteHandler handler = ...)` | Stand in a balanced posture |
| `LieDown` | `std::error_code LieDown(int timeout_ms = 0, WriteHandler handler = ...)` | Lie down |
| `Stair` | `std::error_code Stair(int timeout_ms = 0, WriteHandler handler = ...)` | Switch to stair-climbing posture |
| `Crawl` | `std::error_code Crawl(int timeout_ms = 0, WriteHandler handler = ...)` | Switch to a crawling posture |
| `CrawlWalk` | `std::error_code CrawlWalk(int timeout_ms = 0, WriteHandler handler = ...)` | Move while crawling |
| `Climb` | `std::error_code Climb(int timeout_ms = 0, WriteHandler handler = ...)` | Climb onto a raised platform |
| `Gait` | `std::error_code Gait(int timeout_ms = 0, WriteHandler handler = ...)` | Switch to a precision gait |
| `Slim` | `std::error_code Slim(int timeout_ms = 0, WriteHandler handler = ...)` | Narrow the stance to pass through a tight space |
| `PosControl` | `std::error_code PosControl(int timeout_ms = 0, WriteHandler handler = ...)` | Switch to position-control posture |
| `SkWalk` | `std::error_code SkWalk(int timeout_ms = 0, WriteHandler handler = ...)` | Walk with matching knee posture |
| `Sand` | `std::error_code Sand(int timeout_ms = 0, WriteHandler handler = ...)` | Switch to a posture for sandy terrain |
| `ReverseHeadTail` | `std::error_code ReverseHeadTail(int timeout_ms = 0, WriteHandler handler = ...)` | Reverse the robot’s front and rear directions |
| `Locked` | `std::error_code Locked(int timeout_ms = 0, WriteHandler handler = ...)` | Lock joint position |

Check [model support](./06-sdk-api-reference.md#capabilities) using the handshake result before calling device-specific methods such as `ReverseHeadTail()`.

<MotionGuide />

See the [posture reference](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_state_zh.md#L26-L43). For `ReverseHeadTail()`, verify the front/rear direction in `RobotState::head_direction`.

After calling `StandUp()`, check [`RobotState::motion_status`](./07-callbacks-data-types-and-status-reference.md#motionstatus). The robot reports `MOTION_STATUS_STAND_UP` while rising and `MOTION_STATUS_WALK` when ready to move. `Locked()` holds the current joint positions until another posture command releases the lock.

Call `dog->Walk()` to request the walking posture. After `IDogControlCallback::OnWalk()` acknowledges the command, check `RobotState::motion_status` for `MOTION_STATUS_WALK`.

## Movement Control

`Move(left_right, forward_back, yaw)` takes lateral then longitudinal ratios. `MoveVelocity(x, y, yaw)` takes longitudinal then lateral velocities. Check both the axis order and the units when changing methods.

### Move

```cpp
std::error_code Move(
    float left_right, float forward_back, float yaw,
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`Move()` takes normalized inputs for lateral motion, forward or backward motion, and rotation. To specify velocities in m/s and rad/s, use [`MoveVelocity()`](#movevelocity).

| Parameter | Scope | Description |
| --- | --- | --- |
| `left_right` | `[-1.0, 1.0]` | Lateral movement ratio. Positive values move left and negative values move right. |
| `forward_back` | `[-1.0, 1.0]` | Longitudinal movement ratio. Positive values move forward and negative values move backward. |
| `yaw` | `[-1.0, 1.0]` | Rotation ratio. Positive values turn left and negative values turn right. |

The actual speed depends on the setting selected with [`SetSpeed()`](#setspeed). The robot normally applies the latest `Move()` command for about 1 s. For continuous motion, send commands at 10–20 Hz.

### MoveVelocity

```cpp
std::error_code MoveVelocity(
    float x, float y, float yaw, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Send velocities in physical units in the robot’s body frame. `x` is forward velocity and `y` is lateral velocity. Positive `x` points forward and positive `y` points left, both in m/s. `yaw` is angular velocity around the vertical axis in rad/s, with positive rotation defined by the right-hand rule.

The SDK rejects NaN and infinite values with `std::errc::invalid_argument` and forwards finite inputs unchanged. The robot applies limits for the current [speed level](#setspeed). For continuous movement the recommended rate is 10–20 Hz. Check asynchronous transmission in [`WriteHandler`](./06-sdk-api-reference.md#command-results) and measured speed in [`OnSpeedData()`](./06-03-data-reporting.md#speed-measurement). [API details](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L365-L388)

### PosMove

```cpp
std::error_code PosMove(
    PosControlCmd cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Call [`PosControl()`](#posture-control) and wait for `motion_status` to report `MOTION_STATUS_POS_CONTROL` before sending a target pose. The following fields default to zero in v1.0.1. Check each axis before use.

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

`x/y/z` in m, `roll/pitch/yaw` in rad.

**Body posture prerequisite.** Before `Turn()`, `ControlHead()`, or `HighLowStance()`, request [`BalanceStandUp()`](#posture-control) and confirm `MOTION_STATUS_BALANCE_STAND` in `motion_status`. [Parameter reference](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L411-L463)

### Turn

```cpp
std::error_code Turn(
    int direction, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

In balance stand, `Turn()` adjusts **body roll**. Set `direction` to `0` for neutral, `1` to roll left, or `2` to roll right. Other values return `std::errc::invalid_argument`. To change heading, see [yaw velocity in `MoveVelocity()`](#movevelocity).

### ControlHead

```cpp
std::error_code ControlHead(
    float left_right, float up_down, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

In balance stand, `left_right` controls lateral head movement, positive to the left. `up_down` controls vertical movement, positive upwards. Both inputs must be within `[-1.0, 1.0]`. Out-of-range values return `std::errc::invalid_argument`.

### HighLowStance

```cpp
std::error_code HighLowStance(
    int stance, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Adjust standing height. Use `0` for the default stance, `1` for a high stance, or `2` for a low stance.

### SetSpeed

```cpp
std::error_code SetSpeed(
    int speed_level, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

Set the speed level for [`Move()`](#move). Use `1` for low, `2` for medium, or `3` for high. Other values return an invalid-parameter error. Higher speed levels allow a smaller range of combined lateral movement and rotation.

## Requesting and releasing control {#handoff}

This example demonstrates an **observer** taking over after the app disconnects. Begin with the app in control and run the program only when an ownership transfer is intended. Pass the robot IP as the sole argument. If your client acquired control by connecting first, follow [the first-client path](./05-sdk-control-flow-and-task-handling.md#control-ownership-rules) and skip the availability wait.

| Step | Condition and response |
| --- | --- |
| Wait for availability | Allow up to 30 seconds for `OnControlAvailable()`. The app may still be connected if this wait expires. |
| Request control | Allow 1 second for sending and 2 seconds for the acknowledgment. A rejection reports `ack.reason`. |
| Release control | On a grant, immediately request release. Wait for `OnReleaseControlAck()` with `error_code == 0`. |
| Interruption | Stop on loss of ownership, disconnection or timeout. Recheck ownership before any new attempt. |

The program sends no motion commands. All waits and synchronous SDK calls run on the application thread. The time limits are choices for this example.

::: details Show handover example (C++17)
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

For per-joint targets, see [Lowlevel sessions and feedback](./09-lowlevel.md#session). Check ordinary control ownership and Lowlevel admission separately.

<SdkFlow variant="levels" />

[Verify joint names and the first report](./09-lowlevel.md#joint-map) · [Migrate a standalone project](./09-lowlevel.md#standalone)
