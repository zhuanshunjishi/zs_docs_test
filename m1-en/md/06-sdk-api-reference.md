# Genisom M1 SDK API Reference

[Documentation overview](../index.md) | [SDK control workflow](./05-sdk-control-flow-and-task-handling.md) | [Callbacks and state](./07-callbacks-data-types-and-status-reference.md) | [Examples and troubleshooting](./08-examples-and-troubleshooting.md)

<script setup>
import ModelCapabilities from '../../m1/.vitepress/theme/ModelCapabilities.vue'
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import sendLight from '../../.vitepress/theme/diagrams/sdk-send-command-en-light.png'
import sendDark from '../../.vitepress/theme/diagrams/sdk-send-command-en-dark.png'
</script>

## Call ownership by version {#sdk-versions}

With [Robot SDK v1.0.1](./downloads.md#repositories), `SDKClient` manages connections and device queries. Use `auto dog = client.GetDogHandler();` to obtain the `DogHandler` for that connection. Register callbacks, configure reports, and submit control requests on `dog`. Keep `client` alive while using the handler.

| Purpose | v0.2.3 | v1.0.1 |
| --- | --- | --- |
| [Connect and query](./06-01-connection-and-device-info.md#connect) | `client.Connect(...)` | `client.Connect(...)` |
| [Data callbacks](./06-03-data-reporting.md#callback-settings) | `client.SetDataCallback(cb)` | `dog->SetDataCallback(cb)` |
| [Request control](./06-02-robot-control.md#takecontrol) | `client.TakeControl()` | `dog->TakeControl()` |

See the [callback migration example](./sdk-version-compatibility.md#quick-start-diff). Use `client.SetConnectionStateHandler()` for connection events. Implement `IDogDataCallback` for quadruped data and `IDogControlCallback` for command acknowledgments.

## Overview of Interfaces

Verify [submission, sending, acknowledgment, and execution](./05-sdk-control-flow-and-task-handling.md#three-levels-of-call-results).

<div class="m1-reference-table" data-preview-side>

| API | When to use it | Methods and types |
| --- | --- | --- |
| [Connection and device information](./06-01-connection-and-device-info.md) | Connect, check the handshake, and identify the robot | [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient)<br>[`Connect()`](./06-01-connection-and-device-info.md#connect)<br>[`GetConnectionState()`](./06-01-connection-and-device-info.md#getconnectionstate)<br>[`GetDeviceInfo()`](./06-01-connection-and-device-info.md#version-and-device-information) |
| [Robot control](./06-02-robot-control.md) | Request control, change posture, and send motion input | [`TakeControl()`](./06-02-robot-control.md#takecontrol)<br>[`SoftEmergencyStop()`](./06-02-robot-control.md#softemergencystop)<br>[`StandUp()`](./06-02-robot-control.md#posture-control)<br>[`Move()`](./06-02-robot-control.md#move)<br>[`MoveVelocity()`](./06-02-robot-control.md#movevelocity) |
| [Data reporting](./06-03-data-reporting.md) | Register callbacks and configure sensor reports | [`SetControlCallback()`](./06-03-data-reporting.md#callback-settings)<br>[`SetDataCallback()`](./06-03-data-reporting.md#callback-settings)<br>[`SetImuConfig()`](./06-03-data-reporting.md#data-reporting-configuration) |
| [Dock and tasks](./06-04-dock-and-tasks.md) | Scan for and connect to a dock, then start a task | [`SetDockScanConfig()`](./06-04-dock-and-tasks.md#dock-pairing-apis)<br>[`ConnectDock()`](./06-04-dock-and-tasks.md#dock-pairing-apis)<br>[`StartRechargeTask()`](./06-04-dock-and-tasks.md#task-and-robot-states)<br>[`StartUnDockTask()`](./06-04-dock-and-tasks.md#task-and-robot-states) |
| [Peripherals and cameras](./06-05-peripherals-and-camera.md) | Set lights, camera bitrate, peripheral power, and LEDs | [`FrontLight()`](./06-05-peripherals-and-camera.md#lights-and-sensor-switches)<br>[`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate)<br>[`SetPeriphPower()`](./06-05-peripherals-and-camera.md#setperiphpower)<br>[`SetLedCommand()`](./06-05-peripherals-and-camera.md#setledcommand) |
| [Lowlevel joint control](./09-lowlevel.md) | Check session admission, joint names, and feedback | [`EnterLowlevel()`](./09-lowlevel.md#session)<br>[`GetLowlevelMetadata()`](./09-lowlevel.md#joint-map)<br>[`JointControl()`](./09-lowlevel.md#targets) |

</div>

For remote and idle state transitions, see [`SwitchRemoteState()` and `SwitchIdleState()`](./05-sdk-control-flow-and-task-handling.md#switching-between-remote-and-idle-states).

## M1 device types {#models}

Read `Device` in the [`quick_start` output](./04-sdk-quickstart.md#first-run) or inspect [`GetDeviceInfo().device_type`](./06-01-connection-and-device-info.md#version-and-device-information). For example, choose the `M1-Pro` column when the terminal prints `M1-Pro`. RoamerX Pro describes a product configuration. Select the SDK column using the identity returned by the handshake.

| Wheeled · output → DeviceType | Point-foot · output → DeviceType |
| --- | --- |
| `M1` → `M1` | `M1F` → `M1F` |
| `M1-Pro` → `M1_PRO` | `M1F-Pro` → `M1F_PRO` |
| `M1-Ultra` → `M1_ULTRA` | `M1F-Ultra` → `M1F_ULTRA` |

## Model support {#capabilities}

Filter by device type and method name. Select a name to open its usage notes. A ✓ means the method passes the SDK model check. Firmware, hardware, current state, and control ownership still apply. If a request fails, check the [error category](#errors) and the reported device type.

<ModelCapabilities />

The 63 entries match the [official capability table](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_api_capability_zh.md), including construction, destruction, and the Lowlevel feedback callback. See also [connection events](./06-01-connection-and-device-info.md#connection-events), [dock pairing](./06-04-dock-and-tasks.md#dock-pairing-apis), and [session queries and metadata](./09-lowlevel.md#session).

## Command flow {#send-flow}

Follow `StandUp()` through asynchronous submission and synchronous waiting. Check the acknowledgment and the reported posture in both cases. [Verify a command](./05-sdk-control-flow-and-task-handling.md#three-levels-of-call-results)

<StaticDiagram
  id="command-flow"
  :light="sendLight" :dark="sendDark" :width="2304" :height="2180"
  alt="StandUp() command flow. On the left, the asynchronous call reports queue submission, then WriteHandler reports the send result. On the right, the synchronous call returns the send result or a timeout. OnStandUp() confirms receipt. Check a new RobotState to confirm posture."
/>

## Common Parameters and Return Values {#common-parameters-and-return-values}

Command methods use `timeout_ms` to select synchronous or asynchronous sending. [`Connect()`](./06-01-connection-and-device-info.md#connect) and [`Disconnect()`](./06-01-connection-and-device-info.md#disconnect) use `block` instead. State and version queries return the requested data directly.

| Parameter | Type | Description |
| --- | --- | --- |
| `timeout_ms` | `int` | `0` sends asynchronously. A value greater than `0` sets a synchronous wait in milliseconds. |
| `handler` | `WriteHandler` | Callback that receives the send result in asynchronous mode |

```cpp
using WriteHandler =
    std::function<void(const std::error_code&, std::size_t)>;
```

### Checking command results {#command-results}

- **Asynchronous send.** With `timeout_ms == 0`, the immediate `std::error_code` reports whether the SDK accepted the command for sending. After submission, check the send result in `WriteHandler`.
- **Synchronous send.** With `timeout_ms > 0`, the caller waits up to the specified number of milliseconds. The method returns the send result or a timeout error.
- **Robot feedback.** Check the [acknowledgment callback](./07-callbacks-data-types-and-status-reference.md#acknowledgment-callback-categories) if the method provides one. Follow execution through [robot state](./07-callbacks-data-types-and-status-reference.md#robotstate) or [task status](./07-callbacks-data-types-and-status-reference.md#task-state).

### Common errors {#errors}

| Error | Integer Value | Meaning |
| --- | ---: | --- |
| `robot_sdk::Errc::Success` | 0 | Success |
| `robot_sdk::Errc::ShakeHandFailed` | 10000 | The handshake failed. |
| `robot_sdk::Errc::ProtocolMismatch` | 10001 | The protocol version does not match |
| `robot_sdk::Errc::ControlledDenial` | 10002 | Control denied |
| `robot_sdk::Errc::ConnectFailed` | 10003 | Connection failed |
| `robot_sdk::Errc::UnsupportedDeviceOperation` | 10004 | The current model does not support this operation |
| `robot_sdk::Errc::SessionLost` | 10005 | Logical session lost. [Check recovery](./06-01-connection-and-device-info.md#recovery) |
| `robot_sdk::Errc::TransportLost` | 10006 | Transport failed. [Check reconnection](./08-examples-and-troubleshooting.md#recovery-errors) |
| `robot_sdk::Errc::UnknownError` | 19999 | Unclassified SDK error |
| `std::errc::operation_not_permitted` | — | Joint control requested without an [active Lowlevel session](./09-lowlevel.md#session) |
| `std::errc::invalid_argument` | — | Parameter out of range or invalid parameter combination |
| `std::errc::not_connected` | — | Connection not yet established |
| `std::errc::timed_out` | — | Timed out |
| `std::errc::operation_canceled` | — | Operation cancelled |
| `std::errc::operation_in_progress` | — | The same operation is ongoing. |

### Interpreting and Logging SDK Errors {#judgment-and-record-sdk-error}

Compare the result directly with a `robot_sdk::Errc` enum value. You can also check `Errc::UnsupportedDeviceOperation` using the standard error condition `std::errc::operation_not_supported`.

```cpp
// ec returns std::error_code for the SDK interface.
if (ec) {
    std::cerr << ec.category().name() << " [" << ec.value()
              << "] " << ec.message() << '\n';
    if (ec == robot_sdk::Errc::UnsupportedDeviceOperation) {
        // Disable the feature for the current model.
    }
}
```

SDK-specific errors use the `Robot` category. If recharging or undocking fails, see [task error codes](./07-callbacks-data-types-and-status-reference.md#docking-and-undocking-error-codes). For more detail, see the [official SDK error code reference (Chinese)](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_error_zh.md).
