# Read Joint State

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) defines the shared memory layout for joint feedback. The front right leg (FR) illustrates how to locate a reading in your own application. First [check the header and onboard data source](./lowlevel-setup.md#build).

<script setup>
import LowLevelFields from '../../l1/.vitepress/theme/LowLevelFields.vue'
</script>

## Read the front right abduction angle {#read}

This C++ fragment assumes your application already has a valid `spline_data_p` pointer named `spline_data`. The header defines `LEG_FRONT_RIGHT` as `0`.

```cpp
const auto& fr = spline_data->state.legs[LEG_FRONT_RIGHT];
const float angle_rad = fr.abad.p;
```

<LowLevelFields />

The diagram’s `legs[0]` and the code’s `legs[LEG_FRONT_RIGHT]` both select the front right leg. The `abad` member holds the abduction joint state and `p` gives its angle in radians. See [readings by leg](./joint-map.md#legs) for the other legs.

## Feedback fields for one joint {#logic}

| Expression | Quantity | Unit |
| --- | --- | --- |
| `fr.abad.p` | Angle | rad |
| `fr.abad.v` | Angular velocity | rad/s |
| `fr.abad.t` | Torque | N·m |
| `fr.abad.flags` | Motor status | Bit flags |

## Definitions in the SDK {#source}

- The [leg enum](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27-L30) defines the index for each of the four legs.
- The [joint and leg state structures](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61-L96) define `flags`, `p`, `v`, `t` and the joint slots.
- The [shared memory structure and mapping function](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L123-L154) define the `state` and `cmd` areas and how the application accesses them.

For unexpected readings, see [joint feedback troubleshooting](./lowlevel-faq.md#readings).
