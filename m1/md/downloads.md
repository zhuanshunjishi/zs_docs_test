---
pageClass: m1-downloads
---

# 下载汇总

<script setup>
import Downloads from '../.vitepress/theme/Downloads.vue'
</script>

[模型与技术资料](#models) [SDK 下载与仓库](#repositories) [示例与头文件](#examples) [产品原图](#images)

## 模型与技术资料 {#models}

设计上装时，先核对外形尺寸、安装空间和负载条件，再用 STP 外观模型检查装配间隙。接口位置见[扩展仓](./03-system-components-and-hardware-interfaces.md#扩展仓)。

点击 URDF 模型一行的 **GitHub**，即可打开 M1 模型目录。描述文件位于 `urdf/genisom_m1.urdf`，配套网格位于 `meshes/`。

<Downloads group="models" />

## SDK 下载与代码仓库 {#repositories}

先用遥控器查看 RK3588 系统版本，对照[版本对应表](./sdk-version-compatibility.md#版本对应表)和设备交付说明选择 SDK。使用 v1.0.1 时，下载下表第一行的 ZIP 或复制下方的克隆命令，然后按[快速开始](./04-sdk-quickstart.md#sdk-目录)编译只读示例。

| SDK 版本 | 开发包 | 示例源码 |
| --- | --- | --- |
| **v1.0.1** | [下载 v1.0.1 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.1.zip) | [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) |
| v1.0.0 | [下载 v1.0.0 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v1.0.0.zip) | [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.0/example/quick_start.cpp) |
| v0.2.3 | [下载 v0.2.3 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.3.zip) | [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/quick_start.cpp) |
| v0.2.2 | [下载 v0.2.2 ZIP](https://github.com/zsibot/genisom_robot_sdk/archive/refs/tags/v0.2.2.zip) | [`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.2/example/data.cpp) |

在 Linux 中解压 ZIP，保留动态库的符号链接。维护旧工程时，请配套使用同一版本的头文件、动态库和示例。[其他版本](https://github.com/zsibot/genisom_robot_sdk/tags) · [从 v0.2.3 迁移](./sdk-version-compatibility.md#sdk-migration)

<Downloads group="repositories" />

## 示例与头文件 {#examples}

以下文件均来自 [Robot SDK v1.0.1](https://github.com/zsibot/genisom_robot_sdk/tree/v1.0.1)。首次连接请运行 [`quick_start`](./04-sdk-quickstart.md#first-run)。控制、灯光、任务和关节示例会改变设备状态，运行前请核对适用机型和现场条件。

| 四足示例 | 用途 |
| --- | --- |
| [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) | 只读检查握手、设备信息和首帧状态 |
| [`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp) | 注册回调，配置并读取传感器数据 |
| [`sync.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp) · [`async.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/async.cpp) | 比较同步与异步灯光命令的发送结果 |
| [`manual_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp) · [`auto_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/auto_reconnect.cpp) | 查看应用重连与 SDK 传输重连 |
| [`take_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/take_control.cpp) · [`control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp) | 查看控制权事件与申请，主动释放见 `control.cpp` |
| [`dock_pairing.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dock_pairing.cpp) · [`recharge.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp) | 查看充电桩配对、回充和离桩任务 |
| [`camera_bitrate.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/camera_bitrate.cpp) · [`led.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/led.cpp) | 查看相机码率配置与状态灯控制 |
| [`dog_lowlevel_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp) | 向指定的四个轮端关节发送目标，运行前须核对设备关节名称 |

构建目标见 [`example/CMakeLists.txt`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/CMakeLists.txt)。可按[编译官方示例](./04-sdk-quickstart.md#编译官方示例)单独构建 `quick_start`。

### 常用头文件 {#headers}

| `include/robot_sdk/` | 用途 |
| --- | --- |
| [`sdk_client.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | 创建 `SDKClient`，建立连接、查询版本和设备信息、获取 `DogHandler` |
| [`dog_handler.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | 注册四足回调，配置数据上报，管理控制请求和 Lowlevel 会话 |
| [`dog_callback.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | 查阅 `IDogDataCallback` 和 `IDogControlCallback` 的回调签名 |
| [`sdk_connection.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | 查看连接状态事件、会话恢复与传输重连配置 |
| [`sdk_type.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) | 核对设备类型、状态字段、故障码和关节元数据 |
| [`sdk_error.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | 查找 SDK 错误码及错误类别 |

[v0.2.3 示例源码](https://github.com/zsibot/genisom_robot_sdk/tree/v0.2.3/example) · [v0.2.3 头文件](https://github.com/zsibot/genisom_robot_sdk/tree/v0.2.3/include/robot_sdk) · [新旧回调写法对照](./sdk-version-compatibility.md#quick-start-diff)

## 产品原图 {#images}

<Downloads group="images" />
