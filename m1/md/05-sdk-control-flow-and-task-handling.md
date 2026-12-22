# M1 SDK 控制流程

<script setup>
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import overviewLight from '../../.vitepress/theme/diagrams/control-ownership-overview-zh-light.png'
import overviewDark from '../../.vitepress/theme/diagrams/control-ownership-overview-zh-dark.png'
import sequenceLight from '../../.vitepress/theme/diagrams/control-ownership-sequence-zh-light.png'
import sequenceDark from '../../.vitepress/theme/diagrams/control-ownership-sequence-zh-dark.png'
import stateflowLight from '../../.vitepress/theme/diagrams/control-ownership-stateflow-zh-light.png'
import stateflowDark from '../../.vitepress/theme/diagrams/control-ownership-stateflow-zh-dark.png'
</script>

[返回文档总览](../index.md) | [M1 SDK 快速开始](./04-sdk-quickstart.md) | [M1 SDK 接口参考](./06-sdk-api-reference.md) | [回调、数据类型与状态参考](./07-callbacks-data-types-and-status-reference.md)

## 应用运行流程

在 Robot SDK v1.0.1 中，`client` 管理连接和设备查询。四足控制与回调注册由同一连接的 [`DogHandler`](./06-sdk-api-reference.md#sdk-versions) 负责。只读程序可在收到[首帧状态](./04-sdk-quickstart.md#first-run)后断开。

1. 创建 [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient)，通过 [`ConnectionConfig`](./06-01-connection-and-device-info.md#connection-config) 设置连接超时和重连策略。
2. 通过 `auto dog = client.GetDogHandler();` 取得四足机器人接口 `DogHandler`。在 `dog` 上[注册数据和应答回调](./06-03-data-reporting.md#回调设置)，在 `client` 上[监听连接事件](./06-01-connection-and-device-info.md#connection-events)。
3. 调用 [`Connect()`](./06-01-connection-and-device-info.md#connect)，等待握手成功。
4. 调用 [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#版本和设备信息)，核对机型和序列号。
5. [确认控制权](#控制权处理流程)。需要申请时，调用 [`dog->TakeControl()`](./06-02-robot-control.md#takecontrol) 并检查申请应答。
6. 按任务选择[机器人控制](./06-02-robot-control.md)、[充电桩与任务](./06-04-dock-and-tasks.md)或[外设与相机](./06-05-peripherals-and-camera.md)接口。
7. 持续处理状态、故障、应答和连接变化。
8. 按[程序退出流程](./08-examples-and-troubleshooting.md#程序退出处理)停止运动、结束任务、释放持有的控制权，再调用 [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect)。

## 如何判断命令是否完成 {#调用结果的三个层次}

以 `dog->StandUp()` 为例，先检查本地调用，再跟踪设备反馈。对没有专用应答的接口，直接查看与该命令对应的状态。

| 层次 | 判断方式 | 表示的结果 |
| --- | --- | --- |
| 提交 | 异步调用的即时返回值 | 检查请求是否进入发送队列 |
| 发送 | 同步返回值或 [`WriteHandler`](./06-sdk-api-reference.md#command-results) | 检查发送是否完成或超时 |
| 应答 | [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#应答回调分类) | 对有专用应答的命令，检查机器人返回的确认信息或错误码 |
| 执行 | [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) 或 [`TaskStateInfo`](./07-callbacks-data-types-and-status-reference.md#任务状态) | 根据上报的姿态或任务状态判断实际进度和结果 |

[`OnStandUp()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认设备收到请求。起立过程中 `motion_status` 可为 `MOTION_STATUS_STAND_UP`。继续移动前，等待新的 [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) 报告 `MOTION_STATUS_WALK`，并复核控制权、故障和急停状态。任务执行结果见[回充与离桩](./06-04-dock-and-tasks.md#task-outcomes)。

## 同步与异步调用

对于带 [`timeout_ms` 和 `WriteHandler`](./06-sdk-api-reference.md#通用参数和返回值) 的命令接口，`timeout_ms` 决定调用方是否等待发送完成。连接和断开接口改用 [`block` 参数](./06-01-connection-and-device-info.md#connect)。

| 模式 | 使用方式 | 结果获取方式 |
| --- | --- | --- |
| 异步 | `timeout_ms == 0` | 先检查返回值，确认提交是否成功。提交成功后，由 `WriteHandler` 报告发送结果 |
| 同步 | `timeout_ms > 0` | 等待发送完成或超时，返回的 `std::error_code` 表示发送结果 |

下列两个片段演示同一请求的两种发送方式。应用已取得 `dog` 并确认控制权和现场条件。请按需选择一种，在应用工作线程执行。

**异步发送**

```cpp
auto submitted = dog->StandUp(0, [](const std::error_code& ec, std::size_t) {
    if (ec) {
        std::cerr << "send failed: " << ec.message() << std::endl;
    }
});
if (submitted) {
    std::cerr << "submission failed: " << submitted.message() << '\n';
}
```

**同步发送**　`2000` 是等待发送结果的毫秒数。设备应答和姿态变化由回调另行报告。

```cpp
auto ec = dog->StandUp(2000);
if (ec) {
    std::cerr << "call failed: " << ec.message() << std::endl;
}
```

在 [SDK 回调](./07-callbacks-data-types-and-status-reference.md#threads)中只更新状态、复制数据或入队。同步等待放在应用线程，避免阻塞后续反馈。

## 控制权机制

同一时间仅有一个客户端持有普通控制权。观察方仍能接收状态和故障，也可使用[软件急停](./06-02-robot-control.md#softemergencystop)。`RobotState::control_source` 表示控制来源的类别。多个 SDK 进程接入时，单凭 `CTRL_SOURCE_SDK` 无法判断具体由哪个进程持权。

<StaticDiagram
  :light="overviewLight" :dark="overviewDark" :width="2304" :height="2320"
  alt="左右对照 SDK 先连接与 App 先连接。App 断开后，SDK 等待可申请通知、发起申请，再核对应答。"
/>

### 控制权规则

| 规则 | 说明 |
| --- | --- |
| 先连接者获得控制权 | 第一个完成握手的客户端自动成为控制方 |
| 后连接者为观察方 | 可以接收状态，但不能执行普通控制 |
| App 可以接管 SDK | SDK 会收到 `OnControlLost()` |
| SDK 不能抢占 App | App 保持连接并控制时，`TakeControl()` 会失败 |
| 控制方断开后可重新申请 | SDK 收到 `OnControlAvailable()` 后再申请 |
| 失去控制权后立即停手 | 停止发送普通控制命令和连续运动命令 |

App 释放控制权后若仍保持连接，SDK 的申请可能被拒绝。观察方等待 App 断开和 `OnControlAvailable()` 通知，再由应用线程按需申请。[控制权规则依据](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_control_ownership_zh.md#L16-L24)

### 控制权切换时序 {#handover}

<StaticDiagram
  :light="sequenceLight" :dark="sequenceDark" :width="2304" :height="2068"
  alt="SDK、机器人和 App 间的十步交接。失权后停止普通控制，收到可申请通知后再申请，应答成功后恢复控制。"
/>

### SDK 侧状态

<StaticDiagram
  :light="stateflowLight" :dark="stateflowDark" :width="2320" :height="1800"
  alt="SDK 侧控制权状态机。握手后根据已有控制方确定身份。观察方申请期间继续监听，申请成功后成为控制方，失败、被接管或释放成功后回到观察方。"
/>

以下三个名称用于记录应用侧控制权，与 [`ConnectionState`](./06-01-connection-and-device-info.md#getconnectionstate) 分开维护。

| 状态 | 含义 |
| --- | --- |
| `NO_CONTROL` | SDK 当前没有控制权 |
| `CONTROL_AVAILABLE` | 机器人允许申请控制权 |
| `HAS_CONTROL` | SDK 已经获得控制权 |

### 控制权处理流程

1. 注册控制权事件和应答回调。
2. 握手完成后确认当前是否已经获得控制权。
3. 没有控制权时等待 `OnControlAvailable()`。
4. 在应用工作线程调用 [`dog->TakeControl()`](./06-02-robot-control.md#takecontrol)。
5. 在 [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#控制权应答结构) 中检查 `ack.error_code`。值为 `0` 表示申请成功，失败原因见 `ack.reason`。
6. 控制期间持续监听 [`OnControlLost()`](./07-callbacks-data-types-and-status-reference.md#控制权事件)。
7. 失去控制权后立即停止发送普通控制命令。
8. 退出前如仍持有控制权，调用 [`dog->ReleaseControl()`](./06-02-robot-control.md#releasecontrol)，核对释放应答后再断开连接。

[`take_control.cpp`](./08-examples-and-troubleshooting.md#take-control-sample) 演示失权和重新申请。需要验证主动释放时，使用[申请与释放示例](./06-02-robot-control.md#handoff)。

### 断连后如何恢复控制 {#control-recovery}

连接离开 `CONNECTED` 时，立即暂停命令循环，清除缓存目标和本地控制权标记。[连接恢复](./06-01-connection-and-device-info.md#recovery)后，依据新的 `RobotState` 核对急停、故障和控制来源，先检查[在途任务](./06-04-dock-and-tasks.md#task-recovery)，再按需申请控制权。若使用 [Lowlevel](./09-lowlevel.md#session)，还要重新取得会话许可、核对元数据并等待首帧反馈。

<a id="充电桩配对"></a>

配对接口和步骤见[充电桩配对](./06-04-dock-and-tasks.md#充电桩配对)。

<a id="充电与离桩任务"></a>
<a id="回充任务状态"></a>
<a id="离桩任务状态"></a>

任务接口和状态判断见[充电与离桩任务](./06-04-dock-and-tasks.md#充电与离桩任务)。

## 远程和空闲状态切换

```cpp
std::error_code SwitchRemoteState(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SwitchIdleState(int timeout_ms = 0, WriteHandler handler = ...);
```

| 函数 | 功能 | 应答回调 |
| --- | --- | --- |
| `SwitchRemoteState()` | 切换到远程控制状态 | `OnSwitchRemote()` |
| `SwitchIdleState()` | 切换到空闲状态 | `OnSwitchIdle()` |

`OnSwitchRemote()` 和 `OnSwitchIdle()` 分别确认机器人收到远程或空闲状态切换请求。通过 [`RobotState::machine_status`](./07-callbacks-data-types-and-status-reference.md#machinestatus) 核对当前状态。

## 异常与退出 {#shutdown}

- 失权、连接中断、急停或关键故障发生时，停止生成普通控制命令，清空待发送目标，记录最后收到的状态和时间。
- 有进行中的回充或离桩任务时，重新获取[任务状态与充电桩信息](./06-04-dock-and-tasks.md#task-recovery)，避免重复启动。低层会话按[会话退出与失效](./09-lowlevel.md#targets)处理。
- 正常退出时，只释放本进程持有的资源。按[程序退出处理](./08-examples-and-troubleshooting.md#程序退出处理)确认释放应答、断开连接并回收线程。
