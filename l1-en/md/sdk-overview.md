# SDK Overview

<script setup>
import SdkTransport from '../../l1/.vitepress/theme/SdkTransport.vue'
</script>

On a development computer, use [**HighLevel**](./08-sdk-development-guide.md) to query robot status or send motion commands over UDP. On the robot’s motion computer, use [**LowLevel**](./lowlevel-overview.md) to read an individual joint’s angle, angular velocity and feedback torque from SPLINE shared memory. Consider the front right hip abduction angle. With HighLevel, the application reads the four most recently reported hip abduction angles from the SDK cache and selects the front right value by index. With LowLevel, it selects the front right leg by name in the `state` area, then reads the angle from `abad.p`.

<SdkTransport />
