---
pageClass: l2-downloads
---

# Downloads

<script setup>
import Downloads from '../../l2/.vitepress/theme/Downloads.vue'
</script>

[CAD and URDF models](#models) [SDK downloads](#sdk) [Repositories](#repositories) [GenisDog](#genisdog)

## CAD and URDF models {#models}

> The geometry in `l2-exterior-model.stp` has wheels. Verify the model and mounting holes before designing a payload for the point-foot L2.

<Downloads group="models" />

## SDK downloads {#sdk}

Look up the robot’s RK3588 system version in the [version matrix](./sdk-version-compatibility.md#version-matrix). Download the matching SDK, extract the archive, and open the directory containing `include/`, `lib/`, and `example/`. Follow the [build instructions](./06-sdk-quickstart.md#building-the-examples) to compile the examples.

| SDK version | Download |
| --- | --- |
| v1.0.1 | [SDK v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) |
| v1.0.0 | [SDK v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) |
| v0.2.3 | [SDK v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) |
| v0.2.2 | [SDK v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) |

## Repositories {#repositories}

<Downloads group="repositories" />

## GenisDog {#genisdog}

For L2 and L2-W, open the [GenisDog download page](https://p1iscu6mj28.feishu.cn/drive/folder/VlZffrW1il5Capdvy7yc4Sg7nqg?from=from_copylink) on an Android phone. The G12 controller supplied with L2-W Ultra comes with GenisDog installed. See [First Use](./11-first-use.md#install-genisdog) for installation and activation.
