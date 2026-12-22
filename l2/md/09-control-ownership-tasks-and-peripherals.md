# L2 SDK 控制流程

<script setup>
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import overviewLight from '../../.vitepress/theme/diagrams/control-ownership-overview-zh-light.png'
import overviewDark from '../../.vitepress/theme/diagrams/control-ownership-overview-zh-dark.png'
import sequenceLight from '../../.vitepress/theme/diagrams/control-ownership-sequence-zh-light.png'
import sequenceDark from '../../.vitepress/theme/diagrams/control-ownership-sequence-zh-dark.png'
import stateflowLight from '../../.vitepress/theme/diagrams/control-ownership-stateflow-zh-light.png'
import stateflowDark from '../../.vitepress/theme/diagrams/control-ownership-stateflow-zh-dark.png'
</script>

[返回文档总览](../index.md) | [SDK 接口参考](./07-sdk-api-reference.md) | [回调、数据类型与状态](./08-callbacks-data-types-and-status-reference.md) | [示例程序与故障排查](./10-examples-and-troubleshooting.md)

应用先调用 `client.GetDogHandler()` 取得四足处理器，注册 [`IDogDataCallback`](./08-callbacks-data-types-and-status-reference.md#data-events) 接收控制权变化通知，注册 [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 接收申请和释放应答，再调用 `client.Connect()` 建立连接。

## 控制权模型

同一时间只有一个客户端持有普通控制权。第一个完成握手的客户端取得控制权，后连接的客户端进入观察模式。观察方可以接收状态与故障信息，也可以使用软件急停。详见[控制权规则](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_control_ownership_zh.md#L16-L24)。

<StaticDiagram
  :light="overviewLight" :dark="overviewDark" :width="2304" :height="2320"
  alt="左右对照 SDK 先连接与 App 先连接。App 断开后，SDK 等待可申请通知、发起申请，再核对应答。"
/>

### 控制权规则

| 规则 | 应用行为 |
| --- | --- |
| 完成握手 | 首个完成握手的客户端取得控制权，观察方等待可申请通知。用 [`control_source`](./08-callbacks-data-types-and-status-reference.md#控制来源与急停) 核对控制来源类型。 |
| App 接管 | SDK 收到 [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events)，立即停止普通命令 |
| 控制权重新可用 | 收到 [`OnControlAvailable()`](./08-callbacks-data-types-and-status-reference.md#data-events) 后，工作线程可按需发起申请，结果另看申请应答。 |
| 申请成功 | [`OnTakeControlAck()`](#takecontrol) 的 `error_code == 0` |
| 程序退出 | 根据当前模式执行[退出流程](#退出和异常处理)。 |

**App 释放控制权后仍保持连接时**，网关仍可能拒绝 SDK 申请。观察方应等待 App 断开并收到 `OnControlAvailable()`，再按需申请。`CTRL_SOURCE_SDK` 只标识控制来源类别，无法区分多个 SDK 进程。应用应记录本次申请结果，并在失权或断连后清除持权标记。

### 控制权切换时序

<StaticDiagram
  :light="sequenceLight" :dark="sequenceDark" :width="2304" :height="2068"
  alt="SDK、机器人和 App 间的十步交接。失权后停止普通控制，收到可申请通知后再申请，应答成功后恢复控制。"
/>

### 控制权状态流转

<StaticDiagram
  :light="stateflowLight" :dark="stateflowDark" :width="2320" :height="1800"
  alt="SDK 侧控制权状态机。握手后根据已有控制方确定身份。观察方申请期间继续监听，申请成功后成为控制方，失败、被接管或释放成功后回到观察方。"
/>

### TakeControl

```cpp
std::error_code TakeControl(
    int timeout_ms = 0, WriteHandler handler = ...);
```

调用 [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol) 请求普通控制权。异步调用时，函数返回值表示请求是否成功提交，[`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) 报告发送结果。同步调用时，函数返回发送结果或超时错误。应用收到 `OnTakeControlAck()` 后，检查本次应答中的 `ack.error_code`。值为 `0` 表示申请成功，失败时查看 `ack.reason`。

```cpp
void OnTakeControlAck(const TakeControlAck& ack) override {
    if (ack.error_code == 0) {
        // 已获得控制权
    } else {
        // ack.reason 包含失败原因
    }
}
```

### ReleaseControl

```cpp
std::error_code ReleaseControl(
    int timeout_ms = 0, WriteHandler handler = ...);
```

程序退出、切换到 App 或长时间不再发送控制命令时，应用调用 [`dog->ReleaseControl()`](./07-02-robot-control.md#releasecontrol) 主动释放控制权。收到 `OnReleaseControlAck()` 后，检查 `ack.error_code` 是否为 `0`，确认本次释放成功。

### 推荐控制流程

1. 在四足处理器上[注册数据回调和控制回调](./07-03-data-reporting.md#回调注册)。
2. 连接机器人并确认状态为 [`CONNECTED`](./07-01-connection-and-device-info.md#连接状态)。
3. 读取急停、故障和当前控制来源。
4. 本客户端若已通过首个握手取得控制权，先核对当前状态。观察方等到 [`OnControlAvailable()`](./08-callbacks-data-types-and-status-reference.md#data-events) 通知后，由工作线程按需调用 [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol)。
5. 主动申请时，等待 [`OnTakeControlAck()`](#takecontrol)。仅当 `error_code == 0` 才记录申请成功。被拒绝时记录 `reason`，超时则将结果标为未确认。
6. 收到 [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events) 时，停止命令循环、清除持权标记并丢弃缓存目标。
7. 断开连接前，按当前模式执行[退出流程](#退出和异常处理)。

### 断连后如何恢复控制 {#control-recovery}

连接离开 `CONNECTED` 时，立即暂停命令循环，清除缓存目标和本地控制权标记。[连接恢复](./07-01-connection-and-device-info.md#recovery)后，依据新的 `RobotState` 核对急停、故障和控制来源，先检查[在途任务](./07-04-dock-and-tasks.md#task-recovery)，再按需申请控制权。若使用 [Lowlevel](./07-02-robot-control.md#lowlevel)，还要重新取得会话许可、核对元数据并等待首帧反馈。

<a id="回充与离桩任务"></a>

通过 SDK 启动回充或离桩时，参阅[回充与离桩任务](./07-04-dock-and-tasks.md#回充与离桩任务)。

## 远程与空闲状态

| 接口 | 目标状态 | 应答 |
| --- | --- | --- |
| `SwitchRemoteState()` | [`MachineStatus::REMOTE`](./08-callbacks-data-types-and-status-reference.md#机器状态) | [`OnSwitchRemote()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) |
| `SwitchIdleState()` | [`MachineStatus::IDLE`](./08-callbacks-data-types-and-status-reference.md#机器状态) | [`OnSwitchIdle()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) |

应答表示机器人收到切换命令，最终状态以 [`RobotState::machine_status`](./08-callbacks-data-types-and-status-reference.md#机器状态) 为准。

<a id="外设供电控制"></a>
<a id="供电安全"></a>

外设供电接口与安全要求见[外设供电控制](./07-05-peripherals-and-camera.md#外设供电控制)。

<a id="led-控制"></a>
<a id="自动与手动模式"></a>
<a id="setledcommand"></a>

灯效模式与命令见 [LED 控制](./07-05-peripherals-and-camera.md#led-控制)。

## 退出和异常处理

发生以下事件时立即停止普通控制：

- [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events)。
- 软件或硬件急停状态变为 [`EMERGENCY_STATUS_STOP`](./08-callbacks-data-types-and-status-reference.md#控制来源与急停)。
- 收到 [`FatalError`](./08-callbacks-data-types-and-status-reference.md#故障信息) 或 `Error` 级故障。
- 连接状态离开 [`CONNECTED`](./07-01-connection-and-device-info.md#连接状态)。
- 任务状态进入 `FAILURE`。

先停止应用生成新的控制指令，再按当前状态处理。

| 当前状态 | 处理方式 |
| --- | --- |
| 断连或失去控制权 | 撤销待发命令，清除本地目标。需要继续时先[重新核对状态](#control-recovery)。 |
| 连接正常且 Lowlevel 会话仍有效 | 停止发送关节目标，申请[退出会话](./07-02-robot-control.md#lowlevel)并核对会话已结束。 |
| 本应用发起的回充或离桩任务仍在运行 | 在连接和控制权有效时请求停止相应任务，核对 [`STOPPED`](./07-04-dock-and-tasks.md#task-outcomes)。期间暂停普通运动命令。 |
| 正在执行普通速度控制 | 在连接和控制权有效时发送零速度，结合新的状态上报核对停止情况。 |
| 本应用处于观察模式 | 结束监控并断开连接。 |

正常退出时，若本应用接管了 LED，先恢复自动模式。连接有效且仍持有控制权时，再[释放控制权](#releasecontrol)并确认应答。各发送线程停止后断开连接，保留回调对象直至退出流程结束。若等待确认超时，记录最后已知状态，下次接入时重新核实。
