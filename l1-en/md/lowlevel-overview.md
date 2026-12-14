# LowLevel Overview

<script setup>
import SdkTransport from '../../l1/.vitepress/theme/SdkTransport.vue'
</script>

LowLevel provides joint-level access. To read the front right abduction angle, an onboard program selects the front right leg in SPLINE shared memory and reads the `p` field of the `abad` joint. This guide follows read-only feedback on a standard point-foot L1.

## Where feedback comes from {#source}

<SdkTransport />

The onboard SPLINE daemon communicates with the motors and publishes feedback in the `state` area of `/spline_shm`. On Linux the object appears at `/dev/shm/spline_shm`. The [LowLevel header and API reference](./downloads.md#lowlevel) define its layout and access functions.

The 1 ms interval in the [SDK header](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98) describes the motor communication cycle of the SPLINE daemon. The application sets its own sampling and display rates.

## Choose a task {#start}

| Task | Where to start |
| --- | --- |
| Inspect onboard shared memory | [Prepare Linux and check the data source](./lowlevel-setup.md) |
| Trace a joint angle through the source | [Files](./lowlevel-files.md) → [Data structures](./lowlevel-interfaces.md) → [Leg indices](./joint-map.md) |
| Locate one joint reading | [Read the front right abduction angle](./lowlevel-state.md#read) |
| Compare physical and model zero | [Joint zero mapping](./lowlevel-zero.md) |
| Diagnose missing readings or reversed motion | [Troubleshooting](./lowlevel-faq.md) |

For robot-level commands, battery status or mode queries from a host, see the [HighLevel development guide](./08-sdk-development-guide.md).
