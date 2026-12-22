# Genisom M1 Examples and Troubleshooting

[Documentation overview](../index.md) | [SDK quickstart](./04-sdk-quickstart.md) | [SDK control workflow](./05-sdk-control-flow-and-task-handling.md) | [API reference](./06-sdk-api-reference.md)

## Example Program Directory

The [Robot SDK v1.0.1 package](./downloads.md#repositories) includes these 13 quadruped examples. Start with `quick_start`. Other examples may change reporting, lights, ownership, or motion.

| Source file | Purpose |
| --- | --- |
| [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) | Read-only check of the connection, version, and first robot state message |
| [`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp) | Change sensor subscriptions and read reports |
| [`control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp) | Integrated control, status readings, fill lights, obstacle stop, and emergency stop |
| [`async.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/async.cpp) | Connect asynchronously and toggle the front light in a worker thread |
| [`sync.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp) | Send synchronous front and rear light commands |
| [`manual_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp) | Reconnect on a worker thread after a zero-velocity send fails |
| [`auto_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/auto_reconnect.cpp) | Enable transport reconnection, poll state, and send zero-velocity test commands |
| [`take_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/take_control.cpp) | Observe loss of control, availability, and request results. See [handover](#take-control-sample) |
| [`camera_bitrate.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/camera_bitrate.cpp) | Set the bitrate of the front and rear cameras |
| [`recharge.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp) | Start and stop recharge and undocking tasks |
| [`led.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/led.cpp) | Automatic and manual LED modes and lighting effects |
| [`dock_pairing.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dock_pairing.cpp) | Scan for, select, connect to, query, and disconnect from charging docks |
| [`dog_lowlevel_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp) | Actively drive four wheel joints. Check [model and names](#dog-lowlevel) first |

## Running the Examples {#run-an-engagement}

See [Build Official Examples](./04-sdk-quickstart.md#build-official-examples) for compilation and the first run.

Use the `SDK_ROOT` and `ROBOT_IP` from the quickstart. Build the desired target in the same terminal. This command only builds `data`. For a different target, use its filename without `.cpp`.

```bash
cd "$SDK_ROOT/example/build"
cmake --build . --target data
```

Most examples use the same parameter format:

```text
<program> <robot-ip> <port>
```

Follow the prompt in each example. Start with the [read-only check](#example-of-first-connection), then check subscriptions and lighting. Validate ownership and motion under the site test plan. See [shutdown](#application-exit-processing).

## First Connection with quick_start.cpp {#example-of-first-connection}

`quick_start.cpp` calls `client.GetDogHandler()` and [registers a data callback](./06-03-data-reporting.md#callback-settings) and calls [`Connect(..., true)`](./06-01-connection-and-device-info.md#connect) to wait for the handshake. After connecting, it prints [version and device information](./06-01-connection-and-device-info.md#version-and-device-information) and waits up to 5 seconds for the first `OnRobotStateData()` report.

If `[OK] Connected` is followed by `[WARN] Connected, but no robot state was received in 5 seconds`, the handshake succeeded but the first state report did not arrive in time. Check [data callback registration and reporting](#sensor-data-not-received). The example calls [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect) before exiting. Check the [terminal messages and exit code](./04-sdk-quickstart.md#first-run).

## data.cpp: Read State

Use `data.cpp` to verify the connection and data reports. It registers data and control callbacks, connects asynchronously, and prints the SDK and protocol versions.

Check contents:

1. Check the asynchronous [`Connect()`](./06-01-connection-and-device-info.md#connect) result and verify that [`GetConnectionState()`](./06-01-connection-and-device-info.md#getconnectionstate) returns `CONNECTED`.
2. Inspect [robot state](./07-callbacks-data-types-and-status-reference.md#robotstate) in `OnRobotStateData()`. In `OnFaultData()`, inspect the [fault codes, levels, and messages](./07-callbacks-data-types-and-status-reference.md#fault-data). An empty list means this report contains no faults.
3. Use the [reporting settings](./06-03-data-reporting.md#data-reporting-configuration) to enable, receive, and disable each stream for IMU, light, motion, speed, and joint states.
4. Compare each acknowledged setting with the value requested by the application.

The value `200` in `SetImuConfig(200)` is the sample’s request. [Check the IMU reply and measured arrival rate](./06-03-data-reporting.md#imu-reporting). For a single-stream test, see the [speed example](./06-03-data-reporting.md#speed-measurement).

## control.cpp: Integrated Control

`control.cpp` maps keyboard input to `DogHandler` methods. Pressing an action key sends a command to the robot.

- For [posture control](./06-02-robot-control.md#posture-control), lowercase `z` calls `StandUp()` and uppercase `Z` calls `Walk()`.
- [`Move()`](./06-02-robot-control.md#move) takes speed ratios. [`MoveVelocity()`](./06-02-robot-control.md#movevelocity) takes velocities in physical units. See [`SetSpeed()`](./06-02-robot-control.md#setspeed) for speed levels.
- For commands in balance stand, see [`Turn()`](./06-02-robot-control.md#turn), [`ControlHead()`](./06-02-robot-control.md#controlhead), and [`HighLowStance()`](./06-02-robot-control.md#highlowstance). For a target pose, see [`PosMove()`](./06-02-robot-control.md#posmove).
- State and control functions include [software emergency stop](./06-02-robot-control.md#softemergencystop), [control ownership](./05-sdk-control-flow-and-task-handling.md#acquiring-and-releasing-control), [remote and idle states](./05-sdk-control-flow-and-task-handling.md#switching-between-remote-and-idle-states), and [version and device queries](./06-01-connection-and-device-info.md#version-and-device-information).
- Peripheral functions cover [lights and obstacle stopping](./06-05-peripherals-and-camera.md#lights-and-sensor-switches), [peripheral power](./06-05-peripherals-and-camera.md#external-power-supply), and [status LEDs](./06-05-peripherals-and-camera.md#led-effects).

## async.cpp — Asynchronous Calls {#async-cpp-off-step-call}

After asynchronous connection, [async.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/async.cpp#L108-L149) uses a worker thread to toggle the front fill light. Both snippets assume verified ownership and a connected client with `dog` obtained through `client.GetDogHandler()`. Check `submit_ec` first, then the asynchronous send result.

```cpp
const bool on = true;
auto submit_ec = dog->FrontLight(on, 0, [](const std::error_code& ec, std::size_t) {
    if (ec) {
        std::cerr << "send failed: " << ec.message() << '\n';
    }
});
if (submit_ec) {
    std::cerr << submit_ec.message() << '\n';
}
```

Check the acknowledgment in [`OnFrontLight(bool on)`](./06-05-peripherals-and-camera.md#lights-and-sensor-switches) and read `RobotState::front_fill_light` for the reported state. Keep callbacks alive and stop the command loop on disconnection.

See [Synchronous and Asynchronous Calls](./05-sdk-control-flow-and-task-handling.md#synchronous-and-asynchronous-calls) for parameters and call patterns.

Asynchronous applications manage the following.

- When the main thread exits
- The lifetime of callback objects
- Stopping and joining worker threads
- Stopping motion after a disconnect
- Synchronizing shared state across threads

## sync.cpp — Synchronous Calls {#sync-cpp-synchronize-call}

In v1.0.1, [`main()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L208-L210) calls [`DemoLightControl()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L140-L157) to test the front and rear lights. The `3000` below gives sending a three-second deadline. Check the device reply in `OnFrontLight()`.

```cpp
auto ec = dog->FrontLight(true, 3000);
if (ec) {
    std::cerr << ec.message() << '\n';
}
```

## Reconnection Examples {#example}

### manual_reconnect.cpp

The manual reconnection example uses a stand-alone thread to process the reconnection and avoid blocking the main cycle:

1. While connected, the main loop sends zero-velocity `Move()` commands asynchronously.
2. A write callback reporting an error wakes the reconnection thread.
3. The worker waits for [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect) to finish, then calls [`Connect(..., true)`](./06-01-connection-and-device-info.md#connect) to reconnect and wait for the handshake.
4. If the connection fails, disconnect again, wait 2 s, and retry until the connection succeeds or the application exits.

The example skips device information queries and control requests. If your application needs control ownership, handle the ownership events and acknowledgments separately after reconnecting.

### auto_reconnect.cpp

In [`ConnectionConfig`](./06-01-connection-and-device-info.md#connection-config), enable `auto_reconnect` and set the retry interval with `reconnect_interval_ms`.

`auto_reconnect` manages the transport, and `session_recovery` manages the logical session. On recovery, discard stale targets and [verify fresh state, current tasks, and ownership](./05-sdk-control-flow-and-task-handling.md#control-recovery).

<a id="take-control-sample"></a>

## take_control.cpp: Control

`take_control.cpp` handles `OnControlLost()` and `OnControlAvailable()` as [ownership events](./07-callbacks-data-types-and-status-reference.md#control-ownership-events). It checks [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#structure-of-control-response) for the result of a control request.

An availability event wakes the worker that calls `TakeControl()`. For explicit release, see [`control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L523-L525) and the [handover example](./06-02-robot-control.md#handoff).

## camera_bitrate.cpp — Camera Bitrate {#camera-bitrate-cpp-camera-code-rate}

The example calls [`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) for the front and rear cameras. Check the [camera name and applied bitrate](./07-callbacks-data-types-and-status-reference.md#structure-of-command-and-response) in `OnUpdateCameraBitrateAck()`.

## recharge.cpp: Recharge and Undocking

This example starts and stops recharge and undocking tasks and uses task status callbacks to track results. See [Docking and Undocking Tasks](./06-04-dock-and-tasks.md#docking-and-undocking-tasks).

## led.cpp: LED Control

The example switches between [automatic and manual LED modes](./06-05-peripherals-and-camera.md#auto-and-manual-mode), sends lighting effects, and queries the active mode.

## Dock Pairing Example {#dock-pairing-example}

Run the example from `example/build/` and replace the robot address with the address on your local network. The optional third argument specifies the charging dock address.

```bash
./dock_pairing "$ROBOT_IP" 8082
```

Press `1` to start scanning. After the results arrive, press `3` to view them, `4` to select a dock, and `2` to stop scanning. Confirm that scanning has stopped, then press `5` to connect. Wait for the final result before pressing `6` to query the dock’s status. To disconnect, press `7`. Once disconnected, press `q` to exit. See [Dock Pairing](./06-04-dock-and-tasks.md#dock-pairing).

## dog_lowlevel_control.cpp {#dog-lowlevel}

::: warning Wheel-joint motion example
The [official example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L60-L67) actively controls `fl4_foot`, `fr4_foot`, `bl4_foot`, and `br4_foot`. Check [session metadata and joint mapping](./09-lowlevel.md#joint-map). Skip this wheel example on point-foot models and devices missing the named joints.
:::

For a build-only check, run this command in `example/build/`.

```bash
cmake --build . --target dog_lowlevel_control
```

| Checkpoint | Evidence |
| --- | --- |
| Build | The executable was generated. |
| Admission | [`IsLowlevelActive()`](./06-02-robot-control.md#lowlevel) returns `true`. |
| First frame | The [state callback](./07-callbacks-data-types-and-status-reference.md#lowlevel-feedback) delivers valid joint data. The example allows about three seconds for the baseline. |
| Name match | [The example looks up all four names](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L131-L148). If one is missing it exits the session and disconnects. |

## Common Problems

### The compiler cannot find a callback or SDKClient method {#build-migration}

Check the include path and library path together. For v1.0.1, include `robot_sdk/dog_handler.hpp` and move quadruped calls and registrations to `dog`. See the [before-and-after code](./sdk-version-compatibility.md#quick-start-diff). Build in a fresh directory to avoid cached v0.2.3 paths. If the linker rejects `librobot_sdk.so`, run `ls -l` and `file` on the library and its target. Under Linux the link should resolve to `librobot_sdk.so.1.0.1` for the host architecture.

### Session or transport lost {#recovery-errors}

| SDK error | What to inspect |
| --- | --- |
| `SessionLost` (10005) | Check the age of the last valid `RobotState`, the re-handshake response, and whether a fresh state arrived after the response. Inspect `session_recovery.enabled` and the retry budget. |
| `TransportLost` (10006) | Check the network link, IP, port and transport errors. Inspect `auto_reconnect` and the reconnection result. |

Record `reason`, `recovery_attempt`, `detail` and `error` from [connection events](./06-01-connection-and-device-info.md#connection-events). Look up robot faults separately in the [fault code reference](./07-callbacks-data-types-and-status-reference.md#fault-codes).

### Lowlevel is active but feedback is missing {#lowlevel-errors}

Check the current [session status](./06-02-robot-control.md#lowlevel), local UDP port 8084, and the registration of `OnLowlevelStateData()`. Pause the send loop if feedback stops. Check the new joint mapping and first valid frame after re-entry.

### Connect Fails {#connect-returned-failed}

Check in the following order:

1. Run `ip addr` to check the development host’s IP address and network adapter status.
2. Check the robot’s address. The Wi-Fi address is usually `192.168.234.1` and the wired address is usually `192.168.168.168`.
3. Check that the UDP port is `8082`.
4. Check that the robot has finished booting.
5. Verify that the SDK library matches the target architecture.
6. View `std::error_code::message()` and the `ErrorHandler` output when constructed.

Wait for the connection failure result before retrying `Connect()` on the same client. Log the [transition reason](./06-01-connection-and-device-info.md#connection-events) to distinguish a failed initial handshake from loss of an established session.

### Ping Succeeds but the SDK Cannot Connect {#ping-sdk-not-connected}

A successful `ping` confirms IP reachability. Check the SDK connection separately.

1. Check the [`Connect()`](./06-01-connection-and-device-info.md#connect) return value. For asynchronous connections, also inspect the result in `ConnectHandler`.
2. Use [`GetConnectionState()`](./06-01-connection-and-device-info.md#getconnectionstate) to see whether the connection remains in `CONNECTING` or `HANDSHAKING`.
3. Match the transport protocol and destination port to the [network configuration](./03-system-components-and-hardware-interfaces.md#network-and-communication-ports).
4. Check the protocol version reported by [`ProtocolVersion()`](./06-01-connection-and-device-info.md#version-and-device-information) and compare the robot and SDK versions with the [compatibility matrix](./sdk-version-compatibility.md#version-matrix).

### Connected but the Robot Ignores Commands {#connection-successfully-but-control-command-is-not-valid}

Check the [reported control source](./07-callbacks-data-types-and-status-reference.md#robotstate) and the robot’s operating state.

1. Check `control_source` together with this process’s latest ownership acknowledgment or loss event. `CTRL_SOURCE_SDK` identifies a source category.
2. If the application needs to [request control](./06-02-robot-control.md#takecontrol), check that it received `OnControlAvailable()` and called `TakeControl()`.
3. Check `ack.error_code` in [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#structure-of-control-response). A value of `0` confirms success. On failure, inspect `ack.reason`.
4. Check whether an emergency stop, protection state, active task, or other condition is blocking motion.

### Unsupported operation {#unsupported}

For `UnsupportedDeviceOperation`, read the model with [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#version-and-device-information) and check [API support](./06-sdk-api-reference.md#capabilities).

### Sensor Data Not Received

The robot reports `RobotState` and faults automatically. Enable IMU, motion, speed, and joint reports individually in the [reporting configuration](./06-03-data-reporting.md#data-reporting-configuration).

- Verify that the [data callback is registered](./06-03-data-reporting.md#callback-settings) on the same `DogHandler`. Check `OnRobotStateData()` for the first state report.
- For a missing sensor stream, inspect the configuration acknowledgment and the corresponding [`IDogDataCallback` method](./07-callbacks-data-types-and-status-reference.md#idogdatacallback).
- Verify that the callback object is still alive. Check for exceptions and blocking operations using the [callback threading rules](./07-callbacks-data-types-and-status-reference.md#callback-threading-rules).

### `librobot_sdk.so` Not Found at Startup {#librobot-sdk-so-not-found-at-startup}

Use `SDK_ROOT` from [the SDK directory check](./04-sdk-quickstart.md#sdk-root). Verify that the resolved library is `librobot_sdk.so.1.0.1` for the target architecture.

```bash
uname -m
file -L "$SDK_ROOT/lib/$(uname -m)/librobot_sdk.so"
ldd "$SDK_ROOT/example/build/quick_start" | grep librobot_sdk
```

On ARM64 devices, use `lib/aarch64`. You can also set the library search path with CMake’s `BUILD_RPATH`.

### Command Sent but Action Incomplete {#the-action-was-sent-successfully-but-the-action-was-not-completed}

Check the [send result and acknowledgment](./05-sdk-control-flow-and-task-handling.md#three-levels-of-call-results) first. Verify posture changes with [`RobotState::motion_status`](./07-callbacks-data-types-and-status-reference.md#motionstatus). Read [`TaskStateInfo`](./07-callbacks-data-types-and-status-reference.md#task-state) in `OnTaskStateData()` to check task progress and completion.

### Recharge or Undocking Task Fails

Record `task_type`, `task_status`, `phase`, and `error_code` in `OnTaskStateData()`. When the task reports `FAILURE`, look up the code for that task type in [Docking and Undocking Error Codes](./07-callbacks-data-types-and-status-reference.md#docking-and-undocking-error-codes). For on-site troubleshooting, see the [guide to recharging, undocking, and charging dock calibration](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_undock_calibration_conditions_zh.md).

### No Video {#there-s-no-video}

Check the [front and rear RTSP URLs](./video-stream-reading.md#connections-and-stream-urls), camera lenses, protective films, and network bandwidth. After [adjusting the bitrate](./06-05-peripherals-and-camera.md#updatecamerabitrate), check the applied value in `OnUpdateCameraBitrateAck()`.

## Shutting Down the Application {#application-exit-processing}

When the application receives `SIGINT` (for example, from `Ctrl+C`) or `SIGTERM` (a termination request), the signal handler sets an exit flag. Run the following steps on the application thread.

1. **Stop the send loop.** Stop generating motion commands and joint targets. Clear the application's outgoing queue. If the connection is already [`DISCONNECTED`](./06-01-connection-and-device-info.md#getconnectionstate), go to step 6. If the application only monitors state, go to step 5.
2. **End the active operation.** While connected, choose the case that matches the [current mode, connection and control ownership](./05-sdk-control-flow-and-task-handling.md#shutdown).
   - **Velocity control.** If the application still has control, send zero velocity through the same API used for motion. [`Move(0, 0, 0)`](./06-02-robot-control.md#move) sets the normalized lateral, forward and yaw inputs to zero. [`MoveVelocity(0, 0, 0)`](./06-02-robot-control.md#movevelocity) sets the forward velocity, lateral velocity and yaw rate to zero. Check fresh [velocity feedback](./07-callbacks-data-types-and-status-reference.md#idogdatacallback) to verify the stop.
   - **Recharge or undock.** If the application still has control and a task it started is running, call [`StopRechargeTask()`](./06-04-dock-and-tasks.md#docking-and-undocking-tasks) for recharge or [`StopUnDockTask()`](./06-04-dock-and-tasks.md#docking-and-undocking-tasks) for undocking. After the stop acknowledgment, check [`OnTaskStateData()`](./06-04-dock-and-tasks.md#task-outcomes) for the same task type and `task_status == TaskStatus::STOPPED`.
   - **Lowlevel joint control.** For an active session, call [`ExitLowlevel()`](./06-02-robot-control.md#lowlevel). The SDK reuses the `request_id` from session entry. After the `accepted` reply, verify that `IsLowlevelActive()` returns `false`.
3. **Restore automatic LED control.** If the application switched the LEDs from automatic to manual mode and is still connected and in control, call [`SetLedAutoMode(true)`](./06-05-peripherals-and-camera.md#setledautomode). Passing `true` enables automatic mode. Check for `ack.auto_mode == true` in [`OnSetLedAutoMode()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback).
4. **Release control.** If still connected and in control, call [`ReleaseControl()`](./06-02-robot-control.md#releasecontrol). Verify `ack.error_code == 0` in [`OnReleaseControlAck()`](./06-02-robot-control.md#releasecontrol).
5. **Disconnect.** Once all senders have stopped, call [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect) on the application thread. With `block = true`, the call waits for the disconnect result. Check the returned [`std::error_code`](./06-sdk-api-reference.md#common-parameters-and-return-values).
6. **Wait for worker threads.** Signal any remaining application workers to exit and call `join()` on each joinable `std::thread`.
7. **Release objects.** After all workers and callbacks finish, release the callback objects and `DogHandler`, then destroy [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient).

If an acknowledgment or state report times out, record the last known state and the unconfirmed operation. [Verify them again](./05-sdk-control-flow-and-task-handling.md#control-recovery) on the next connection.

## Problem Feedback Template

Copy the template below. Use `Version()` for the SDK version, `ProtocolVersion()` for the protocol version, and `SystemVersion()` for the robot system version. Read the model and serial number with [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#version-and-device-information).

```text
Genisom M1 model and serial number:
Robot system version:
SDK Versions and protocol versions:
Development host OS and architecture:
Connection (Wi-Fi or wired, UDP or WebSocket, target IP and port):
Minimal steps to reproduce or API call sequence:
Expected results:
Actual result and full error log (error category, code, and message):
Relevant callbacks and state (if applicable):
Most recent connection event and retry count:
First state arrival, ownership, and task status:
```
