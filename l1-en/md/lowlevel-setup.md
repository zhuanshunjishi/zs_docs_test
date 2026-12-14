# Setup and Deployment

Check the L1 SDK header and API documentation on the development computer. Check SPLINE shared memory on the robot’s motion computer. You can complete these checks independently.

## Check the SDK repository files {#build}

Open the [Genisom L1 SDK repository](https://github.com/zsibot/genisom_L1_sdk/tree/main) from [Downloads](./downloads.md#repositories). The paths below are relative to the repository root.

| Repository file | Purpose |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | Leg indices, state structures and shared memory functions |
| [`docs/en/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | LowLevel API reference in English |
| [`docs/zh/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | LowLevel API reference in Chinese |

The [`example/` directory](https://github.com/zsibot/genisom_L1_sdk/tree/main/example) contains two HighLevel examples, `remote_control.cpp` and `sdk_control.cpp`. For LowLevel development, include `lowlevel.h` in your own project.

## Check the header {#verify}

On a Linux development computer with G++ installed, run the following command from the SDK root.

```bash
g++ -std=c++20 -x c++ -fsyntax-only include/zsibot_sdk/lowlevel/lowlevel.h
```

A successful exit means the compiler can parse the header. The `-fsyntax-only` flag limits this check to syntax. Add the SDK’s `include/` directory to your project’s include path and use `#include "zsibot_sdk/lowlevel/lowlevel.h"`.

## Check the onboard data source {#check}

Follow the [connection guide](./05-device-controller-and-app-guide.md) to log in to the motion computer. Confirm that the header matches the firmware. Check the shared memory object and read permission in the onboard terminal.

```bash
hostname
ls -l /dev/shm/spline_shm
test -r /dev/shm/spline_shm && echo "Readable"
```

`Readable` confirms that the current account can read the file. Verify data freshness over a series of samples. For a missing file or insufficient permissions, see [data source troubleshooting](./lowlevel-faq.md#source).

Continue to [Read Joint State](./lowlevel-state.md#read) to locate the front right joint feedback.
