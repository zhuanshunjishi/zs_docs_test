---
pageClass: l2-downloads
---

# 下载汇总

<script setup>
import Downloads from '../.vitepress/theme/Downloads.vue'
</script>

[外观模型与 URDF](#models) [SDK 与示例](#sdk) [GenisDog](#genisdog) [产品原图](#images)

## 外观模型与 URDF {#models}

按机型筛选资料。STP 模型用于核对尺寸和[上装安装范围](./03-hardware-interfaces-and-system-architecture.md#上装安装范围)。URDF 行的 **GitHub** 按钮直达对应机型目录，内含 `urdf/` 和 `meshes/`。也可[直接查看各机型的 URDF 文件](./03-hardware-interfaces-and-system-architecture.md#urdf-models)。

> `l2-exterior-model.stp` 显示轮足结构。设计点足版 L2 上装前，请先核对机型和安装孔位。

<Downloads group="models" />

## SDK 与示例 {#sdk}

先按机器人上的 RK3588 系统版本查[版本对应表](./sdk-version-compatibility.md#版本对应表)，再下载对应的 SDK。解压后进入包含 `include/`、`lib/` 和 `example/` 的目录，按[快速开始](./06-sdk-quickstart.md#编译示例)编译示例。

| SDK 版本 | 下载 | 示例源码 |
| --- | --- | --- |
| v1.0.1 | [SDK v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) | [首次连接](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [传感器数据](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp) |
| v1.0.0 | [SDK v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) | [首次连接](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.0/example/quick_start.cpp) · [传感器数据](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.0/example/data.cpp) |
| v0.2.3 | [SDK v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) | [首次连接](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/quick_start.cpp) · [传感器数据](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/data.cpp) |
| v0.2.2 | [SDK v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) | [传感器数据示例](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.2/example/data.cpp) |

### 代码仓库 {#repositories}

<Downloads group="repositories" />

### 接口与构建文件 {#source}

| 文件 | 用途 |
| --- | --- |
| [sdk_client.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | 连接、断开、连接状态事件、版本查询和获取机型处理器 |
| [dog_handler.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | 四足业务接口、回调注册和 Lowlevel 会话 |
| [dog_callback.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | 四足数据回调、控制应答和低层复合反馈 |
| [sdk_connection.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | 连接超时、传输重连和逻辑会话恢复策略 |
| [sdk_error.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | SDK 错误码，包括会话丢失和传输丢失 |
| [sdk_type.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) | 设备类型、状态字段、故障码和低层元数据 |
| [example/CMakeLists.txt](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/CMakeLists.txt) | 官方示例的构建目标与动态库链接配置 |

以上文件固定到 v1.0.1 标签。维护旧工程时，可对照 [v0.2.3 头文件](https://github.com/zsibot/genisom_robot_sdk/tree/v0.2.3/include/robot_sdk)和[版本迁移说明](./sdk-version-compatibility.md#migration)。

## GenisDog {#genisdog}

L2 和 L2-W 用户可用安卓手机打开 [GenisDog 下载页面](https://p1iscu6mj28.feishu.cn/drive/folder/VlZffrW1il5Capdvy7yc4Sg7nqg?from=from_copylink)。L2-W Ultra 标配的 G12 带屏遥控器已内置应用。安装和激活步骤见[首次使用](./11-first-use.md#安装-genisdog)。

## 产品原图 {#images}

点击机型图片可在新标签页查看 PNG 原图。三个版本的配置差异见[产品介绍与规格](./01-product-introduction-and-specifications.md)。

<Downloads group="images" />
