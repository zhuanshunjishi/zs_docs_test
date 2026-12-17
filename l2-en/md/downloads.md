---
pageClass: l2-downloads
---

# Downloads

<script setup>
import Downloads from '../../l2/.vitepress/theme/Downloads.vue'
</script>

[CAD and URDF models](#models) [SDK and examples](#sdk) [GenisDog](#genisdog) [Product images](#images)

## CAD and URDF models {#models}

Filter by model. STP files provide exterior geometry for checking dimensions and [payload clearance](./03-hardware-interfaces-and-system-architecture.md#payload-mounting-space). Each URDF row opens the GitHub directory for that model, including `urdf/` and `meshes/`. See [individual URDF files](./03-hardware-interfaces-and-system-architecture.md#urdf-models).

> The geometry in `l2-exterior-model.stp` has wheels. Verify the model and mounting holes before designing a payload for the point-foot L2.

<Downloads group="models" />

## SDK and examples {#sdk}

Look up the robot’s RK3588 system version in the [version matrix](./sdk-version-compatibility.md#version-matrix). Download the matching SDK, extract the archive, and open the directory containing `include/`, `lib/`, and `example/`. Follow the [build instructions](./06-sdk-quickstart.md#building-the-examples) to compile the examples.

| SDK version | Download | Example source |
| --- | --- | --- |
| v1.0.1 | [SDK v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) | [First connection](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [Sensor data](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp) |
| v1.0.0 | [SDK v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) | [First connection](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.0/example/quick_start.cpp) · [Sensor data](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.0/example/data.cpp) |
| v0.2.3 | [SDK v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) | [First connection](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/quick_start.cpp) · [Sensor data](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/data.cpp) |
| v0.2.2 | [SDK v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) | [Sensor data](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.2/example/data.cpp) |

### Repositories {#repositories}

<Downloads group="repositories" />

### API headers and build files {#source}

| File | Purpose |
| --- | --- |
| [sdk_client.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | Connections, state events, version queries, and handler access |
| [dog_handler.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | Quadruped methods, callback registration, and Lowlevel sessions |
| [dog_callback.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | Quadruped data, command acknowledgments, and Lowlevel feedback |
| [sdk_connection.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | Connection timeouts, transport reconnection, and session recovery |
| [sdk_error.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | SDK errors, including session and transport loss |
| [sdk_type.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) | Device types, state fields, fault codes, and Lowlevel metadata |
| [example/CMakeLists.txt](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/CMakeLists.txt) | Build targets and shared library settings for the examples |

The links above use the v1.0.1 tag. For older projects, compare [the v0.2.3 headers](https://github.com/zsibot/genisom_robot_sdk/tree/v0.2.3/include/robot_sdk) with the [migration guide](./sdk-version-compatibility.md#migration).

## GenisDog {#genisdog}

For L2 and L2-W, open the [GenisDog download page](https://p1iscu6mj28.feishu.cn/drive/folder/VlZffrW1il5Capdvy7yc4Sg7nqg?from=from_copylink) on an Android phone. The G12 controller supplied with L2-W Ultra comes with GenisDog installed. See [First Use](./11-first-use.md#install-genisdog) for installation and activation.

## Product images {#images}

Select a product image to open the full-size PNG in a new tab. See [Product Introduction and Specifications](./01-product-introduction-and-specifications.md) for a comparison of the three models.

<Downloads group="images" />
