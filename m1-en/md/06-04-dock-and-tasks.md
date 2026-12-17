# Dock and Tasks

[API overview](./06-sdk-api-reference.md) | [Common parameters and return values](./06-sdk-api-reference.md#common-parameters-and-return-values) | [Switching Between Remote and Idle States](./05-sdk-control-flow-and-task-handling.md#switching-between-remote-and-idle-states)

## Dock Pairing {#dock-pairing}

### Pairing Procedure

[Register both callbacks](./06-03-data-reporting.md#callback-settings) on the same `DogHandler`. Confirm that the system supports SDK pairing, then perform the steps on an application thread. See the [pairing APIs](#dock-pairing-apis).

1. Call `dog->SetDockScanConfig(true)`. Wait for `OnDockScanConfig(true)` to confirm scanning has started.
2. Use `OnDockScanResult()` to receive scan reports and update the device list by address. Select a dock whose `connectable` is `true` and save its address.
3. Call `dog->SetDockScanConfig(false)`. When scanning has stopped, set `DockConnectConfig::address` to the selected address and call `dog->ConnectDock()`.
4. Check `accepted` in `OnDockConnectionAck()`. If the request was accepted, wait for `OnDockConnectionResult()` and check `success` and `error_code`.
5. After pairing, call `dog->GetDockInfo()` and check `dock_connected`, `has_contact`, and `charging_active` in `OnDockInfo()`.

To disconnect, call `dog->DisconnectDock()` and wait for both the acknowledgment and the final result.

Process one connection or disconnection request at a time. Check the [return value and `WriteHandler`](./06-sdk-api-reference.md#command-results) for submission and transmission. The `accepted` field in `OnDockConnectionAck()` reports whether the robot accepted the request. Read `success` in `OnDockConnectionResult()` for the final result.

`dock_connected` reports the BLE connection, `has_contact` indicates physical contact, and `charging_active` confirms charging. Read all three separately after pairing.

See [Dock Data](./07-callbacks-data-types-and-status-reference.md#dock-data) for field definitions and the [Dock Pairing Example](./08-examples-and-troubleshooting.md#dock-pairing-example) for a complete example.

### Dock Pairing APIs

The `timeout_ms` and `handler` parameters follow the [common parameter rules](./06-sdk-api-reference.md#common-parameters-and-return-values).

| Function prototype | Protocol type | Acknowledgment and result |
| --- | --- | --- |
| `std::error_code SetDockScanConfig(bool on, int timeout_ms = 0, WriteHandler handler = ...)` | 1008 (`target=302`) | `OnDockScanConfig()` confirms whether scanning started or stopped. `OnDockScanResult()` reports discovered devices (1018). |
| `std::error_code ConnectDock(const DockConnectConfig& config, int timeout_ms = 0, WriteHandler handler = ...)` | 1022 | Select the charging dock with `config.address`. Check `OnDockConnectionAck()` to determine whether the request was accepted and `OnDockConnectionResult()` for the final outcome (1024). |
| `std::error_code GetDockInfo(int timeout_ms = 0, WriteHandler handler = ...)` | 1023 | `OnDockInfo()` returns charging dock information and its connection, contact, and charging states. |
| `std::error_code DisconnectDock(int timeout_ms = 0, WriteHandler handler = ...)` | 1022 | Disconnect the current charging dock. The acknowledgment and result callbacks are the same as for connecting. |

## Docking and Undocking Tasks {#docking-and-undocking-tasks}

### Task APIs {#task-and-robot-states}

```cpp
std::error_code StartRechargeTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StopRechargeTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StartUnDockTask(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code StopUnDockTask(int timeout_ms = 0, WriteHandler handler = ...);
```

| Function | Purpose |
| --- | --- |
| `StartRechargeTask()` | Start autonomous docking for charging |
| `StopRechargeTask()` | Stop the autonomous docking task |
| `StartUnDockTask()` | Start autonomous undocking |
| `StopUnDockTask()` | Stop autonomous undocking |

Check the [send result](./06-sdk-api-reference.md#command-results) first. The robot acknowledges start and stop requests through [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#acknowledgment-callback-categories), for example via `OnStartRechargeTask()`. In `OnTaskStateData()`, read [`TaskStateInfo`](./07-callbacks-data-types-and-status-reference.md#task-state). Identify the task by `task_type`, then check `task_status` for progress.

### Completion criteria by task {#task-outcomes}

Check `task_type` before interpreting `task_status`. **A recharge task can stay in `RUNNING` while charging. It has no automatic transition to `SUCCESS`.** A completed undock task reports `SUCCESS`.

<SdkFlow variant="tasks" />

- **Explicit stop** — wait for the corresponding stop acknowledgment and then `STOPPED` for the same task type.
- **Execution failure** — check `error_code` when the status is `FAILURE`. Treat `phase` as optional progress text. It can be empty or contain new values.

See the [recharge and undock task reference](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_task_zh.md#L231-L346).

Copy the task report from `OnTaskStateData()` and call the function below on the application thread to display progress.

::: details Show the task status helper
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

### Checking a task after reconnection {#task-recovery}

After [session recovery](./06-01-connection-and-device-info.md#recovery), use `dog->GetDockInfo()` to check contact and charging. Compare new `RobotState` and `OnTaskStateData()` reports with the previous task. If its outcome is uncertain, verify the robot's current task before starting another one. See [recharge.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp).

### Recharge Task States

After calling `StartRechargeTask()`, the recharge task may report the following states.

- `STARTING`: Task is starting.
- `RUNNING`: Task is running.
- `FAILURE`: Task failed to start or complete. Check [`TaskStateInfo::error_code`](./07-callbacks-data-types-and-status-reference.md#docking-and-undocking-error-codes).

The recharge task does not transition to `SUCCESS` on its own. To end it, call `StopRechargeTask()` and wait for `TaskType::RECHARGING` to reach `STOPPED`. Use `OnStartRechargeTask()`, `TaskStateInfo`, and `MachineStatus::RECHARGE` together to determine whether the task is running.

### Undocking Task States

After `StartUnDockTask()`, the task may progress through `STARTING -> RUNNING -> SUCCESS`. If it fails, it transitions to `FAILURE`. `TaskType::UNDOCK` with `TaskStatus::SUCCESS` confirms that undocking completed.

To stop undocking in progress, call `StopUnDockTask()` and wait for `TaskType::UNDOCK` to reach `STOPPED`.

See [Task APIs](#task-and-robot-states) and the [task state structure](./07-callbacks-data-types-and-status-reference.md#task-state).

See the SDK guide for [recharge, undocking, and dock calibration requirements and troubleshooting](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_undock_calibration_conditions_zh.md).
