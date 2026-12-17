---
pageClass: m1-downloads
---

# Downloads

<script setup>
import Downloads from '../../m1/.vitepress/theme/Downloads.vue'
</script>

[Models and drawings](#models) [SDK downloads](#repositories) [Examples and headers](#examples) [Product image](#images)

## Models and drawings {#models}

Before designing a payload, check the dimensions, mounting space, and load limits. Use the STP model to check clearance. See the [expansion compartment](./03-system-components-and-hardware-interfaces.md#expansion-compartment) for connector locations.

Select **GitHub** in the URDF row to open the M1 model directory. The robot description is in `urdf/genisom_m1.urdf` and the matching meshes are in `meshes/`.

<Downloads group="models" />

## SDK Downloads and Repositories {#repositories}

Check the RK3588 version on the controller. Use the [version matrix](./sdk-version-compatibility.md#version-matrix) and the documentation supplied with your robot to select an SDK. For v1.0.1, download the first ZIP below or copy the clone command, then follow the [quickstart](./04-sdk-quickstart.md#sdk-contents) to build the read-only example.

| SDK version | Package | Example source |
| --- | --- | --- |
| **v1.0.1** | [Download v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) | [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) |
| v1.0.0 | [Download v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) | [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.0/example/quick_start.cpp) |
| v0.2.3 | [Download v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) | [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/quick_start.cpp) |
| v0.2.2 | [Download v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) | [`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.2/example/data.cpp) |

Extract the ZIP on Linux to preserve shared library symlinks. Keep headers, libraries, and examples on the same release. [Other releases](https://github.com/zsibot/genisom_robot_sdk/tags) · [Migrate from v0.2.3](./sdk-version-compatibility.md#sdk-migration)

<Downloads group="repositories" />

## Examples and Headers {#examples}

These files are from [Robot SDK v1.0.1](https://github.com/zsibot/genisom_robot_sdk/tree/v1.0.1). Start with [`quick_start`](./04-sdk-quickstart.md#first-run). Control, lighting, task, and joint examples can change the robot’s state. Check model support and operating conditions before running them.

| Quadruped examples | Purpose |
| --- | --- |
| [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) | Check the handshake, device details, and first state report without sending motion commands |
| [`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp) | Register callbacks and configure sensor reports |
| [`sync.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp) · [`async.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/async.cpp) | Compare synchronous and asynchronous light commands |
| [`manual_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp) · [`auto_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/auto_reconnect.cpp) | Compare application-driven and SDK transport reconnection |
| [`take_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/take_control.cpp) · [`control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp) | Handle ownership events and requests. See `control.cpp` for release |
| [`dock_pairing.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dock_pairing.cpp) · [`recharge.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp) | Pair a dock, start a recharge task, or undock |
| [`camera_bitrate.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/camera_bitrate.cpp) · [`led.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/led.cpp) | Set the camera bitrate and control status LEDs |
| [`dog_lowlevel_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp) | Send targets to four wheel joints. Check the device’s joint names before use |

See [`example/CMakeLists.txt`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/CMakeLists.txt) for the build targets. You can [build just `quick_start`](./04-sdk-quickstart.md#build-official-examples).

### Key Headers {#headers}

| `include/robot_sdk/` | Purpose |
| --- | --- |
| [`sdk_client.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | Create an `SDKClient`, connect, query versions and device details, and obtain a `DogHandler` |
| [`dog_handler.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | Register callbacks and manage data reporting, control requests, and Lowlevel sessions for quadrupeds |
| [`dog_callback.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | Look up the methods of `IDogDataCallback` and `IDogControlCallback` |
| [`sdk_connection.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | Check connection events, session recovery, and transport reconnection settings |
| [`sdk_type.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) | Check device types, state fields, fault codes, and joint metadata |
| [`sdk_error.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | Look up SDK error codes and categories |

[v0.2.3 examples](https://github.com/zsibot/genisom_robot_sdk/tree/v0.2.3/example) · [v0.2.3 headers](https://github.com/zsibot/genisom_robot_sdk/tree/v0.2.3/include/robot_sdk) · [Compare callback registration](./sdk-version-compatibility.md#quick-start-diff)

## Product image {#images}

<Downloads group="images" />
