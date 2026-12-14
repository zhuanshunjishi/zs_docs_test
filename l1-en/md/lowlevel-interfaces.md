# Data Structures and API

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) defines the layout of each shared object. Use the header that matches the onboard firmware. The following fields come from the L1 SDK.

## Command and state areas {#layout}

| `spline_data_t` member | Writer | Reader | Contents |
| --- | --- | --- | --- |
| `cmd` | Onboard controller | SPLINE | Joint targets and control parameters |
| `state` | SPLINE | Onboard applications | Motor feedback and status flags |

Each area has its own `legs` array and `consumer_flags`. SPLINE sets consumer flags when it publishes state. `CONSUMER_CONTROL` represents motion control and `CONSUMER_OTHER` represents other modules. The [header comments](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98-L122) describe how producers and consumers handle these flags.

## Joint feedback fields {#feedback}

The `legs` array in `spline_state_data_t` holds four `leg_state_t` records. Each has four `joint_state_t` slots named `abad`, `hip`, `knee` and `foot`. The point-foot L1 uses the first three. Wheeled models also provide wheel feedback.

| Field | Type | Meaning and units |
| --- | --- | --- |
| `p` | `float` | Joint angle in rad |
| `v` | `float` | Angular velocity in rad/s |
| `t` | `float` | Feedback torque in N·m |
| `flags` | `int32_t` | Motor status bits defined in the [SDK header](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61) |

In `cmd`, `joint_control_t` contains position and velocity targets `p_des` and `v_des`, gains `kp` and `kd`, and feedforward torque `t_ff`. For a measured angle, read [`state.legs[0].abad.p`](./lowlevel-files.md#trace).

## Shared memory objects {#objects}

| SDK helper | Object | Contents |
| --- | --- | --- |
| `create_spline_shm()` | `/spline_shm` | Motor commands and state |
| `create_imu_shm()` | `/imu_shm` | Timestamp, acceleration, angular velocity and quaternion |
| `create_bms_shm()` | `/bms_shm` | Battery data where supported by the supplied headers and firmware |

[`create_spline_shm()`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L130-L154) opens shared memory for reading and writing and can create a missing object. To check an existing source, first [inspect the onboard file and permissions](./lowlevel-setup.md#check). Once you have a valid `spline_data_p` pointer, follow the [joint feedback fields](./lowlevel-state.md#logic) to locate the reading.
