# SDK Overview

<script setup>
import SdkTransport from '../../l1/.vitepress/theme/SdkTransport.vue'
import SdkFiles from '../../l1/.vitepress/theme/SdkFiles.vue'
import LowLevelFields from '../../l1/.vitepress/theme/LowLevelFields.vue'
</script>

Use [HighLevel](./08-sdk-development-guide.md) to query robot status and send motion commands from a development computer. Use [LowLevel](./lowlevel-overview.md) to read individual motor angles, angular velocities and torques on the robot. Both interfaces expose joint angles. They use different communication paths and leg indices.

## Communication paths {#communication}

<SdkTransport />

**HighLevel** sends JSON over UDP. By default, the robot receives commands and heartbeats on port `8081`, and the host receives state on port `8080`. The SDK caches the joint feedback from `leg_joint_info`. Calling [`GetLegAbadJoint()`](./06-02-real-time-sensor-data.md#access-to-electrical-and-joint-data) reads the four most recently reported abduction angles.

**LowLevel** uses shared memory on the robot. The SPLINE daemon reads joint targets from `cmd` and writes motor feedback to `state`. An onboard program [reads joint feedback](./lowlevel-state.md#read) from the state area.

Arrows show data direction. Commands, feedback updates and application reads have independent timing.

## Read the same joint {#same-joint}

**Both examples read the abduction angle of the robot’s front right leg (FR).** HighLevel locates the leg in an array of joint angles. LowLevel uses the named leg constant to select the same leg’s state.

```cpp
// HighLevel · front right (FR)
const auto fr_abad = zsibot_exec.GetLegAbadJoint()[1];
```

```cpp
// LowLevel · front right (FR)
const auto& fr = spline_data->state.legs[LEG_FRONT_RIGHT];
const auto fr_abad = fr.abad.p;
```

Use the robot’s own left and right. [Look up the same physical leg](./joint-map.md#legs) in both interfaces, then check the joint, units and sampling time.

## SDK files and code paths {#files}

When you build from the SDK root, CMake selects a static library for the target CPU and builds two examples under `example/`. The diagram traces the build targets, source files and headers. Both examples query joints through `ZsibotExecutor`.

<SdkFiles />

Both examples include [`zsibot_api.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/zsibot_api.h), which declares `GetLegAbadJoint()`. It includes [`zsibot_define.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/zsibot_define.h) for the `Role` enum and the `float32_t` type. See the [joint query in the official examples](./09-official-examples.md#read-abad).

## Trace a LowLevel joint field {#fields}

Follow the structures in [`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) from the shared memory mapping to the front right abduction angle.

<LowLevelFields />

[Fields and units](./lowlevel-interfaces.md) · [Read joint state](./lowlevel-state.md#read) · [Joint zero mapping](./lowlevel-zero.md)
