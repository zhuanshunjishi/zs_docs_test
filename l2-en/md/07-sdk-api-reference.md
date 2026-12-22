---
pageClass: l2-api
---

# Genisom L2 SDK API Reference

<script setup>
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import sendLight from '../../.vitepress/theme/diagrams/sdk-send-command-en-light.png'
import sendDark from '../../.vitepress/theme/diagrams/sdk-send-command-en-dark.png'
</script>

[Documentation Overview](../index.md) | [SDK Quickstart](./06-sdk-quickstart.md) | [Callbacks, Data Types, and Status](./08-callbacks-data-types-and-status-reference.md) | [Genisom L2 SDK Control Workflow](./09-control-ownership-tasks-and-peripherals.md)

## Core Class

Applications use `robot_sdk::SDKClient` to [create a client](./07-01-connection-and-device-info.md#sdkclient), connect to the robot, and query device information. After issuing a command, check the [send result](#common-parameters-and-return-values). Use [control acknowledgments](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) to confirm receipt and [state reports](./08-callbacks-data-types-and-status-reference.md#robotstate) to verify completion.

### Which object to use by SDK version {#sdk-versions}

Use [v1.0.1 headers and libraries](./downloads.md#sdk) together. `SDKClient` owns the connection. Keep it alive while using the `DogHandler` returned by `client.GetDogHandler()`. See the [migration example](./sdk-version-compatibility.md#callback-migration) for the old callback types.

| SDK version | Connection and device information | Quadruped control and callbacks |
| --- | --- | --- |
| v0.2.2, v0.2.3 | `SDKClient` | Older applications register callbacks and invoke quadruped commands directly on the client. |
| v1.0.0, **v1.0.1** | [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient) | Use [`DogHandler`](./07-03-data-reporting.md#callback-registration) to register `IDogDataCallback` and `IDogControlCallback` and invoke quadruped methods. |

In v1.0.1, call [`SetConnectionStateHandler()`](./07-01-connection-and-device-info.md#connection-events) on the client and access [Lowlevel joint control](./07-02-robot-control.md#lowlevel) through the quadruped handler.

<StaticDiagram
  id="command-flow"
  :light="sendLight" :dark="sendDark" :width="2304" :height="2180"
  alt="StandUp() command flow. On the left, the asynchronous call reports queue submission, then WriteHandler reports the send result. On the right, the synchronous call returns the send result or a timeout. OnStandUp() confirms receipt. Check a new RobotState to confirm posture."
/>

## API Categories

| Section | Topics | Common APIs |
| --- | --- | --- |
| [Connection and Device Information](./07-01-connection-and-device-info.md) | Client construction, connection and disconnection, connection state, version and device information | [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient), [`Connect()`](./07-01-connection-and-device-info.md#connect), [`GetConnectionState()`](./07-01-connection-and-device-info.md#connection-state), [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#version-and-device-information) |
| [Robot Control](./07-02-robot-control.md) | Control ownership, software emergency stop, posture and motion commands | [`TakeControl()`](./07-02-robot-control.md#takecontrol), [`SoftEmergencyStop()`](./07-02-robot-control.md#softemergencystop), [`StandUp()`](./07-02-robot-control.md#posture-control), [`Walk()`](./07-02-robot-control.md#posture-control), [`Move()`](./07-02-robot-control.md#move), [`MoveVelocity()`](./07-02-robot-control.md#movevelocity) |
| [Data Reporting](./07-03-data-reporting.md) | Callback registration, sensor and motion data reporting | [`SetDataCallback()`](./07-03-data-reporting.md#callback-registration), [`SetControlCallback()`](./07-03-data-reporting.md#callback-registration), [`SetImuConfig()`](./07-03-data-reporting.md#data-reporting-configuration) |
| [Charging Dock and Tasks](./07-04-dock-and-tasks.md) | Bluetooth pairing through the app or [SDK](./07-04-dock-and-tasks.md#pairing-with-the-sdk), recharge and undock tasks, and switching between remote and idle states | [`SetDockScanConfig()`](./07-04-dock-and-tasks.md#pairing-with-the-sdk), [`ConnectDock()`](./07-04-dock-and-tasks.md#pairing-with-the-sdk), [`StartRechargeTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks), [`StartUnDockTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks), [`SwitchIdleState()`](./09-control-ownership-tasks-and-peripherals.md#remote-and-idle-states) |
| [Peripherals and Cameras](./07-05-peripherals-and-camera.md) | Fill light, camera bitrate, [camera nodes and topic configuration](./camera-topic-configuration.md), peripheral power, and LED control | [`FrontLight()`](./07-05-peripherals-and-camera.md#lighting-apis), [`UpdateCameraBitrate()`](./07-05-peripherals-and-camera.md#updatecamerabitrate), [`SetPeriphPower()`](./07-05-peripherals-and-camera.md#peripheral-power-control), [`SetLedCommand()`](./07-05-peripherals-and-camera.md#setledcommand) |

## Genisom L2 Series Device Types

Use the `Device` line in [the quick_start output](./06-sdk-quickstart.md#first-run) to find the product before looking up [API support](#api-support-by-model).

| Product | Foot type | `DeviceType` member | `DeviceTypeName()` output |
| --- | --- | --- | --- |
| L2 | Point-foot | `L2F` | `L2F` |
| L2-W | Wheeled | `L2` | `L2` |
| L2-W Ultra | Wheeled | `L2_ULTRA` | `L2-Ultra` |

For example, `Device: L2` corresponds to the **L2-W** column.

<a id="接口能力表"></a>

## API Support by Model

`✓` means the device type passes the SDK capability check for that API. For `—`, the SDK returns [`Errc::UnsupportedDeviceOperation`](#common-parameters-and-return-values) without sending the command.

The matrix follows the [v1.0.1 capability reference](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_api_capability_en.md). The shared `DogHandler` declares `SetLuxConfig()`, but all L2 variants are marked unsupported.

### Connection, Information, and Basic Control

| API | Genisom L2 | Genisom L2-W | Genisom L2-W Ultra |
| --- | :---: | :---: | :---: |
| [`SDKClient()`](./07-01-connection-and-device-info.md#sdkclient) / [`~SDKClient()`](./07-01-connection-and-device-info.md#sdkclient) | ✓ | ✓ | ✓ |
| [`Connect()`](./07-01-connection-and-device-info.md#connect) / [`Disconnect()`](./07-01-connection-and-device-info.md#disconnect) | ✓ | ✓ | ✓ |
| [`IsConnected()`](./07-01-connection-and-device-info.md#connection-state) / [`GetConnectionState()`](./07-01-connection-and-device-info.md#connection-state) | ✓ | ✓ | ✓ |
| [`SetControlCallback()`](./07-03-data-reporting.md#callback-registration) / [`SetDataCallback()`](./07-03-data-reporting.md#callback-registration) | ✓ | ✓ | ✓ |
| [`Version()`](./07-01-connection-and-device-info.md#version-and-device-information) / [`ProtocolVersion()`](./07-01-connection-and-device-info.md#version-and-device-information) / [`SystemVersion()`](./07-01-connection-and-device-info.md#version-and-device-information) | ✓ | ✓ | ✓ |
| [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#version-and-device-information) | ✓ | ✓ | ✓ |
| [`GetDogHandler()`](#sdk-versions) / [`SetConnectionStateHandler()`](./07-01-connection-and-device-info.md#connection-events) | ✓ | ✓ | ✓ |
| [`SoftEmergencyStop()`](./07-02-robot-control.md#softemergencystop) | ✓ | ✓ | ✓ |
| `ObstacleAvoidance()` (Obstacle stop) | — | — | — |
| [`StandUp()`](./07-02-robot-control.md#posture-control) / [`BalanceStandUp()`](./07-02-robot-control.md#posture-control) / [`LieDown()`](./07-02-robot-control.md#posture-control) | ✓ | ✓ | ✓ |
| [`Walk()`](./07-02-robot-control.md#posture-control) | ✓ | ✓ | ✓ |
| [`Stair()`](./07-02-robot-control.md#posture-control) / [`Crawl()`](./07-02-robot-control.md#posture-control) / [`CrawlWalk()`](./07-02-robot-control.md#posture-control) | ✓ | ✓ | ✓ |
| [`Climb()`](./07-02-robot-control.md#posture-control) | — | ✓ | ✓ |
| [`PosControl()`](./07-02-robot-control.md#posture-control) / [`Locked()`](./07-02-robot-control.md#posture-control) / [`SetSpeed()`](./07-02-robot-control.md#setspeed) | ✓ | ✓ | ✓ |
| [`Gait()`](./07-02-robot-control.md#posture-control) | — | ✓ | ✓ |
| [`Slim()`](./07-02-robot-control.md#posture-control) / [`SkWalk()`](./07-02-robot-control.md#posture-control) / [`Sand()`](./07-02-robot-control.md#posture-control) | — | — | — |
| [`ReverseHeadTail()`](./07-02-robot-control.md#posture-control) | — | — | — |

### Motion, Lights, and Data

| API | Genisom L2 | Genisom L2-W | Genisom L2-W Ultra |
| --- | :---: | :---: | :---: |
| [`Move()`](./07-02-robot-control.md#move) / [`MoveVelocity()`](./07-02-robot-control.md#movevelocity) / [`PosMove()`](./07-02-robot-control.md#posmove) | ✓ | ✓ | ✓ |
| [`Turn()`](./07-02-robot-control.md#turn) / [`ControlHead()`](./07-02-robot-control.md#controlhead) / [`HighLowStance()`](./07-02-robot-control.md#highlowstance) | ✓ | ✓ | ✓ |
| [`FrontLight()`](./07-05-peripherals-and-camera.md#lighting-apis) / [`AutoModeLight()`](./07-05-peripherals-and-camera.md#lighting-apis) | ✓ | ✓ | ✓ |
| [`BackLight()`](./07-05-peripherals-and-camera.md#lighting-apis) | — | — | — |
| [`SetImuConfig()`](./07-03-data-reporting.md#data-reporting-configuration) | ✓ | ✓ | ✓ |
| [`SetLuxConfig()`](./07-03-data-reporting.md#data-reporting-configuration) | — | — | — |
| [`SetMcConfig()`](./07-03-data-reporting.md#data-reporting-configuration) / [`SetSpeedReportConfig()`](./07-03-data-reporting.md#data-reporting-configuration) | ✓ | ✓ | ✓ |
| [`SetJointStateConfig()`](./07-03-data-reporting.md#data-reporting-configuration) | ✓ | ✓ | ✓ |
| [`UpdateCameraBitrate()`](./07-05-peripherals-and-camera.md#updatecamerabitrate) | ✓ | ✓ | ✓ |

### Control Ownership, Tasks, and Peripherals

| API | Genisom L2 | Genisom L2-W | Genisom L2-W Ultra |
| --- | :---: | :---: | :---: |
| [`TakeControl()`](./07-02-robot-control.md#takecontrol) / [`ReleaseControl()`](./07-02-robot-control.md#releasecontrol) | ✓ | ✓ | ✓ |
| [`StartRechargeTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks) / [`StopRechargeTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks) | ✓ | ✓ | ✓ |
| [`StartUnDockTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks) / [`StopUnDockTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks) | ✓ | ✓ | ✓ |
| [`SwitchRemoteState()`](./09-control-ownership-tasks-and-peripherals.md#remote-and-idle-states) / [`SwitchIdleState()`](./09-control-ownership-tasks-and-peripherals.md#remote-and-idle-states) | ✓ | ✓ | ✓ |
| [`SetPeriphPower()`](./07-05-peripherals-and-camera.md#peripheral-power-control) / [`GetPeriphPower()`](./07-05-peripherals-and-camera.md#peripheral-power-control) | ✓ | ✓ | ✓ |
| [`SetLedAutoMode()`](./07-05-peripherals-and-camera.md#setledautomode) / [`GetLedAutoMode()`](./07-05-peripherals-and-camera.md#getledautomode) | ✓ | ✓ | ✓ |
| [`SetLedCommand()`](./07-05-peripherals-and-camera.md#setledcommand) | ✓ | ✓ | ✓ |
| [`EnterLowlevel()` / `QueryLowlevelState()` / `ExitLowlevel()`](./07-02-robot-control.md#lowlevel) | ✓ | ✓ | ✓ |
| [`JointControl()`](./07-02-robot-control.md#lowlevel) / [`OnLowlevelStateData()`](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) | ✓ | ✓ | ✓ |

Use [`IsLowlevelActive()`](./07-02-robot-control.md#lowlevel) to check the local session flag and [`GetLowlevelMetadata()`](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) to read the joint and IMU names for that session.

A supported API can still fail depending on the connection, control ownership, emergency stop status, robot state, parameter ranges, and installed peripherals.

## Common Parameters and Return Values

```cpp
using WriteHandler =
    std::function<void(const std::error_code&, std::size_t)>;
```

| Parameter | Description |
| --- | --- |
| `timeout_ms == 0` | Send asynchronously. The return value reports whether the request was submitted. `WriteHandler` reports the send result. |
| `timeout_ms > 0` | Wait up to `timeout_ms` milliseconds for the send to complete. The return value reports the send result or timeout. |
| `handler` | Callback for the asynchronous send result |

For commands returning `std::error_code`, `if (ec)` handles an error and `if (!ec)` handles a call with no reported error. For asynchronous calls, check submission first and then the send result in `WriteHandler`. Check [the relevant acknowledgment](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) and [state report](./08-callbacks-data-types-and-status-reference.md#robotstate) separately.

### Standard error conditions {#standard-errors}

Compare standard conditions against `std::errc`. For logs, capture `ec.category().name()`, `ec.value()` and `ec.message()` together.

| Standard condition | Meaning and checks |
| --- | --- |
| `std::errc::invalid_argument` | Check parameter ranges and combinations. · [Connection settings](./07-01-connection-and-device-info.md#connection-config) |
| `std::errc::not_connected` | No active connection. · [Connection state](./07-01-connection-and-device-info.md#connection-state) |
| `std::errc::timed_out` | The synchronous wait expired. · [Connection checks](./10-examples-and-troubleshooting.md#connect-fails) |
| `std::errc::operation_in_progress` | The same operation is still in progress. · [Connect](./07-01-connection-and-device-info.md#connect) |
| `std::errc::operation_canceled` | The operation was canceled. Inspect the connection events. · [Event log](./07-01-connection-and-device-info.md#connection-events) |
| `std::errc::operation_not_permitted` | JointControl requires an active Lowlevel session. · [Session admission](./07-02-robot-control.md#lowlevel) |

### SDK error codes {#sdk-errors}

The table follows [sdk_error.hpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp#L10-L20). For faults delivered by `OnFaultData()`, see [device fault codes](./08-callbacks-data-types-and-status-reference.md#fault-codes).

| Value | `robot_sdk::Errc` member | Meaning and checks |
| ---: | --- | --- |
| `0` | `Success` | The call succeeded. |
| `10000` | `ShakeHandFailed` | Handshake failed. · [Handshake](./10-examples-and-troubleshooting.md#ping-succeeds-but-the-handshake-fails) |
| `10001` | `ProtocolMismatch` | Protocol versions differ. · [Version queries](./07-01-connection-and-device-info.md#version-and-device-information) |
| `10002` | `ControlledDenial` | Control denied. · [Ownership](./09-control-ownership-tasks-and-peripherals.md#takecontrol) |
| `10003` | `ConnectFailed` | Connection failed. · [Connection checks](./10-examples-and-troubleshooting.md#connect-fails) |
| `10004` | `UnsupportedDeviceOperation` | Operation unsupported on this device. · [Model support](#api-support-by-model) |
| `10005` | `SessionLost` | Session lost. Recovery is disabled or failed. · [Session recovery](./10-examples-and-troubleshooting.md#recovery-errors) |
| `10006` | `TransportLost` | Transport lost. Reconnection is disabled or failed. · [Reconnection](./10-examples-and-troubleshooting.md#recovery-errors) |
| `19999` | `UnknownError` | Unknown error. Log the call, category, value and message. |
