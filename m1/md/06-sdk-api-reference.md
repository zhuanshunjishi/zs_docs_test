# M1 SDK 接口参考

[返回文档总览](../index.md) | [M1 SDK 控制流程](./05-sdk-control-flow-and-task-handling.md) | [回调、数据类型与状态参考](./07-callbacks-data-types-and-status-reference.md) | [示例程序与故障排查](./08-examples-and-troubleshooting.md)

<script setup>
import ModelCapabilities from '../.vitepress/theme/ModelCapabilities.vue'
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import sendLight from '../../.vitepress/theme/diagrams/sdk-send-command-zh-light.png'
import sendDark from '../../.vitepress/theme/diagrams/sdk-send-command-zh-dark.png'
</script>

## 调用对象与版本 {#sdk-versions}

使用 [Robot SDK v1.0.1](./downloads.md#repositories) 时，`SDKClient` 负责连接和设备查询。用 `auto dog = client.GetDogHandler();` 获取与该连接关联的 `DogHandler` 对象。应用通过 `dog` 注册回调、配置上报和提交控制请求。使用 `dog` 期间请保持 `client` 存活。

| 用途 | v0.2.3 | v1.0.1 |
| --- | --- | --- |
| [连接与查询](./06-01-connection-and-device-info.md#connect) | `client.Connect(...)` | `client.Connect(...)` |
| [数据回调](./06-03-data-reporting.md#回调设置) | `client.SetDataCallback(cb)` | `dog->SetDataCallback(cb)` |
| [申请控制权](./06-02-robot-control.md#takecontrol) | `client.TakeControl()` | `dog->TakeControl()` |

参见[回调迁移示例](./sdk-version-compatibility.md#quick-start-diff)。连接事件通过 `client.SetConnectionStateHandler()` 注册，四足数据和命令应答分别由 `IDogDataCallback`、`IDogControlCallback` 接收。

## 接口概览

按[提交、发送、应答和执行状态](./05-sdk-control-flow-and-task-handling.md#调用结果的三个层次)判断调用结果。

<div class="m1-reference-table" data-preview-side>

| 接口章节 | 主要用途 | 常用接口 |
| --- | --- | --- |
| [连接与设备信息](./06-01-connection-and-device-info.md) | 建立连接、检查握手和读取设备信息 | [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient)<br>[`Connect()`](./06-01-connection-and-device-info.md#connect)<br>[`GetConnectionState()`](./06-01-connection-and-device-info.md#getconnectionstate)<br>[`GetDeviceInfo()`](./06-01-connection-and-device-info.md#版本和设备信息) |
| [机器人控制](./06-02-robot-control.md) | 申请控制权、切换姿态和发送运动输入 | [`TakeControl()`](./06-02-robot-control.md#takecontrol)<br>[`SoftEmergencyStop()`](./06-02-robot-control.md#softemergencystop)<br>[`StandUp()`](./06-02-robot-control.md#姿态控制)<br>[`Move()`](./06-02-robot-control.md#move)<br>[`MoveVelocity()`](./06-02-robot-control.md#movevelocity) |
| [数据上报](./06-03-data-reporting.md) | 注册回调，并设置传感器上报频率 | [`SetControlCallback()`](./06-03-data-reporting.md#回调设置)<br>[`SetDataCallback()`](./06-03-data-reporting.md#回调设置)<br>[`SetImuConfig()`](./06-03-data-reporting.md#数据上报配置) |
| [充电桩与任务](./06-04-dock-and-tasks.md) | 扫描和连接充电桩，启动回充或离桩任务 | [`SetDockScanConfig()`](./06-04-dock-and-tasks.md#配对接口)<br>[`ConnectDock()`](./06-04-dock-and-tasks.md#配对接口)<br>[`StartRechargeTask()`](./06-04-dock-and-tasks.md#任务和机器状态)<br>[`StartUnDockTask()`](./06-04-dock-and-tasks.md#任务和机器状态) |
| [外设与相机](./06-05-peripherals-and-camera.md) | 控制补光灯、相机码率、外设电源和状态 LED | [`FrontLight()`](./06-05-peripherals-and-camera.md#灯光与感知开关)<br>[`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate)<br>[`SetPeriphPower()`](./06-05-peripherals-and-camera.md#setperiphpower)<br>[`SetLedCommand()`](./06-05-peripherals-and-camera.md#setledcommand) |
| [Lowlevel 关节控制](./09-lowlevel.md) | 检查低层会话、关节名称和首帧状态 | [`EnterLowlevel()`](./09-lowlevel.md#session)<br>[`GetLowlevelMetadata()`](./09-lowlevel.md#joint-map)<br>[`JointControl()`](./09-lowlevel.md#targets) |

</div>

远程控制和空闲状态之间的切换见 [`SwitchRemoteState()` 与 `SwitchIdleState()`](./05-sdk-control-flow-and-task-handling.md#远程和空闲状态切换)。

## M1 设备类型 {#models}

先在 [`quick_start` 的输出](./04-sdk-quickstart.md#first-run)中找到 `Device`，或读取 [`GetDeviceInfo().device_type`](./06-01-connection-and-device-info.md#版本和设备信息)。例如，终端显示 `M1-Pro` 时选择 `M1-Pro` 列。规格页的「智航 Pro 版」是交付配置，程序按握手上报的设备类型选列。

| 轮足 · 输出 → DeviceType | 点足 · 输出 → DeviceType |
| --- | --- |
| `M1` → `M1` | `M1F` → `M1F` |
| `M1-Pro` → `M1_PRO` | `M1F-Pro` → `M1F_PRO` |
| `M1-Ultra` → `M1_ULTRA` | `M1F-Ultra` → `M1F_ULTRA` |

## 接口能力表 {#capabilities}

按设备类型和函数名筛选，点击函数名可查看用法。`✓` 表示通过 SDK 的机型检查，实际执行还取决于固件、硬件、当前状态和控制权。设备拒绝接口时，按[错误类别](#errors)和实际设备信息排查。

<ModelCapabilities />

表中 63 项沿用[官方机型能力表](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_api_capability_zh.md)的范围，含构造、析构和低层反馈回调。另查[连接事件](./06-01-connection-and-device-info.md#connection-events)、[充电桩配对](./06-04-dock-and-tasks.md#配对接口)和[会话查询与元数据](./09-lowlevel.md#session)。

## 命令下发流程 {#send-flow}

以 `StandUp()` 比较异步提交和同步等待。两条路径都要继续核对设备应答和姿态。[如何判断命令是否完成](./05-sdk-control-flow-and-task-handling.md#调用结果的三个层次)

<StaticDiagram
  id="command-flow"
  :light="sendLight" :dark="sendDark" :width="2304" :height="2180"
  alt="StandUp() 命令下发流程。左侧异步调用先返回入队结果，WriteHandler 再报告发送结果。右侧同步调用返回发送结果或超时。OnStandUp() 确认机器人收到命令，新的 RobotState 用于确认姿态。"
/>

## 通用参数和返回值

命令接口通过 `timeout_ms` 指定是否等待发送完成。[`Connect()`](./06-01-connection-and-device-info.md#connect) 和 [`Disconnect()`](./06-01-connection-and-device-info.md#disconnect) 使用 `block` 参数。状态与版本查询直接返回相应的数据。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `timeout_ms` | `int` | `0` 表示异步发送；大于 `0` 表示同步等待，单位为毫秒 |
| `handler` | `WriteHandler` | 异步模式下接收发送结果的回调 |

```cpp
using WriteHandler =
    std::function<void(const std::error_code&, std::size_t)>;
```

### 如何判断调用结果 {#command-results}

- **异步发送**。`timeout_ms == 0` 时，立即返回的 `std::error_code` 表示命令是否成功提交。提交成功后，在 `WriteHandler` 中检查发送结果。
- **同步发送**。`timeout_ms > 0` 时，调用方最多等待指定的毫秒数，函数返回发送结果或超时错误。
- **设备反馈**。对于提供[命令应答](./07-callbacks-data-types-and-status-reference.md#应答回调分类)的接口，检查相应回调。实际执行进度见[机器人状态](./07-callbacks-data-types-and-status-reference.md#robotstate)或[任务状态](./07-callbacks-data-types-and-status-reference.md#任务状态)。

### 常见错误 {#errors}

| 错误 | 整数值 | 含义 |
| --- | ---: | --- |
| `robot_sdk::Errc::Success` | 0 | 成功 |
| `robot_sdk::Errc::ShakeHandFailed` | 10000 | 握手失败 |
| `robot_sdk::Errc::ProtocolMismatch` | 10001 | 协议版本不匹配 |
| `robot_sdk::Errc::ControlledDenial` | 10002 | 控制被拒绝 |
| `robot_sdk::Errc::ConnectFailed` | 10003 | 连接失败 |
| `robot_sdk::Errc::UnsupportedDeviceOperation` | 10004 | 当前机型不支持该操作 |
| `robot_sdk::Errc::SessionLost` | 10005 | 逻辑会话失效，[检查会话恢复](./06-01-connection-and-device-info.md#recovery) |
| `robot_sdk::Errc::TransportLost` | 10006 | 传输中断，[检查重连结果](./08-examples-and-troubleshooting.md#recovery-errors) |
| `robot_sdk::Errc::UnknownError` | 19999 | 未分类的 SDK 错误 |
| `std::errc::operation_not_permitted` | — | [Lowlevel 会话](./09-lowlevel.md#session)未激活时调用了关节控制 |
| `std::errc::invalid_argument` | — | 参数越界或参数组合无效 |
| `std::errc::not_connected` | — | 尚未建立连接 |
| `std::errc::timed_out` | — | 等待超时 |
| `std::errc::operation_canceled` | — | 操作已取消 |
| `std::errc::operation_in_progress` | — | 相同操作正在进行 |

### 判断与记录 SDK 错误

应用可直接与 `robot_sdk::Errc` 枚举比较。`Errc::UnsupportedDeviceOperation` 也可用标准错误条件 `std::errc::operation_not_supported` 判断。

```cpp
// ec 为 SDK 接口返回的 std::error_code。
if (ec) {
    std::cerr << ec.category().name() << " [" << ec.value()
              << "] " << ec.message() << '\n';
    if (ec == robot_sdk::Errc::UnsupportedDeviceOperation) {
        // 按当前机型禁用相应功能。
    }
}
```

SDK 专用错误的类别名为 `Robot`。回充与离桩失败时，查询[任务业务错误码](./07-callbacks-data-types-and-status-reference.md#回充与离桩业务错误码)。扩展说明见[官方 SDK 错误码文档](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_error_zh.md)。
