# L2 充电桩与任务

[SDK 接口参考](./07-sdk-api-reference.md) | [充电桩配对](#充电桩配对) | [回充与离桩任务](#回充与离桩任务)

## 充电桩配对

### 通过 App 配对

1. 安装选配充电桩。
2. 在 GenisDog 主页面点击设置图标，进入「充电桩」。
3. 按 App 提示完成机器人与充电桩的蓝牙配对。

![GenisDog 设置页面中的充电桩入口](../assets/operation/genisdog-connection-settings.png)

L2-W Ultra 使用智航 Pro 自主回充时，配对后还需[配置地图充电点](./05-roamerx-pro-guide.md#配置充电点)。

### 通过 SDK 配对

v1.0.1 使用 `auto dog = client.GetDogHandler();` 取得四足处理器，在 `dog` 上[注册两类回调](./07-03-data-reporting.md#回调注册)。`client.Connect()` 连接机器人，`dog->ConnectDock(config)` 发起机器人与充电桩的蓝牙配对。

使用前确认机器人系统支持 SDK 蓝牙配对，并给充电桩供电。连接前准备好 [`IDogDataCallback`](./08-callbacks-data-types-and-status-reference.md#idogdatacallback) 和 [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback)。

| 接口 | 对应回调 |
| --- | --- |
| `SetDockScanConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...)` | [`OnDockScanConfig()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认扫描开关，[`OnDockScanResult()`](./08-callbacks-data-types-and-status-reference.md#data-events) 上报扫描结果 |
| `ConnectDock(const DockConnectConfig& config, int timeout_ms = 0, WriteHandler handler = ...)` | [`OnDockConnectionAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认受理，[`OnDockConnectionResult()`](./08-callbacks-data-types-and-status-reference.md#data-events) 上报终态 |
| `GetDockInfo(int timeout_ms = 0, WriteHandler handler = ...)` | [`OnDockInfo()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 返回充电桩信息 |
| `DisconnectDock(int timeout_ms = 0, WriteHandler handler = ...)` | [`OnDockConnectionAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认受理，[`OnDockConnectionResult()`](./08-callbacks-data-types-and-status-reference.md#data-events) 上报终态 |

1. 调用 `dog->SetDockScanConfig(true)`，收到 [`OnDockScanConfig(true)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 后，从 [`OnDockScanResult()`](./08-callbacks-data-types-and-status-reference.md#data-events) 的 `devices` 中选择 `connectable` 为 `true` 的充电桩，保存其 `address`。扫描期间可按地址更新列表。
2. 调用 `SetDockScanConfig(false)`，收到关闭扫描的应答后，将地址填入 `DockConnectConfig::address` 并调用 `ConnectDock()`。
3. 在 [`OnDockConnectionAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 中检查 `accepted`。请求受理后，等待 [`OnDockConnectionResult()`](./08-callbacks-data-types-and-status-reference.md#data-events)，通过 `success` 确认最终结果。受理或执行失败时，记录对应回调中的 `error_code`。
4. 调用 `dog->GetDockInfo()`，在 [`OnDockInfo()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 中查看 `dock_connected`、`has_contact` 和 `charging_active`，分别确认蓝牙连接、物理接触和充电状态。
5. 需要断开蓝牙连接时，调用 `DisconnectDock()`，并依次检查受理应答和终态。可再次调用 `GetDockInfo()` 确认 `dock_connected` 已变为 `false`。

一次只发起一个连接或断开操作。异步调用的返回值和 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) 分别用于检查请求提交与发送结果。配对结果以 `OnDockConnectionResult()` 为准。

运行步骤见 [`dock_pairing` 示例](./10-examples-and-troubleshooting.md#充电桩配对示例)，回调分类见[回调参考](./08-callbacks-data-types-and-status-reference.md)。

## 任务与机器状态

**回充和离桩**通过 `DogHandler` 启停，执行进度由 [`OnTaskStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) 报告。结合 [`RobotState::machine_status`](./08-callbacks-data-types-and-status-reference.md#机器状态) 核对机器人当前的业务状态。

```cpp
std::error_code StartRechargeTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StopRechargeTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StartUnDockTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StopUnDockTask(int timeout_ms = 0, WriteHandler handler = ...);
```

**机器状态切换**通过 `SwitchRemoteState()` 和 `SwitchIdleState()` 请求进入 `REMOTE` 或 `IDLE`。等待对应应答后，在新收到的 `machine_status` 中核对目标状态。详见[远程与空闲状态](./09-control-ownership-tasks-and-peripherals.md#远程与空闲状态)。

```cpp
std::error_code SwitchRemoteState(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SwitchIdleState(int timeout_ms = 0, WriteHandler handler = ...);
```

## 回充与离桩任务

| 接口 | 功能 |
| --- | --- |
| `StartRechargeTask()` | 启动自主回充 |
| `StopRechargeTask()` | 停止回充任务 |
| `StartUnDockTask()` | 启动自主离桩 |
| `StopUnDockTask()` | 停止离桩任务 |

### 三层结果

| 层次 | 判断方式 | 含义 |
| --- | --- | --- |
| 发送层 | 同步检查返回值，异步先检查提交结果，再看 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) | 命令是否发出 |
| 应答层 | [`OnStartRechargeTask()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 等 | 机器人是否确认收到命令 |
| 执行层 | [`OnTaskStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) | 先看任务类型，再按[对应的状态变化](#task-outcomes)判断进度和结果 |

### 回充与离桩的完成条件 {#task-outcomes}

先核对 `task_type`，再读取 `task_status`。**正常充电时，回充任务可以持续处于 `RUNNING`，不会自然进入 `SUCCESS`。** 离桩任务正常完成时上报 `SUCCESS`。

<SdkFlow variant="tasks" />

- **主动停止**后，等待对应的停止应答，再核对同一任务类型的 `STOPPED`。
- **执行失败**时，读取 `FAILURE` 对应的 `error_code`。`phase` 是可选的进度说明，可能为空或出现新值。

状态依据见[回充和离桩任务说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_task_zh.md#L231-L346)。

在 `OnTaskStateData()` 中复制本次任务报告，再由应用线程调用下列函数显示进度。

::: details 展开 C++ 示例源码
```cpp
#include <string>
#include "robot_sdk/dog_handler.hpp"

std::string describeDockTask(const robot_sdk::TaskStateInfo& info) {
    using robot_sdk::TaskStatus;
    using robot_sdk::TaskType;

    const bool recharge = info.task_type == TaskType::RECHARGING;
    if (!recharge && info.task_type != TaskType::UNDOCK) return "other task";

    switch (info.task_status) {
        case TaskStatus::STARTING:
            return "starting";
        case TaskStatus::RUNNING:
            return recharge ? "recharge in progress" : "undocking";
        case TaskStatus::SUCCESS:
            return recharge ? "unexpected recharge status" : "undocked";
        case TaskStatus::STOPPED:
            return "stopped";
        case TaskStatus::FAILURE:
            return "failed, error_code=" + std::to_string(info.error_code);
        default:
            return "unknown status";
    }
}
```
:::

### 连接恢复后如何判断任务进度 {#task-recovery}

[会话恢复](./07-01-connection-and-device-info.md#recovery)后，用 `dog->GetDockInfo()` 查询触点和充电状态，再用新收到的 `RobotState` 和 `OnTaskStateData()` 核对原任务进度。结果仍不明确时，先确认机器人当前任务，避免重复启动回充或离桩。参见 [recharge.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp)。

### 回充判断

启动回充前，确认机器人具备相应功能，充电桩供电和配对正常，地图上的充电点已配置。L2-W Ultra 使用智航 Pro 时参见[配置充电点](./05-roamerx-pro-guide.md#配置充电点)。启动后检查以下状态。

- `task_type == TaskType::RECHARGING`。
- [`task_status`](./08-callbacks-data-types-and-status-reference.md#任务状态) 是否进入 `STARTING` 或 `RUNNING`。
- `RobotState::machine_status == MachineStatus::RECHARGE`。
- [`RobotState::charging_pile_connected`](./08-callbacks-data-types-and-status-reference.md#robotstate) 是否在对接后变为 `true`。
- 电池状态是否进入 [`PowerSupplyStatus::CHARGING`](./08-callbacks-data-types-and-status-reference.md#电池状态)。

接口返回成功不能证明机器人已经到桩或开始充电。

### 离桩判断

离桩前，确认机器人当前处于适合离桩的状态，并检查离桩方向与可用空间。启动后检查以下状态。

- `task_type == TaskType::UNDOCK`。
- [`task_status`](./08-callbacks-data-types-and-status-reference.md#任务状态) 是否进入 `STARTING`、`RUNNING`，最终进入 `SUCCESS`。
- `RobotState::machine_status == MachineStatus::UNDOCK`。
- 离桩完成后充电桩连接状态是否解除。

### 任务运行要求

- 充电桩供电、蓝牙配对和地图充电点有效。
- 充电点朝向与实体充电桩一致。
- 相机和激光雷达无遮挡。
- 回充或离桩期间不发送 [`Move()`](./07-02-robot-control.md#move) 等普通运动命令。
- 任务失败后记录 `phase`、`error_code`、机器状态和电池状态。
