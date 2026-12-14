# LowLevel Troubleshooting

## Missing shared memory or read permission {#source}

Confirm that the shell is on the robot’s motion computer. Check `/dev/shm/spline_shm` there and verify that the firmware supplies the SPLINE service, the service is running and the login account has read access. The matching service provides the object. [Environment checks](./lowlevel-setup.md#check)

## Unexpected or unchanging joint feedback {#readings}

| Symptom | Check first |
| --- | --- |
| Incomplete state data | Check the offset and size of `state` in the SDK header and verify that the header matches the firmware. |
| Unexpected angle | Check the physical leg, joint field, angle units and motor status bits. |
| Repeated identical values | Review timestamps, other joints and the capture summary to distinguish a stationary pose from stale data. |

## How to verify that both readings refer to the same leg {#order}

Identify the leg from the robot’s perspective, then [look up that leg in both interfaces](./joint-map.md#legs). FR means front right in both. HighLevel `GetLegAbadJoint()[1]` and LowLevel `state.legs[LEG_FRONT_RIGHT].abad.p` both read its abduction angle.

Indices locate feedback in each data structure. Keep the physical side fixed and use the index defined by each interface. For binary point-foot L1 data, advance four slots per leg.

## Model zero and the physical reading differ {#zero}

Check units, joint name, the geometry at A and the direction of change at B. Raw values and model angles use different references. See the [front right ABAD example](./lowlevel-zero.md#example).
