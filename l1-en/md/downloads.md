---
pageClass: l1-downloads
---

# Downloads

<script setup>
import Downloads from '../../l1/.vitepress/theme/Downloads.vue'
</script>

[Models and drawings](#models) [Repositories](#repositories) [Example source and build files](#examples) [Product images](#images)

## Models and drawings {#models}

Filter by robot model. Use the CAD model to check mounting clearance and see [dimensions and mounting](./03-system-architecture.md#dimensions) for drawings and payload limits. Select **GitHub** in a URDF row to open the model’s directory with its robot description (`urdf/`) and mesh files (`meshes/`).

<Downloads group="models" />

## Repositories {#repositories}

Open a repository on GitHub or copy the clone command into a terminal. To download a snapshot from GitHub, choose **Code → Download ZIP**.

<Downloads group="repositories" />

## Example source and build files {#examples}

These files come from the [main branch](https://github.com/zsibot/genisom_L1_sdk/tree/main) of the L1 SDK.

| Source file on GitHub | Purpose |
| --- | --- |
| [example/remote_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/remote_control.cpp) | Control the robot from the keyboard and read its state. |
| [example/sdk_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp) | Request SDK control, test motion, and return control to the remote controller. |
| [CMakeLists.txt](https://github.com/zsibot/genisom_L1_sdk/blob/main/CMakeLists.txt) | Check build options and static library selection for the SDK. |
| [example/CMakeLists.txt](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/CMakeLists.txt) | Check the build targets and link settings for both examples. |

[Download and compile](./09-official-examples.md#download-and-compile) · [Build requirements](./08-sdk-development-guide.md#build-requirements)

### LowLevel header and API reference {#lowlevel}

| Repository file | Purpose |
| --- | --- |
| [include/zsibot_sdk/lowlevel/lowlevel.h](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | Leg indices, joint feedback and shared memory definitions |
| [docs/en/api_lowlevel.md](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | English LowLevel API reference |
| [docs/zh/api_lowlevel.md](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | Chinese LowLevel API reference |

[Check the SDK files](./lowlevel-setup.md#build) · [Read joint state](./lowlevel-state.md#read)

## Product images {#images}

Open an image to view the full-resolution transparent PNG. Each RoamerX Pro edition uses the image of its corresponding EDU model. See [product specifications](./01-product-specifications.md) to compare configurations.

<Downloads group="images" />
