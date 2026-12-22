# LowLevel Overview and Setup {#lowlevel-overview}

<script setup>
import LowLevelTransport from '../../l1/.vitepress/theme/LowLevelTransport.vue'
</script>

LowLevel provides joint-level access. To read the front right abduction angle, an onboard program selects the front right leg in SPLINE shared memory and reads the `p` field of the `abad` joint. This guide follows read-only feedback on a standard point-foot L1.

## Where feedback comes from {#source}

<LowLevelTransport />

The onboard SPLINE daemon communicates with the motors and publishes feedback in the `state` area of `/spline_shm`. On Linux the object appears at `/dev/shm/spline_shm`. The [LowLevel header and API reference](#build) define its layout and access functions.

The 1 ms interval in the [SDK header](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98) describes the motor communication cycle of the SPLINE daemon. The application sets its own sampling and display rates.

## Setup and Deployment

Check the L1 SDK header and API documentation on the development computer. Check SPLINE shared memory on the robot’s motion computer. You can complete these checks independently.

### Check the SDK repository files {#build}

Open the [Genisom L1 SDK repository](https://github.com/zsibot/genisom_L1_sdk/tree/main) from [Downloads](./downloads.md#repositories). The paths below are relative to the repository root.

| Repository file | Purpose |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | Leg indices, state structures and shared memory functions |
| [`docs/en/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | LowLevel API reference in English |
| [`docs/zh/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | LowLevel API reference in Chinese |

The [`example/` directory](https://github.com/zsibot/genisom_L1_sdk/tree/main/example) contains two HighLevel examples, `remote_control.cpp` and `sdk_control.cpp`. For LowLevel development, include `lowlevel.h` in your own project.

### Check the header {#verify}

On a Linux development computer with G++ installed, run the following command from the SDK root.

```bash
g++ -std=c++20 -x c++ -fsyntax-only include/zsibot_sdk/lowlevel/lowlevel.h
```

A successful exit means the compiler can parse the header. The `-fsyntax-only` flag limits this check to syntax. Add the SDK’s `include/` directory to your project’s include path and use `#include "zsibot_sdk/lowlevel/lowlevel.h"`.

### Check the onboard data source {#check}

Follow the [connection guide](./05-device-controller-and-app-guide.md) to log in to the motion computer. Confirm that the header matches the firmware. Check the shared memory object and read permission in the onboard terminal.

```bash
hostname
ls -l /dev/shm/spline_shm
test -r /dev/shm/spline_shm && echo "Readable"
```

`Readable` confirms that the current account can read the file. Verify data freshness over a series of samples. For a missing file or insufficient permissions, see [data source troubleshooting](./lowlevel-faq.md#source).

## Choose a task {#start}

| Task | Where to start |
| --- | --- |
| Check shared memory layouts and functions | [Project Files](./lowlevel-files.md) |
| Map a physical leg to its joint feedback | [Leg indices](./joint-map.md#legs) · [Read the front right abduction angle](./joint-map.md#read) |
| Compare physical and model zero | [Joint zero mapping](./joint-map.md#joint-zero-mapping) |
| Diagnose missing data, permissions or reversed motion | [Troubleshooting](./lowlevel-faq.md) |

For robot-level commands, battery status or mode queries from a host, see the [HighLevel development guide](./08-sdk-development-guide.md).
