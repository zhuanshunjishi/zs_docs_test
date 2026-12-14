---
pageClass: l1-downloads
---

# 下载汇总

<script setup>
import Downloads from '../.vitepress/theme/Downloads.vue'
</script>

[模型与技术资料](#models) [代码仓库](#repositories) [示例源码与构建文件](#examples) [产品原图](#images)

## 模型与技术资料 {#models}

按机型筛选资料。外观模型用于核对上装空间，尺寸与负载条件见[结构与安装](./03-system-architecture.md#dimensions)。点击 URDF 行的 **GitHub**，可在对应机型目录中查看描述文件（`urdf/`）和网格文件（`meshes/`）。

<Downloads group="models" />

## 代码仓库 {#repositories}

点击仓库名在 GitHub 查看文件，或复制克隆命令到终端。使用浏览器下载时，在仓库页选择 **Code → Download ZIP**。

<Downloads group="repositories" />

## 示例源码与构建文件 {#examples}

以下文件来自 L1 SDK 的 [main 分支](https://github.com/zsibot/genisom_L1_sdk/tree/main)。

| GitHub 源文件 | 用途 |
| --- | --- |
| [example/remote_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/remote_control.cpp) | 用键盘遥控机器人并读取状态 |
| [example/sdk_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp) | 验证 SDK 控制权申请、运动控制和交还 |
| [CMakeLists.txt](https://github.com/zsibot/genisom_L1_sdk/blob/main/CMakeLists.txt) | 查看根工程的编译选项和静态库选择规则 |
| [example/CMakeLists.txt](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/CMakeLists.txt) | 查看两个示例的构建目标和链接配置 |

[下载与编译步骤](./09-official-examples.md#下载与编译) · [构建要求](./08-sdk-development-guide.md#构建要求)

### LowLevel 头文件与接口文档 {#lowlevel}

| 仓库文件 | 用途 |
| --- | --- |
| [include/zsibot_sdk/lowlevel/lowlevel.h](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | 腿部枚举、关节反馈和共享内存定义 |
| [docs/zh/api_lowlevel.md](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | 中文 LowLevel API 文档 |
| [docs/en/api_lowlevel.md](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | 英文 LowLevel API 文档 |

[核对 SDK 文件](./lowlevel-setup.md#build) · [关节状态读取](./lowlevel-state.md#read)

## 产品原图 {#images}

点击图片查看透明 PNG 原图。点足和轮足的智航 Pro 版分别共用对应的 EDU 图片。机型差异见[产品规格对比](./01-product-specifications.md)。

<Downloads group="images" />
