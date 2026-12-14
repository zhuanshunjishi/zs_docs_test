# Joint Index Mapping

<script setup>
import JointMapping from '../../l1/.vitepress/theme/JointMapping.vue'
</script>

Use the robot’s own left and right. Identify the physical leg and joint first, then look up the reading.

## Read the abduction angle by leg {#legs}

**FR means the robot’s front right leg in both interfaces.** The physical leg stays the same when you switch interfaces. Each index locates a reading within its own data structure.

Each row shows two ways to read the abduction angle of one leg, in radians.

<JointMapping />

HighLevel returns an [array of joint angles](./06-02-real-time-sensor-data.md#access-to-electrical-and-joint-data). In LowLevel you can use the [leg names defined in lowlevel.h](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27). For example, `state.legs[LEG_FRONT_RIGHT]` and `state.legs[0]` both access the front right leg.

## Joints on one leg {#joints}

For the front right leg, use `[1]` in each HighLevel joint angle array. In LowLevel, select the front right leg once using `LEG_FRONT_RIGHT`. Here `fr` refers to that leg’s state.

```cpp
const auto& fr = state.legs[LEG_FRONT_RIGHT];
```

| Joint | HighLevel angle query | LowLevel angle field |
| --- | --- | --- |
| ABAD, abduction/adduction | `GetLegAbadJoint()[1]` | `fr.abad.p` |
| HIP, hip pitch | `GetLegHipJoint()[1]` | `fr.hip.p` |
| KNEE, knee pitch | `GetLegKneeJoint()[1]` | `fr.knee.p` |
| FOOT, wheel on wheeled models | `GetLegFootJoint()[1]` | `fr.foot.p` |

The point-foot L1 uses the first three joints. A binary parser still advances four slots per leg.

## Angle, angular velocity and torque {#values}

```cpp
// HighLevel, front right abduction joint
const auto p = zsibot_exec.GetLegAbadJoint()[1];
const auto v = zsibot_exec.GetLegAbadJointVel()[1];
const auto t = zsibot_exec.GetLegAbadJointTorque()[1];
```

```cpp
// The same joint in a LowLevel state snapshot
const auto& joint = state.legs[LEG_FRONT_RIGHT].abad;
const auto p = joint.p;
const auto v = joint.v;
const auto t = joint.t;
```

Units for `p`, `v` and `t` are rad, rad/s and N·m respectively. Record sample times and angle references when comparing measurements. See [Read Joint State](./lowlevel-state.md).
