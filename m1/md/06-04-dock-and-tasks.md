# 充电桩与任务

[接口概览](./06-sdk-api-reference.md) | [通用参数和返回值](./06-sdk-api-reference.md#通用参数和返回值) | [远程和空闲状态切换](./05-sdk-control-flow-and-task-handling.md#远程和空闲状态切换)

## 充电桩配对

### 充电桩配对流程

应用在同一个 `DogHandler` 上[注册数据回调与应答回调](./06-03-data-reporting.md#回调设置)。先确认设备支持 SDK 配对，再由应用工作线程按以下顺序操作。签名见[配对接口](#配对接口)。

1. 调用 `dog->SetDockScanConfig(true)`，等待 `OnDockScanConfig(true)` 确认开始扫描。
2. 通过 `OnDockScanResult()` 接收扫描上报，按地址更新设备列表，选出 `connectable` 为 `true` 的充电桩并保存其地址。
3. 调用 `dog->SetDockScanConfig(false)`，收到关闭扫描确认后，将选中的地址填入 `DockConnectConfig::address` 并调用 `dog->ConnectDock()`。
4. 检查 `OnDockConnectionAck()` 的 `accepted`。请求受理后，等待 `OnDockConnectionResult()` 并检查 `success` 和 `error_code`。
5. 配对成功后调用 `dog->GetDockInfo()`，通过 `OnDockInfo()` 查看 `dock_connected`、`has_contact` 和 `charging_active`。

需要解除连接时，调用 `dog->DisconnectDock()` 并等待受理应答和最终结果。

一次只处理一个连接或断开请求。用[返回值与 `WriteHandler`](./06-sdk-api-reference.md#command-results)检查提交和发送结果。`OnDockConnectionAck()` 的 `accepted` 表示机器人是否受理请求，配对结果以 `OnDockConnectionResult()` 的 `success` 为准。

`dock_connected` 反映蓝牙连接，`has_contact` 表示触点接触，`charging_active` 表示正在充电。配对成功后仍要分别读取这三项。

字段说明见[充电桩数据](./07-callbacks-data-types-and-status-reference.md#充电桩数据)，完整调用示例见[充电桩配对示例](./08-examples-and-troubleshooting.md#充电桩配对示例)。

### 配对接口

`timeout_ms` 和 `handler` 遵循[通用参数规则](./06-sdk-api-reference.md#通用参数和返回值)。

| 函数原型 | 协议类型 | 应答与结果 |
| --- | --- | --- |
| `std::error_code SetDockScanConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...)` | 1008（`target=302`） | `OnDockScanConfig()` 确认开启或停止扫描，`OnDockScanResult()` 上报发现的设备（1018） |
| `std::error_code ConnectDock(const DockConnectConfig& config, int timeout_ms = 0, WriteHandler handler = ...)` | 1022 | 通过 `config.address` 指定充电桩。检查 `OnDockConnectionAck()` 的受理结果和 `OnDockConnectionResult()` 的最终结果（1024） |
| `std::error_code GetDockInfo(int timeout_ms = 0, WriteHandler handler = ...)` | 1023 | `OnDockInfo()` 返回充电桩信息以及连接、接触和充电状态 |
| `std::error_code DisconnectDock(int timeout_ms = 0, WriteHandler handler = ...)` | 1022 | 断开当前充电桩，使用与连接操作相同的应答和结果回调 |

## 充电与离桩任务

### 任务接口 {#任务和机器状态}

```cpp
std::error_code StartRechargeTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StopRechargeTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StartUnDockTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StopUnDockTask(int timeout_ms = 0, WriteHandler handler = ...);
```

| 函数 | 功能 |
| --- | --- |
| `StartRechargeTask()` | 启动自主回充任务 |
| `StopRechargeTask()` | 停止自主回充任务 |
| `StartUnDockTask()` | 启动自主离桩任务 |
| `StopUnDockTask()` | 停止自主离桩任务 |

先检查[发送结果](./06-sdk-api-reference.md#command-results)。机器人通过 [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#应答回调分类) 确认启动或停止请求，例如 `OnStartRechargeTask()`。应用通过 `OnTaskStateData()` 接收 [`TaskStateInfo`](./07-callbacks-data-types-and-status-reference.md#任务状态)，根据 `task_type` 区分回充与离桩，再读取 `task_status` 判断执行进度。

### 回充与离桩的完成条件 {#task-outcomes}

先核对 `task_type`，再读取 `task_status`。**正常充电时，回充任务可以持续处于 `RUNNING`，不会自然进入 `SUCCESS`。** 离桩任务正常完成时上报 `SUCCESS`。

<SdkFlow variant="tasks" />

- **主动停止**后，等待对应的停止应答，再核对同一任务类型的 `STOPPED`。
- **执行失败**时，读取 `FAILURE` 对应的 `error_code`。`phase` 是可选的进度说明，可能为空或出现新值。

状态依据见[回充和离桩任务说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_task_zh.md#L231-L346)。

在 `OnTaskStateData()` 中复制本次任务报告，再由应用线程调用下列函数显示进度。

::: details 展开任务状态判断函数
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

[会话恢复](./06-01-connection-and-device-info.md#recovery)后，用 `dog->GetDockInfo()` 查询触点和充电状态，再用新收到的 `RobotState` 和 `OnTaskStateData()` 核对原任务进度。结果仍不明确时，先确认机器人当前任务，避免重复启动回充或离桩。参见 [recharge.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp)。

### 回充任务状态

调用 `StartRechargeTask()` 后，回充任务可能上报：

- `STARTING`：任务开始；
- `RUNNING`：任务执行中；
- `FAILURE`：任务启动或执行失败，此时读取 [`TaskStateInfo::error_code`](./07-callbacks-data-types-and-status-reference.md#回充与离桩业务错误码)。

回充任务不会自然进入 `SUCCESS`。需要结束回充任务时调用 `StopRechargeTask()`，并等待 `TaskType::RECHARGING` 的状态变为 `STOPPED`。判断任务是否已经进入执行状态时，可结合 `OnStartRechargeTask()`、`TaskStateInfo` 和 `MachineStatus::RECHARGE`。

### 离桩任务状态

调用 `StartUnDockTask()` 后，离桩任务可能按 `STARTING -> RUNNING -> SUCCESS` 流转；执行失败时进入 `FAILURE`。`TaskType::UNDOCK` 和 `TaskStatus::SUCCESS` 表示离桩任务完成。

需要中途停止离桩任务时调用 `StopUnDockTask()`，并等待 `TaskType::UNDOCK` 的状态变为 `STOPPED`。

任务状态结构见 [M1 回调、数据类型与状态参考](./07-callbacks-data-types-and-status-reference.md#任务状态)。

参见[回充、离桩与充电桩标定的使用条件和故障排查](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_undock_calibration_conditions_zh.md)。
