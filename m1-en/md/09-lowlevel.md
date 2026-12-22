# M1 Lowlevel Joint Control
<script setup>
import SessionSequence from '../../m1/.vitepress/theme/SessionSequence.vue'
import JointLayout from '../../m1/.vitepress/theme/JointLayout.vue'
</script>

[Whole-body control](./06-02-robot-control.md#lowlevel) · [Feedback fields](./07-callbacks-data-types-and-status-reference.md#lowlevel-feedback) · [Example and troubleshooting](./08-examples-and-troubleshooting.md#dog-lowlevel)

For whole-body velocity or posture, see [robot control](./06-02-robot-control.md#movement-control). If your algorithm computes position, velocity, and torque targets for individual joints, use a Lowlevel session on the Robot SDK v1.0.1 `DogHandler`. To read joint positions alone, use [joint state reporting](./06-03-data-reporting.md#data-reporting-configuration).

::: warning Before running the example
The [quadruped example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L60-L67) actively drives the wheel joints. Start with the [read-only connection check](./04-sdk-quickstart.md#first-run). Before hardware tests, have the operator confirm the test fixture, clearances, emergency stop, and model compatibility.
:::

## From connection to feedback {#session}

Verify [ordinary control ownership](./05-sdk-control-flow-and-task-handling.md#control-ownership-mechanism) and Lowlevel admission separately. Obtain `dog` from the same client and implement `IDogDataCallback` to receive feedback.

<SessionSequence lowlevel />

<div class="m1-reference-table">

| Stage | Method or event | What to verify |
| --- | --- | --- |
| Prepare | `SetDataCallback()`, `client.Connect()` | Register the callback before the handshake. Check device type, state, and faults |
| Request | `EnterLowlevel(request_id)` | Check the send result and reuse the same ID for retries of this request. The SDK caches `session_id` on `granted` |
| Confirm | `IsLowlevelActive()` | Wait for `true` and then verify the first frame for this session |
| Read the layout | `GetLowlevelMetadata()` | Map `joint_names` and `imu_names` to their indexes |
| Receive | `OnLowlevelStateData()` | Check new frames on host UDP `8084`, joint counts, names, order, and values |
| Update targets | `JointControl(targets)` | Targets go to robot UDP `8083`. There is no per-frame acknowledgment. Check the stream of actual measurements |
| Query or exit | `QueryLowlevelState()`, `ExitLowlevel()` | Stop the send loop before exit. The SDK clears the active flag on a `released` query result or an `accepted` exit response |

</div>

The SDK starts the receiver after admission. Copy the data or update flags in the callback, then validate and process the snapshot on an application thread. Typical rates are 1 kHz for targets and 500 Hz for feedback. Measure each stream independently by dividing its count by its observation time. [Transport and frame formats](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_network_zh.md#L24-L35) · [Session API](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L793-L893)

## Check joint names and the first frame {#joint-map}

<JointLayout />

The [wheeled M1 URDF](https://github.com/zsibot/genisom_model/blob/main/genisom_m1/urdf/genisom_m1.urdf) uses model names such as `FBL_FOOT_JOINT`. The example looks for `fl4_foot`, `fr4_foot`, `bl4_foot`, and `br4_foot`. Match the model, example, and session names by physical location, axis direction, and units. Skip this wheel example on point-foot models or when any of the four names is absent.

Use this helper on an application thread with metadata and a feedback snapshot from the same session. It checks counts, order, unique names, and finite joint positions and velocities.

::: details Show C++ example
```cpp
#include <cmath>
#include <string>
#include <unordered_set>
#include "robot_sdk/dog_handler.hpp"

bool matchesLayout(const robot_sdk::LowlevelMetadata& meta,
                   const robot_sdk::LowlevelStateData& frame) {
    if (meta.joint_names.empty() ||
        meta.joint_names.size() != frame.joints.size() ||
        meta.imu_names.size() != frame.imus.size()) {
        return false;
    }
    std::unordered_set<std::string> names;
    for (std::size_t i = 0; i < frame.joints.size(); ++i) {
        const auto& joint = frame.joints[i];
        if (joint.joint_name.empty() || joint.joint_name != meta.joint_names[i] ||
            !names.insert(joint.joint_name).second ||
            !std::isfinite(joint.position) || !std::isfinite(joint.velocity)) {
            return false;
        }
    }
    names.clear();
    for (std::size_t i = 0; i < frame.imus.size(); ++i) {
        const auto& name = frame.imus[i].imu_name;
        if (name.empty() || name != meta.imu_names[i] ||
            !names.insert(name).second) {
            return false;
        }
    }
    return true;
}
```
:::

After the check, verify freshness, joint enable flags, joint errors, and test conditions. `sequence` is a wrapping frame counter. Record arrival time with a monotonic clock and discard the previous snapshot at the start of each session.

## Target fields and errors {#targets}

<div class="m1-reference-table">

| `JointControlTarget` field | Meaning |
| --- | --- |
| `joint_name` | A joint name from this session |
| `position`, `velocity` | Target angle (rad) and angular velocity (rad/s) |
| `effort` | Feedforward torque (N·m) |
| `kp`, `kd` | Position stiffness and velocity damping. Both must be finite and nonnegative |

</div>

The application can update selected joints. The SDK sends a full frame and reuses the last target for omitted joints. Verify all initial targets against feedback and model limits. Discard cached targets on disconnection or session loss.

- For `operation_not_permitted`, check whether the session was granted.
- For `invalid_argument`, check for duplicate or unknown names, nonfinite values, and negative gains.
- If feedback is missing or stops, suspend sending and [check the feedback path](./08-examples-and-troubleshooting.md#lowlevel-errors). After the main connection recovers, request a new session, read the layout, and validate a fresh first frame.

## Migrating from the standalone v0.0.1 package {#standalone}

The standalone `robot_sdk_lowlevel` package has its own release history. For high-level Robot SDK projects, see the [high-level migration guide](./sdk-version-compatibility.md#sdk-migration).

<div class="m1-reference-table">

| Standalone v0.0.1 | Robot SDK v1.0.1 | Migration check |
| --- | --- | --- |
| Fixed arrays and `JointIndex` | Negotiated names | Rebuild the mapping for every session |
| `pos`, `vel`, `tor` | `position`, `velocity`, `effort` | Check units, direction, and double-to-float conversion |
| `timestamp_ms` | `sequence` and host arrival time | Record arrival time separately from frame counts |
| Battery and light readings in the low-level state | `RobotState::battery` and `OnLuxData()` | Read [both batteries](./07-callbacks-data-types-and-status-reference.md#battery-data) and [illuminance reports](./06-03-data-reporting.md#data-reporting-configuration) separately |

</div>

[Quadruped API](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) · [Joint and IMU data types](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L638-L677) · [Documentation overview](../index.md)
