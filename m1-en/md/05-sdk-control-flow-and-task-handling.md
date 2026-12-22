# Genisom M1 SDK Control Workflow

<script setup>
import StaticDiagram from '../../.vitepress/theme/StaticDiagram.vue'
import overviewLight from '../../.vitepress/theme/diagrams/control-ownership-overview-en-light.png'
import overviewDark from '../../.vitepress/theme/diagrams/control-ownership-overview-en-dark.png'
import sequenceLight from '../../.vitepress/theme/diagrams/control-ownership-sequence-en-light.png'
import sequenceDark from '../../.vitepress/theme/diagrams/control-ownership-sequence-en-dark.png'
import stateflowLight from '../../.vitepress/theme/diagrams/control-ownership-stateflow-en-light.png'
import stateflowDark from '../../.vitepress/theme/diagrams/control-ownership-stateflow-en-dark.png'
</script>

[Documentation overview](../index.md) | [M1 SDK quickstart](./04-sdk-quickstart.md) | [SDK API reference](./06-sdk-api-reference.md) | [Callbacks, data types, and status reference](./07-callbacks-data-types-and-status-reference.md)

## Application Workflow

In Robot SDK v1.0.1, `client` manages connections and device queries. The [`DogHandler`](./06-sdk-api-reference.md#sdk-versions) for that client handles quadruped commands and callback registration. A read-only application can disconnect after [the first state report](./04-sdk-quickstart.md#first-run).

1. Create an [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient). Set timeouts and reconnection options in [`ConnectionConfig`](./06-01-connection-and-device-info.md#connection-config).
2. Obtain the handler with `auto dog = client.GetDogHandler();`. [Register both callbacks](./06-03-data-reporting.md#callback-settings) on `dog` and listen for [connection events](./06-01-connection-and-device-info.md#connection-events) on `client`.
3. Call [`Connect()`](./06-01-connection-and-device-info.md#connect) and wait for the handshake to succeed.
4. Call [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#version-and-device-information) to verify the model and serial number.
5. [Check control ownership](#acquiring-and-releasing-control). If you need to request control, call [`dog->TakeControl()`](./06-02-robot-control.md#takecontrol) and check the acknowledgment.
6. Choose the API for [robot control](./06-02-robot-control.md), [docking and tasks](./06-04-dock-and-tasks.md), or [peripherals and cameras](./06-05-peripherals-and-camera.md).
7. Keep processing state reports, faults, acknowledgments, and connection changes.
8. Follow the [shutdown procedure](./08-examples-and-troubleshooting.md#application-exit-processing). Stop motion, end active tasks, release any control you hold, then call [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect).

## How to verify a command {#three-levels-of-call-results}

For `dog->StandUp()`, check the local result first and follow the robot’s response. For methods without a dedicated acknowledgment, use the relevant state report.

| Level | Where to check | What it indicates |
| --- | --- | --- |
| Submission | Immediate asynchronous return value | Check whether the request entered the send queue |
| Transmission | Synchronous return value or [`WriteHandler`](./06-sdk-api-reference.md#command-results) | Check whether sending succeeded or timed out |
| Acknowledgment | [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#acknowledgment-callback-categories) | For commands with a dedicated acknowledgment, check the robot’s response or error code. |
| Execution | [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) or [`TaskStateInfo`](./07-callbacks-data-types-and-status-reference.md#task-state) | Follow the reported posture or task status to verify progress and the outcome. |

[`OnStandUp()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) acknowledges receipt. While the robot rises, `motion_status` may be `MOTION_STATUS_STAND_UP`. Before moving, wait for a fresh [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate) reporting `MOTION_STATUS_WALK` and recheck ownership, faults, and emergency stops. For task results, see [recharge and undocking](./06-04-dock-and-tasks.md#task-outcomes).

## Synchronous and Asynchronous Calls {#synchronous-and-asynchronous-calls}

For commands with [`timeout_ms` and `WriteHandler`](./06-sdk-api-reference.md#common-parameters-and-return-values), `timeout_ms` determines whether the caller waits for the send to finish. Connection and disconnection use [`block`](./06-01-connection-and-device-info.md#connect).

| Mode | Usage | How to get the result |
| --- | --- | --- |
| Asynchronous | `timeout_ms == 0` | Check the immediate return value for submission errors. Once submitted, `WriteHandler` reports the send result. |
| Synchronous | `timeout_ms > 0` | Wait for the send to finish or time out. The returned `std::error_code` reports the send result. |

These alternatives send the same request. They assume a live `dog` handler and verified ownership and operating conditions. Choose one and call it on an application worker thread.

**Asynchronous send**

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

**Synchronous send.** The 2,000 ms timeout applies to sending. Separate callbacks report receipt and posture changes.

```cpp
auto ec = dog->StandUp(2000);
if (ec) {
    std::cerr << "call failed: " << ec.message() << std::endl;
}
```

Keep [SDK callbacks](./07-callbacks-data-types-and-status-reference.md#threads) short. Copy data, update state, or enqueue work. Perform blocking waits on the application thread.

## Control Ownership Mechanism {#control-ownership-mechanism}

Only one client holds ordinary control at a time. Observers can receive state and fault data and use the [software emergency stop](./06-02-robot-control.md#softemergencystop). `RobotState::control_source` identifies the source category. When multiple SDK processes connect, `CTRL_SOURCE_SDK` alone cannot identify the owner.

<StaticDiagram
  :light="overviewLight" :dark="overviewDark" :width="2304" :height="2320"
  alt="SDK-first and app-first connections side by side. After the app disconnects, the SDK waits for availability, requests control and checks the acknowledgment."
/>

### Control Ownership Rules

| Rule | Description |
| --- | --- |
| First to connect | The first client to complete the handshake obtains control automatically |
| Later connections | Later clients are observers. They receive state data but cannot send regular control commands |
| App takeover | The app can take control from the SDK. The SDK receives `OnControlLost()` |
| App has control | `TakeControl()` fails while the app stays connected and owns control |
| Controller disconnects | The SDK can request control after receiving `OnControlAvailable()` |
| Control lost | Immediately stop sending regular control commands and continuous motion commands |

The gateway can still reject the SDK request if the app stays connected after release. Wait for the app to disconnect and for `OnControlAvailable()` before requesting control from an application thread. [Ownership rules](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_control_ownership_zh.md#L16-L24)

### Control handover sequence {#handover}

<StaticDiagram
  :light="sequenceLight" :dark="sequenceDark" :width="2304" :height="2068"
  alt="Ten steps between the SDK, robot and app. Stop regular commands on OnControlLost. OnControlAvailable allows a request and OnTakeControlAck reports the result."
/>

### SDK Control States

<StaticDiagram
  :light="stateflowLight" :dark="stateflowDark" :width="2320" :height="1800"
  alt="The SDK starts as controller or observer. A request leaves the SDK observing until granted. Denial, app takeover or confirmed release returns it to observer mode."
/>

Track these three application states separately from [`ConnectionState`](./06-01-connection-and-device-info.md#getconnectionstate).

| State | Meaning |
| --- | --- |
| `NO_CONTROL` | The SDK does not have control |
| `CONTROL_AVAILABLE` | The robot allows the SDK to request control |
| `HAS_CONTROL` | The SDK has control |

### Acquiring and Releasing Control

1. Register control ownership events and acknowledgment callbacks.
2. When the handshake completes, check whether the SDK has control.
3. If it does not, wait for `OnControlAvailable()`.
4. Call [`dog->TakeControl()`](./06-02-robot-control.md#takecontrol) on an application worker thread.
5. In [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#structure-of-control-response), `ack.error_code == 0` confirms the request succeeded. On failure, check `ack.reason`.
6. Keep listening for [`OnControlLost()`](./07-callbacks-data-types-and-status-reference.md#control-ownership-events).
7. Stop sending regular control commands immediately if control is lost.
8. If the application still holds control at shutdown, call [`dog->ReleaseControl()`](./06-02-robot-control.md#releasecontrol) and check the acknowledgment before disconnecting.

[`take_control.cpp`](./08-examples-and-troubleshooting.md#take-control-sample) covers loss of control and reacquisition. See the [handover example](./06-02-robot-control.md#handoff) for explicit release.

### Resuming after disconnection {#control-recovery}

Pause the command loop as soon as the state leaves `CONNECTED`. Clear cached targets and the local ownership flag. After [recovery](./06-01-connection-and-device-info.md#recovery), verify a fresh `RobotState`, faults and control source. Check [any active task](./06-04-dock-and-tasks.md#task-recovery) before requesting control again. A [Lowlevel session](./09-lowlevel.md#session) needs a new grant, metadata and initial feedback frame.

<a id="dock-pairing"></a>

See [Dock Pairing](./06-04-dock-and-tasks.md#dock-pairing) for pairing procedure and APIs.

<a id="docking-and-undocking-tasks"></a>
<a id="recharge-task-states"></a>
<a id="undocking-task-states"></a>

See [Docking and Undocking Tasks](./06-04-dock-and-tasks.md#docking-and-undocking-tasks) for task APIs and states.

## Switching Between Remote and Idle States

```cpp
std::error_code SwitchRemoteState(int timeout_ms = 0, WriteHandler handler = ...);
std::error_code SwitchIdleState(int timeout_ms = 0, WriteHandler handler = ...);
```

| Function | Purpose | Acknowledgment callback |
| --- | --- | --- |
| `SwitchRemoteState()` | Switch to remote control state | `OnSwitchRemote()` |
| `SwitchIdleState()` | Switch to idle state | `OnSwitchIdle()` |

`OnSwitchRemote()` and `OnSwitchIdle()` acknowledge the corresponding switch requests. Check [`RobotState::machine_status`](./07-callbacks-data-types-and-status-reference.md#machinestatus) to verify the current state.

## Errors and shutdown {#shutdown}

- On loss of control, connection interruption, an emergency stop, or a critical fault, stop producing regular commands. Discard pending targets and record the last state and its arrival time.
- If a recharge or undocking task was running, [refresh task and dock information](./06-04-dock-and-tasks.md#task-recovery) before considering another request. See [Lowlevel session loss](./09-lowlevel.md#targets) for joint control.
- On normal shutdown, release resources held by this process. Follow the [shutdown procedure](./08-examples-and-troubleshooting.md#application-exit-processing) to confirm release, disconnect, and join the application threads.
