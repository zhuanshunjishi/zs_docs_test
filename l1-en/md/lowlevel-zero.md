# Joint Zero Mapping

On one point-foot L1, the front right abduction joint read `+0.5045 rad` when the model was at zero. The motor and model can use different angle references for the same physical pose. Two reference samples establish offset and direction.

## Establish a reference at A {#reference}

Identify the joint using the [index table](./joint-map.md). For a known physical pose A, record the model angle `q_A` and the median motor reading `p_A`. Keep the raw recording, joint name and the geometric reference for A.

## Check direction at B {#direction}

Use a separate recording at pose B for the same joint. Compare how the model angle and motor reading changed from A. Set `s = +1` if they changed in the same direction and `s = -1` if they changed in opposite directions. If the change is within the observed spread, collect clearer evidence.

This case assumes equal magnitudes of angular change. All angles are in rad.

```python
def model_angle(p, p_a, q_a, direction):
    return q_a + direction * (p - p_a)
```

`p` is the motor reading and the result is the model angle `q`. This conversion runs in the application and preserves the encoder settings.

## Front right ABAD example {#example}

For this joint, `q_A = 0` and `p_A = +0.5045`. At B the model angle increased while the motor reading fell to `+0.1070`, so `s = -1`. For a later sample with `p = +0.3626`, the calculation gives the following model angle.

```text
q = 0 + (-1) × (0.3626 - 0.5045) = +0.1419 rad
```

The values belong to one recorded L1. Use the A and B references for the actual robot and joint.

## Diagnose a mismatch {#diagnosis}

- **Unexpected joint reading.** Verify the full joint name, such as `FR_ABAD_JOINT`, then [check the field for that leg](./joint-map.md#legs).
- **Reversed direction.** Verify the A and B recording labels and the direction of the model axis.
- **Nearly constant offset.** Check the geometry behind `q_A` and the units of `p_A`.
- **Unchanging readings.** Review the recording summary and [data source checks](./lowlevel-faq.md#readings).
