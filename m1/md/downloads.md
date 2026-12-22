---
pageClass: m1-downloads
---

# 下载汇总

<script setup>
import Downloads from '../.vitepress/theme/Downloads.vue'
</script>

[模型与技术资料](#models) [SDK 下载与代码仓库](#repositories)

## 模型与技术资料 {#models}

设计上装时，先核对外形尺寸、安装空间和负载条件，再用 STP 外观模型检查装配间隙。接口位置见[扩展仓](./03-system-components-and-hardware-interfaces.md#扩展仓)。

<Downloads group="models" />

## SDK 下载与代码仓库 {#repositories}

先用遥控器查看 RK3588 系统版本，对照[版本对应表](./sdk-version-compatibility.md#版本对应表)和设备交付说明选择 SDK。使用 v1.0.1 时，下载下表第一行的 ZIP 或复制下方的克隆命令，然后按[快速开始](./04-sdk-quickstart.md#sdk-目录)编译只读示例。

| SDK 版本 | 开发包 |
| --- | --- |
| **v1.0.1** | [下载 v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) |
| v1.0.0 | [下载 v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) |
| v0.2.3 | [下载 v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) |
| v0.2.2 | [下载 v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) |

在 Linux 中解压 ZIP，保留动态库的符号链接。维护旧工程时，请配套使用同一版本的头文件、动态库和示例。[其他版本](https://github.com/zsibot/genisom_robot_sdk/tags) · [从 v0.2.3 迁移](./sdk-version-compatibility.md#sdk-migration)

<Downloads group="repositories" />
