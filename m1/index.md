# 智身铜锤 M1 SDK 开发文档

![智身铜锤 M1 涉水行进](./assets/product/m1-desert-terrain-test.jpg){width=1920 height=1080}

## 文档说明

本指南面向铜锤 M1 系列的设备操作人员和应用开发者。首次使用前，请先阅读[设备使用与维护](./md/02-operation-and-maintenance.md)。上装图纸、模型和 SDK 安装包可在[下载汇总](./md/downloads.md)中查找。

本指南以 [Robot SDK v1.0.1](./md/sdk-version-compatibility.md#sdk-migration) 为例。应用通过 [`SDKClient`](./md/06-01-connection-and-device-info.md#sdkclient) 连接机器人、查询版本。通过 `client.GetDogHandler()` 获取[四足机器人接口 `DogHandler`](./md/06-sdk-api-reference.md#sdk-versions)。要接收首帧状态，先在 `DogHandler` 上注册数据回调，再发起连接。

## 从这里开始

- **首次连接**。在 Linux 开发电脑上运行 `quick_start`，确认握手成功并收到第一帧机器人状态。

  <details>
  <summary>首次使用 M1 SDK</summary>

  1. 在遥控器上查看 RK3588 版本，按[版本对应表](./md/sdk-version-compatibility.md#版本对应表)选择 [Robot SDK](./md/downloads.md#repositories)。
  2. [下载 SDK 并编译只读示例](./md/04-sdk-quickstart.md#sdk-目录)，再[接入机器人网络](./md/04-sdk-quickstart.md#连接机器人)。
  3. 运行 `quick_start`，核对[握手、设备类型、首帧状态和退出码](./md/04-sdk-quickstart.md#first-run)。

  </details>

- **读取数据**。通过 [RTSP 视频流](./md/video-stream-reading.md)查看相机画面，通过 [ROS 2 话题](./md/sensor-data-reading.md)读取传感器数据。C++ 应用可通过 [SDK 数据回调](./md/06-03-data-reporting.md#回调设置)接收机器人状态。
- **开发控制程序**。先按[设备类型查接口](./md/06-sdk-api-reference.md#capabilities)，再核对[控制权](./md/05-sdk-control-flow-and-task-handling.md#控制权处理流程)和[命令执行结果](./md/05-sdk-control-flow-and-task-handling.md#调用结果的三个层次)。

## 文档目录

| 章节 | 主要内容 | 阅读建议 |
| --- | --- | --- |
| [1. M1 产品介绍与规格](./md/01-product-introduction-and-specifications.md) | M1 系列各版本的外观、参数、传感器和软件能力 | 选型或初次了解产品时阅读 |
| [2. M1 设备使用与维护](./md/02-operation-and-maintenance.md) | 使用准备、开关机、遥控器、运动模式、安全保护、换电、充电和维护 | 首次操作设备前阅读 |
| [3. M1 系统组成、硬件接口与结构设计资料](./md/03-system-components-and-hardware-interfaces.md) | 介绍系统组成、网络通信、扩展仓和视频接口，提供[航空插头线序](./md/03-system-components-and-hardware-interfaces.md#aviation-connector-pinouts)、[上装空间示意图、负载设计参考和外观模型](./md/03-system-components-and-hardware-interfaces.md#payload-model-downloads)及 [M1 URDF 模型](https://github.com/zsibot/genisom_model/tree/main/genisom_m1)。 | 接入网络或安装上装设备前阅读 |
| [下载汇总](./md/downloads.md) | SDK 安装包、代码仓库、URDF、尺寸图和外观模型 | 准备开发环境或查找图纸时使用 |
| [M1 系统与 SDK 版本兼容性](./md/sdk-version-compatibility.md) | RK3588、App、SDK、S100 和 Orin NX 的版本对应关系，以及 [v0.2.3 升级到 v1.0.1 的步骤](./md/sdk-version-compatibility.md#sdk-migration) | 核对组件版本或选择 SDK 时阅读 |
| [4. M1 SDK 快速开始](./md/04-sdk-quickstart.md) | 开发环境、SDK 目录、连接、编译、运行和自定义工程 | 第一次运行 SDK 时阅读 |
| [5. M1 SDK 控制流程](./md/05-sdk-control-flow-and-task-handling.md) | 调用结果层级、同步与异步调用、控制权管理、远程和空闲状态切换 | 编写正式控制程序前阅读 |
| [6. M1 SDK 接口参考](./md/06-sdk-api-reference.md) | `SDKClient` 与 `DogHandler` 的职责、机型能力、参数和应答，以及[充电桩配对、回充与离桩任务](./md/06-04-dock-and-tasks.md) | 编码时按功能查询 |
| 数据读取 | [视频流读取](./md/video-stream-reading.md)、[传感器数据读取](./md/sensor-data-reading.md) | 查看摄像头画面、ROS 2 话题或 RTK 字段时阅读 |
| [7. M1 回调、数据类型与状态参考](./md/07-callbacks-data-types-and-status-reference.md) | 回调接口、结构体、枚举、传感器数据和机器人状态 | 处理上报数据和命令应答时查询 |
| [8. M1 示例程序与故障排查](./md/08-examples-and-troubleshooting.md) | 官方示例用途、运行要点、常见问题和退出流程 | 联调、验证和排查问题时阅读 |
| [9. Lowlevel 关节控制](./md/09-lowlevel.md) | 会话准入、关节名称、目标与反馈、独立版迁移 | 需要直接读取并控制关节时阅读 |

## 开发环境与通信

| 项目 | 版本或配置 |
| --- | --- |
| 编程语言 | C++17 |
| 编译环境 | Ubuntu 22.04、支持 C++17 的编译器、CMake 3.8+ |
| 依赖库 | Boost 1.74 |
| 默认传输方式 | UDP |
| 默认 UDP 端口 | `8082` |
| WebSocket 端口 | `8081` |
| Lowlevel 专用通道 | 目标发往机器人 UDP `8083`，开发主机通过 UDP `8084` 接收反馈 |

## 使用前提

- 根据机器人系统版本核对 [SDK 兼容性](./md/sdk-version-compatibility.md)。
- 确认机器人处于安全、空旷、无人员靠近的测试环境。
- 运动控制前先完成连接、握手和控制权确认。
- 命令发送成功不等于动作已经完成，动作状态需要通过状态数据和回调确认。
- 在[回调函数](./md/07-callbacks-data-types-and-status-reference.md#回调线程规则)中复制和校验数据，把耗时任务交给应用工作线程。
- 测试前确认现场人员能操作机身[硬急停](./md/02-operation-and-maintenance.md#硬急停)，即使程序已接入[软件急停](./md/06-02-robot-control.md#softemergencystop)。
