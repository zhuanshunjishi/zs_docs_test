---
pageClass: m1-downloads
---

# Downloads

<script setup>
import Downloads from '../../m1/.vitepress/theme/Downloads.vue'
</script>

[Models and drawings](#models) [SDK downloads and repositories](#repositories)

## Models and drawings {#models}

Before designing a payload, check the dimensions, mounting space, and load limits. Use the STP model to check clearance. See the [expansion compartment](./03-system-components-and-hardware-interfaces.md#expansion-compartment) for connector locations.

<Downloads group="models" />

## SDK Downloads and Repositories {#repositories}

Check the RK3588 version on the controller. Use the [version matrix](./sdk-version-compatibility.md#version-matrix) and the documentation supplied with your robot to select an SDK. For v1.0.1, download the first ZIP below or copy the clone command, then follow the [quickstart](./04-sdk-quickstart.md#sdk-contents) to build the read-only example.

| SDK version | Package |
| --- | --- |
| **v1.0.1** | [Download v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) |
| v1.0.0 | [Download v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) |
| v0.2.3 | [Download v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) |
| v0.2.2 | [Download v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) |

Extract the ZIP on Linux to preserve shared library symlinks. Keep headers, libraries, and examples on the same release. [Other releases](https://github.com/zsibot/genisom_robot_sdk/tags) · [Migrate from v0.2.3](./sdk-version-compatibility.md#sdk-migration)

<Downloads group="repositories" />
