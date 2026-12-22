---
pageClass: l2-api
---

# L2 SDK 接口参考

<script setup>
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import sendLight from '../../.vitepress/theme/diagrams/sdk-send-command-zh-light.png'
import sendDark from '../../.vitepress/theme/diagrams/sdk-send-command-zh-dark.png'
</script>

[返回文档总览](../index.md) | [SDK 快速开始](./06-sdk-quickstart.md) | [回调、数据类型与状态](./08-callbacks-data-types-and-status-reference.md) | [L2 SDK 控制流程](./09-control-ownership-tasks-and-peripherals.md)

## 核心类

应用程序通过 `robot_sdk::SDKClient`（[客户端构造](./07-01-connection-and-device-info.md#sdkclient)）建立连接、查询设备信息。发出命令后，先检查[发送结果](#通用参数和返回值)，再通过[控制应答](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback)和[状态上报](./08-callbacks-data-types-and-status-reference.md#robotstate)判断机器人是否收到命令、动作是否完成。

### 按版本选择调用对象 {#sdk-versions}

使用同一版本的 [v1.0.1 头文件与动态库](./downloads.md#sdk)。`SDKClient` 管理连接，`client.GetDogHandler()` 返回四足处理器。使用 `DogHandler` 期间保持客户端存活。旧回调类的替换方式见[迁移示例](./sdk-version-compatibility.md#callback-migration)。

| SDK 版本 | 连接与设备信息 | 四足机器人控制与回调 |
| --- | --- | --- |
| v0.2.2、v0.2.3 | `SDKClient` | 旧工程直接在客户端上注册回调并调用四足控制方法。 |
| v1.0.0、**v1.0.1** | [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient) | 通过 [`DogHandler`](./07-03-data-reporting.md#回调注册) 注册 `IDogDataCallback` 与 `IDogControlCallback`，并调用四足业务接口。 |

v1.0.1 还可在客户端注册[连接状态事件](./07-01-connection-and-device-info.md#connection-events)，在四足处理器上使用 [Lowlevel 关节控制](./07-02-robot-control.md#lowlevel)。

<StaticDiagram
  id="command-flow"
  :light="sendLight" :dark="sendDark" :width="2304" :height="2180"
  alt="StandUp() 命令下发流程。左侧异步调用先返回入队结果，WriteHandler 再报告发送结果。右侧同步调用返回发送结果或超时。OnStandUp() 确认机器人收到命令，新的 RobotState 用于确认姿态。"
/>

## 接口分类

| 接口章节 | 主要内容 | 常用接口 |
| --- | --- | --- |
| [连接与设备信息](./07-01-connection-and-device-info.md) | 客户端构造、连接与断开、连接状态、版本和设备信息 | [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient)、[`Connect()`](./07-01-connection-and-device-info.md#connect)、[`GetConnectionState()`](./07-01-connection-and-device-info.md#连接状态)、[`GetDeviceInfo()`](./07-01-connection-and-device-info.md#版本和设备信息) |
| [机器人控制](./07-02-robot-control.md) | 控制权、软件急停、姿态和运动命令 | [`TakeControl()`](./07-02-robot-control.md#takecontrol)、[`SoftEmergencyStop()`](./07-02-robot-control.md#softemergencystop)、[`StandUp()`](./07-02-robot-control.md#姿态控制)、[`Walk()`](./07-02-robot-control.md#姿态控制)、[`Move()`](./07-02-robot-control.md#move)、[`MoveVelocity()`](./07-02-robot-control.md#movevelocity) |
| [数据上报](./07-03-data-reporting.md) | 回调注册、传感器与运动数据上报配置 | [`SetDataCallback()`](./07-03-data-reporting.md#回调注册)、[`SetControlCallback()`](./07-03-data-reporting.md#回调注册)、[`SetImuConfig()`](./07-03-data-reporting.md#数据上报配置) |
| [充电桩与任务](./07-04-dock-and-tasks.md) | App 和 [SDK 蓝牙配对](./07-04-dock-and-tasks.md#通过-sdk-配对)、回充与离桩任务、远程与空闲状态切换 | [`SetDockScanConfig()`](./07-04-dock-and-tasks.md#通过-sdk-配对)、[`ConnectDock()`](./07-04-dock-and-tasks.md#通过-sdk-配对)、[`StartRechargeTask()`](./07-04-dock-and-tasks.md#回充与离桩任务)、[`StartUnDockTask()`](./07-04-dock-and-tasks.md#回充与离桩任务)、[`SwitchIdleState()`](./09-control-ownership-tasks-and-peripherals.md#远程与空闲状态) |
| [外设与相机](./07-05-peripherals-and-camera.md) | 补光灯、相机码率、[相机节点与 Topic 配置](./camera-topic-configuration.md)、外设供电及 LED 控制 | [`FrontLight()`](./07-05-peripherals-and-camera.md#灯光接口)、[`UpdateCameraBitrate()`](./07-05-peripherals-and-camera.md#updatecamerabitrate)、[`SetPeriphPower()`](./07-05-peripherals-and-camera.md#外设供电控制)、[`SetLedCommand()`](./07-05-peripherals-and-camera.md#setledcommand) |

## L2 系列设备类型

在 [`quick_start` 输出](./06-sdk-quickstart.md#第一次运行)中找到 `Device`，用下表对应到产品型号，再查[接口能力表](#接口能力表)。

| 产品名称 | 足端形态 | `DeviceType` 枚举 | `DeviceTypeName()` 输出 |
| --- | --- | --- | --- |
| L2 | 点足 | `L2F` | `L2F` |
| L2-W | 轮足 | `L2` | `L2` |
| L2-W Ultra | 轮足 | `L2_ULTRA` | `L2-Ultra` |

例如，终端显示 `Device: L2` 时，应查 **L2-W** 列。

## 接口能力表

`✓` 表示 SDK 不会因设备类型拒绝接口。`—` 表示 SDK 返回 [`Errc::UnsupportedDeviceOperation`](#通用参数和返回值)，并且不发送命令。

能力范围依据 [v1.0.1 官方能力表](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_api_capability_zh.md)。`DogHandler` 为多机型共用的类，其中的 `SetLuxConfig()` 在 L2 各型号下均标为不支持。

### 连接、信息与基础控制

| API | L2 | L2-W | L2-W Ultra |
| --- | :---: | :---: | :---: |
| [`SDKClient()`](./07-01-connection-and-device-info.md#sdkclient) / [`~SDKClient()`](./07-01-connection-and-device-info.md#sdkclient) | ✓ | ✓ | ✓ |
| [`Connect()`](./07-01-connection-and-device-info.md#connect) / [`Disconnect()`](./07-01-connection-and-device-info.md#disconnect) | ✓ | ✓ | ✓ |
| [`IsConnected()`](./07-01-connection-and-device-info.md#连接状态) / [`GetConnectionState()`](./07-01-connection-and-device-info.md#连接状态) | ✓ | ✓ | ✓ |
| [`SetControlCallback()`](./07-03-data-reporting.md#回调注册) / [`SetDataCallback()`](./07-03-data-reporting.md#回调注册) | ✓ | ✓ | ✓ |
| [`Version()`](./07-01-connection-and-device-info.md#版本和设备信息) / [`ProtocolVersion()`](./07-01-connection-and-device-info.md#版本和设备信息) / [`SystemVersion()`](./07-01-connection-and-device-info.md#版本和设备信息) | ✓ | ✓ | ✓ |
| [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#版本和设备信息) | ✓ | ✓ | ✓ |
| [`GetDogHandler()`](#sdk-versions) / [`SetConnectionStateHandler()`](./07-01-connection-and-device-info.md#connection-events) | ✓ | ✓ | ✓ |
| [`SoftEmergencyStop()`](./07-02-robot-control.md#softemergencystop) | ✓ | ✓ | ✓ |
| `ObstacleAvoidance()` (停障开关) | — | — | — |
| [`StandUp()`](./07-02-robot-control.md#姿态控制) / [`BalanceStandUp()`](./07-02-robot-control.md#姿态控制) / [`LieDown()`](./07-02-robot-control.md#姿态控制) | ✓ | ✓ | ✓ |
| [`Walk()`](./07-02-robot-control.md#姿态控制) | ✓ | ✓ | ✓ |
| [`Stair()`](./07-02-robot-control.md#姿态控制) / [`Crawl()`](./07-02-robot-control.md#姿态控制) / [`CrawlWalk()`](./07-02-robot-control.md#姿态控制) | ✓ | ✓ | ✓ |
| [`Climb()`](./07-02-robot-control.md#姿态控制) | — | ✓ | ✓ |
| [`PosControl()`](./07-02-robot-control.md#姿态控制) / [`Locked()`](./07-02-robot-control.md#姿态控制) / [`SetSpeed()`](./07-02-robot-control.md#setspeed) | ✓ | ✓ | ✓ |
| [`Gait()`](./07-02-robot-control.md#姿态控制) | — | ✓ | ✓ |
| [`Slim()`](./07-02-robot-control.md#姿态控制) / [`SkWalk()`](./07-02-robot-control.md#姿态控制) / [`Sand()`](./07-02-robot-control.md#姿态控制) | — | — | — |
| [`ReverseHeadTail()`](./07-02-robot-control.md#姿态控制) | — | — | — |

### 运动、灯光和数据

| API | L2 | L2-W | L2-W Ultra |
| --- | :---: | :---: | :---: |
| [`Move()`](./07-02-robot-control.md#move) / [`MoveVelocity()`](./07-02-robot-control.md#movevelocity) / [`PosMove()`](./07-02-robot-control.md#posmove) | ✓ | ✓ | ✓ |
| [`Turn()`](./07-02-robot-control.md#turn) / [`ControlHead()`](./07-02-robot-control.md#controlhead) / [`HighLowStance()`](./07-02-robot-control.md#highlowstance) | ✓ | ✓ | ✓ |
| [`FrontLight()`](./07-05-peripherals-and-camera.md#灯光接口) / [`AutoModeLight()`](./07-05-peripherals-and-camera.md#灯光接口) | ✓ | ✓ | ✓ |
| [`BackLight()`](./07-05-peripherals-and-camera.md#灯光接口) | — | — | — |
| [`SetImuConfig()`](./07-03-data-reporting.md#数据上报配置) | ✓ | ✓ | ✓ |
| [`SetLuxConfig()`](./07-03-data-reporting.md#数据上报配置) | — | — | — |
| [`SetMcConfig()`](./07-03-data-reporting.md#数据上报配置) / [`SetSpeedReportConfig()`](./07-03-data-reporting.md#数据上报配置) | ✓ | ✓ | ✓ |
| [`SetJointStateConfig()`](./07-03-data-reporting.md#数据上报配置) | ✓ | ✓ | ✓ |
| [`UpdateCameraBitrate()`](./07-05-peripherals-and-camera.md#updatecamerabitrate) | ✓ | ✓ | ✓ |

### 控制权、任务和外设

| API | L2 | L2-W | L2-W Ultra |
| --- | :---: | :---: | :---: |
| [`TakeControl()`](./07-02-robot-control.md#takecontrol) / [`ReleaseControl()`](./07-02-robot-control.md#releasecontrol) | ✓ | ✓ | ✓ |
| [`StartRechargeTask()`](./07-04-dock-and-tasks.md#回充与离桩任务) / [`StopRechargeTask()`](./07-04-dock-and-tasks.md#回充与离桩任务) | ✓ | ✓ | ✓ |
| [`StartUnDockTask()`](./07-04-dock-and-tasks.md#回充与离桩任务) / [`StopUnDockTask()`](./07-04-dock-and-tasks.md#回充与离桩任务) | ✓ | ✓ | ✓ |
| [`SwitchRemoteState()`](./09-control-ownership-tasks-and-peripherals.md#远程与空闲状态) / [`SwitchIdleState()`](./09-control-ownership-tasks-and-peripherals.md#远程与空闲状态) | ✓ | ✓ | ✓ |
| [`SetPeriphPower()`](./07-05-peripherals-and-camera.md#外设供电控制) / [`GetPeriphPower()`](./07-05-peripherals-and-camera.md#外设供电控制) | ✓ | ✓ | ✓ |
| [`SetLedAutoMode()`](./07-05-peripherals-and-camera.md#setledautomode) / [`GetLedAutoMode()`](./07-05-peripherals-and-camera.md#getledautomode) | ✓ | ✓ | ✓ |
| [`SetLedCommand()`](./07-05-peripherals-and-camera.md#setledcommand) | ✓ | ✓ | ✓ |
| [`EnterLowlevel()` / `QueryLowlevelState()` / `ExitLowlevel()`](./07-02-robot-control.md#lowlevel) | ✓ | ✓ | ✓ |
| [`JointControl()`](./07-02-robot-control.md#lowlevel) / [`OnLowlevelStateData()`](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) | ✓ | ✓ | ✓ |

通过 [`IsLowlevelActive()`](./07-02-robot-control.md#lowlevel) 查询本地会话状态，通过 [`GetLowlevelMetadata()`](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) 读取本次会话的关节与 IMU 名称。

能力允许不代表每次调用都会成功。连接、控制权、急停、机器人状态、参数范围和外设安装情况仍会影响执行结果。

## 通用参数和返回值

```cpp
using WriteHandler =
    std::function<void(const std::error_code&, std::size_t)>;
```

| 参数 | 说明 |
| --- | --- |
| `timeout_ms == 0` | 异步发送。函数返回值表示请求是否成功提交，`WriteHandler` 随后报告发送结果 |
| `timeout_ms > 0` | 同步等待发送完成，最长等待 `timeout_ms` 毫秒。函数返回值报告发送结果或超时 |
| `handler` | 异步发送结果回调 |

对于返回 `std::error_code` 的命令，`ec` 为真表示这次调用报告错误，`!ec` 为真表示这次调用未报告错误。异步调用先检查提交结果，再检查 `WriteHandler` 中的发送结果。设备是否应答、动作是否完成，要分别看[对应回调](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback)和[状态上报](./08-callbacks-data-types-and-status-reference.md#robotstate)。

### 标准库错误 {#standard-errors}

比较标准错误时使用 `std::errc`。记录日志时可同时输出 `ec.category().name()`、`ec.value()` 和 `ec.message()`。

| 标准错误 | 含义与排查入口 |
| --- | --- |
| `std::errc::invalid_argument` | 参数无效，检查取值与参数组合 · [连接参数](./07-01-connection-and-device-info.md#connection-config) |
| `std::errc::not_connected` | 当前未连接 · [连接状态](./07-01-connection-and-device-info.md#连接状态) |
| `std::errc::timed_out` | 同步调用等待超时 · [连接排查](./10-examples-and-troubleshooting.md#connect-返回失败) |
| `std::errc::operation_in_progress` | 同一操作仍在执行 · [连接调用](./07-01-connection-and-device-info.md#connect) |
| `std::errc::operation_canceled` | 操作已取消，结合连接事件检查取消原因 · [事件记录](./07-01-connection-and-device-info.md#connection-events) |
| `std::errc::operation_not_permitted` | 调用 JointControl 时，当前 Lowlevel 会话未激活 · [会话准入](./07-02-robot-control.md#lowlevel) |

### SDK 错误码 {#sdk-errors}

下表来自 [sdk_error.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp#L10-L20)。机器人通过 `OnFaultData()` 上报的故障另查[设备故障码](./08-callbacks-data-types-and-status-reference.md#fault-codes)。

| 数值 | `robot_sdk::Errc` 枚举项 | 含义与排查入口 |
| ---: | --- | --- |
| `0` | `Success` | 本次调用成功 |
| `10000` | `ShakeHandFailed` | 握手失败 · [握手排查](./10-examples-and-troubleshooting.md#ping-正常但握手失败) |
| `10001` | `ProtocolMismatch` | 通信协议版本不匹配 · [读取版本](./07-01-connection-and-device-info.md#版本和设备信息) |
| `10002` | `ControlledDenial` | 控制被拒绝 · [控制权申请](./09-control-ownership-tasks-and-peripherals.md#takecontrol) |
| `10003` | `ConnectFailed` | 连接失败 · [连接排查](./10-examples-and-troubleshooting.md#connect-返回失败) |
| `10004` | `UnsupportedDeviceOperation` | 当前机型不支持此操作 · [机型能力表](#接口能力表) |
| `10005` | `SessionLost` | 逻辑会话失效，恢复已关闭或最终失败 · [会话恢复](./10-examples-and-troubleshooting.md#recovery-errors) |
| `10006` | `TransportLost` | 传输中断，重连已关闭或最终失败 · [传输重连](./10-examples-and-troubleshooting.md#recovery-errors) |
| `19999` | `UnknownError` | 未知错误，记录调用位置、错误类别、码值与消息 |
