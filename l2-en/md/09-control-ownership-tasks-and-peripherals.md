# Genisom L2 SDK Control Workflow

<script setup>
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import overviewLight from '../../.vitepress/theme/diagrams/control-ownership-overview-en-light.png'
import overviewDark from '../../.vitepress/theme/diagrams/control-ownership-overview-en-dark.png'
import sequenceLight from '../../.vitepress/theme/diagrams/control-ownership-sequence-en-light.png'
import sequenceDark from '../../.vitepress/theme/diagrams/control-ownership-sequence-en-dark.png'
import stateflowLight from '../../.vitepress/theme/diagrams/control-ownership-stateflow-en-light.png'
import stateflowDark from '../../.vitepress/theme/diagrams/control-ownership-stateflow-en-dark.png'
</script>

[Documentation Overview](../index.md) | [SDK API Reference](./07-sdk-api-reference.md) | [Callbacks, Data Types, and Status](./08-callbacks-data-types-and-status-reference.md) | [Examples and Troubleshooting](./10-examples-and-troubleshooting.md)

Call `client.GetDogHandler()` to obtain the quadruped handler. Register [`IDogDataCallback`](./08-callbacks-data-types-and-status-reference.md#data-events) for ownership events and [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) for request and release acknowledgments before connecting with `client.Connect()`.

## Control Ownership Model

One client at a time holds regular control. The first client to complete the handshake acquires it. Later clients enter observer mode and can read state and fault reports. Software emergency stop remains available to observers. See [ownership rules](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_control_ownership_en.md).

<StaticDiagram
  :light="overviewLight" :dark="overviewDark" :width="2304" :height="2320"
  alt="SDK-first and app-first connections side by side. After the app disconnects, the SDK waits for availability, requests control and checks the acknowledgment."
/>

### Control Ownership Rules

| Rule | Application Behavior |
| --- | --- |
| First handshake | The first client acquires control. An observer waits for availability. Use [`control_source`](./08-callbacks-data-types-and-status-reference.md#control-source-and-emergency-stop) to check the source type. |
| The app takes over | The SDK receives [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events). Stop sending regular control commands immediately. |
| Control becomes available | [`OnControlAvailable()`](./08-callbacks-data-types-and-status-reference.md#data-events) lets a worker thread request control if needed. The request still needs acknowledgment. |
| The request succeeds | [`OnTakeControlAck()`](#takecontrol) reports `error_code == 0`. |
| The application exits | Follow the [shutdown path](#shutdown-and-error-handling) for the active mode. |

**If the app stays connected** after releasing control, the gateway may still reject an SDK request. An observer should wait for the app to disconnect and for `OnControlAvailable()` before requesting control. `CTRL_SOURCE_SDK` identifies a category of client. It carries no process ID. Track the result of your own request and clear the ownership flag on loss or disconnection.

### Control Handover Sequence

<StaticDiagram
  :light="sequenceLight" :dark="sequenceDark" :width="2304" :height="2068"
  alt="Ten steps between the SDK, robot and app. Stop regular commands on OnControlLost. OnControlAvailable allows a request and OnTakeControlAck reports the result."
/>

### Control Ownership State Transitions

<StaticDiagram
  :light="stateflowLight" :dark="stateflowDark" :width="2320" :height="1800"
  alt="The SDK starts as controller or observer. A request leaves the SDK observing until granted. Denial, app takeover or confirmed release returns it to observer mode."
/>

### TakeControl

```cpp
std::error_code TakeControl(
    int timeout_ms = 0, WriteHandler handler = ...);
```

Call [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol) to request regular control. For asynchronous calls, the return value reports submission and [`WriteHandler`](./07-sdk-api-reference.md#common-parameters-and-return-values) reports the send result. For synchronous calls, the function returns the send result or a timeout error. Check `ack.error_code` in `OnTakeControlAck()`. A value of `0` confirms that the robot granted control. On failure, check `ack.reason`.

```cpp
void OnTakeControlAck(const TakeControlAck& ack) override {
    if (ack.error_code == 0) {
        // Control acquired
    } else {
        // ack.reason gives the reason for failure
    }
}
```

### ReleaseControl

```cpp
std::error_code ReleaseControl(
    int timeout_ms = 0, WriteHandler handler = ...);
```

Call [`dog->ReleaseControl()`](./07-02-robot-control.md#releasecontrol) before exiting, switching to the app, or leaving the client idle for an extended period. Check for `ack.error_code` equal to `0` in `OnReleaseControlAck()` to confirm that the robot released control.

### Recommended Control Sequence

1. [Register the data and control callbacks](./07-03-data-reporting.md#callback-registration) on the quadruped handler.
2. Connect to the robot and confirm the connection state is [`CONNECTED`](./07-01-connection-and-device-info.md#connection-state).
3. Read the emergency stop state, faults, and current control source.
4. If this client acquired control on the first handshake, check the current state before use. If it is an observer, wait for [`OnControlAvailable()`](./08-callbacks-data-types-and-status-reference.md#data-events) and let a worker thread call [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol) when needed.
5. For an explicit request, wait for [`OnTakeControlAck()`](#takecontrol). Record ownership only on `error_code == 0`. On rejection, log `reason`. A timeout leaves the request unconfirmed.
6. On [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events), stop the command loop, clear the ownership flag and discard cached targets.
7. Before disconnecting, follow the [shutdown procedure](#shutdown-and-error-handling) for the active mode.

### Resuming after disconnection {#control-recovery}

Pause the command loop as soon as the state leaves `CONNECTED`. Clear cached targets and the local ownership flag. After [recovery](./07-01-connection-and-device-info.md#recovery), verify a fresh `RobotState`, faults and control source. Check [any active task](./07-04-dock-and-tasks.md#task-recovery) before requesting control again. A [Lowlevel session](./07-02-robot-control.md#lowlevel) needs a new grant, metadata and initial feedback frame.

<a id="recharge-and-undock-tasks"></a>

To start a recharge or undock task through the SDK, see [Recharge and Undock Tasks](./07-04-dock-and-tasks.md#recharge-and-undock-tasks).

## Remote and Idle States

| API | Target State | Acknowledgment |
| --- | --- | --- |
| `SwitchRemoteState()` | [`MachineStatus::REMOTE`](./08-callbacks-data-types-and-status-reference.md#machine-status) | [`OnSwitchRemote()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) |
| `SwitchIdleState()` | [`MachineStatus::IDLE`](./08-callbacks-data-types-and-status-reference.md#machine-status) | [`OnSwitchIdle()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) |

The acknowledgment confirms receipt of the switch command. Check [`RobotState::machine_status`](./08-callbacks-data-types-and-status-reference.md#machine-status) for the resulting state.

<a id="peripheral-power-control"></a>
<a id="power-safety"></a>

See [Peripheral Power Control](./07-05-peripherals-and-camera.md#peripheral-power-control) for power APIs and safety requirements.

<a id="led-control"></a>
<a id="automatic-and-manual-modes"></a>
<a id="setledcommand"></a>

See [LED Control](./07-05-peripherals-and-camera.md#led-control) for lighting modes and commands.

## Shutdown and Error Handling

Stop regular control immediately if any of the following occurs.

- [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events) fires.
- The software or hardware emergency stop state changes to [`EMERGENCY_STATUS_STOP`](./08-callbacks-data-types-and-status-reference.md#control-source-and-emergency-stop).
- A fault with severity [`FatalError`](./08-callbacks-data-types-and-status-reference.md#fault-information) or `Error` arrives.
- The connection state leaves [`CONNECTED`](./07-01-connection-and-device-info.md#connection-state).
- The task state changes to `FAILURE`.

First stop the application from producing new commands. Use the row that matches the current state.

| Current state | Shutdown procedure |
| --- | --- |
| The connection or ownership was lost | Cancel queued commands and clear local targets. Use [recovery checks](#control-recovery) before resuming. |
| A Lowlevel session is active and connected | Stop joint targets. Request [session exit](./07-02-robot-control.md#lowlevel) and check that the session is inactive. |
| An app-owned recharge or undock task is running | With control and a working connection, stop that task and check [`STOPPED`](./07-04-dock-and-tasks.md#task-outcomes). Keep regular motion commands paused. |
| Regular velocity control is active | While connected and in control, send zero velocity and verify the latest reported state. |
| This application is observing | End monitoring and close the connection. |

During a normal shutdown, restore LED auto mode if this application took over the LEDs. If still connected and in control, [release control](#releasecontrol) and verify the acknowledgment. Disconnect after all senders have stopped. Keep callback objects alive until shutdown completes. If confirmation times out, record the last known state and verify it before the next session.
