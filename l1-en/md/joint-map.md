# Joint Mapping, State and Zero Reference

<script setup>
import JointMapping from '../../l1/.vitepress/theme/JointMapping.vue'
import LowLevelFields from '../../l1/.vitepress/theme/LowLevelFields.vue'
</script>

[Joint Index Mapping](#joint-index-mapping) · [Read Joint State](#read-joint-state) · [Joint Zero Mapping](#joint-zero-mapping)

## Joint Index Mapping

Use the robot’s own left and right. Identify the physical leg and joint first, then look up the reading.

### Read the abduction angle by leg {#legs}

**FR means the robot’s front right leg in both interfaces.** The physical leg stays the same when you switch interfaces. Each index locates a reading within its own data structure.

Each row shows two ways to read the abduction angle of one leg, in radians.

<JointMapping />

HighLevel returns an [array of joint angles](./06-02-real-time-sensor-data.md#access-to-electrical-and-joint-data). In LowLevel you can use the [leg names defined in lowlevel.h](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27). For example, `state.legs[LEG_FRONT_RIGHT]` and `state.legs[0]` both access the front right leg.

### Joints on one leg {#joints}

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

## Read Joint State

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) defines the shared memory layout for joint feedback. The front right leg (FR) illustrates how to locate a reading in your own application. First [check the header and onboard data source](./lowlevel-overview.md#build).

### Read the front right abduction angle {#read}

This C++ fragment assumes your application already has a valid `spline_data_p` pointer named `spline_data`. The header defines `LEG_FRONT_RIGHT` as `0`.

```cpp
const auto& fr = spline_data->state.legs[LEG_FRONT_RIGHT];
const float angle_rad = fr.abad.p;
```

<LowLevelFields />

The diagram’s `legs[0]` and the code’s `legs[LEG_FRONT_RIGHT]` both select the front right leg. The `abad` member holds the abduction joint state and `p` gives its angle in radians. See [readings by leg](#legs) for the other legs.

### Feedback fields for one joint {#logic}

| Expression | Quantity | Unit |
| --- | --- | --- |
| `fr.abad.p` | Angle | rad |
| `fr.abad.v` | Angular velocity | rad/s |
| `fr.abad.t` | Torque | N·m |
| `fr.abad.flags` | Motor status | Bit flags |

### Angle, angular velocity and torque {#values}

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

Units for `p`, `v` and `t` are rad, rad/s and N·m respectively. Record sample times and angle references when comparing measurements.

### Definitions in the SDK {#source}

- The [leg enum](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27-L30) defines the index for each of the four legs.
- The [joint and leg state structures](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61-L96) define `flags`, `p`, `v`, `t` and the joint slots.
- The [shared memory structure and mapping function](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L123-L154) define the `state` and `cmd` areas and how the application accesses them.

For unexpected readings, see [joint feedback troubleshooting](./lowlevel-faq.md#readings).

## Joint Zero Mapping

On one point-foot L1, the front right abduction joint read `+0.5045 rad` when the model was at zero. The motor and model can use different angle references for the same physical pose. Two reference samples establish offset and direction.

### Establish a reference at A {#reference}

Identify the joint using the [index table](#legs). For a known physical pose A, record the model angle `q_A` and the median motor reading `p_A`. Keep the raw recording, joint name and the geometric reference for A.

### Check direction at B {#direction}

Use a separate recording at pose B for the same joint. Compare how the model angle and motor reading changed from A. Set `s = +1` if they changed in the same direction and `s = -1` if they changed in opposite directions. If the change is within the observed spread, collect clearer evidence.

This case assumes equal magnitudes of angular change. All angles are in rad.

```python
def model_angle(p, p_a, q_a, direction):
    return q_a + direction * (p - p_a)
```

`p` is the motor reading and the result is the model angle `q`. This conversion runs in the application and preserves the encoder settings.

### Front right ABAD example {#example}

For this joint, `q_A = 0` and `p_A = +0.5045`. At B the model angle increased while the motor reading fell to `+0.1070`, so `s = -1`. For a later sample with `p = +0.3626`, the calculation gives the following model angle.

```text
q = 0 + (-1) × (0.3626 - 0.5045) = +0.1419 rad
```

The values belong to one recorded L1. Use the A and B references for the actual robot and joint.

### Diagnose a mismatch {#diagnosis}

- **Unexpected joint reading.** Verify the full joint name, such as `FR_ABAD_JOINT`, then [check the field for that leg](#legs).
- **Reversed direction.** Verify the A and B recording labels and the direction of the model axis.
- **Nearly constant offset.** Check the geometry behind `q_A` and the units of `p_A`.
- **Unchanging readings.** Review the recording summary and [data source checks](./lowlevel-faq.md#readings).
