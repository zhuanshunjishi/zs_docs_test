# Genisom L2 Examples and Troubleshooting

[Documentation Overview](../index.md) | [SDK Quickstart](./06-sdk-quickstart.md) | [SDK API Reference](./07-sdk-api-reference.md) | [Genisom L2 SDK Control Workflow](./09-control-ownership-tasks-and-peripherals.md)

## Example Programs

[Download SDK v1.0.1](./downloads.md#sdk). The table lists the 13 quadruped examples in [`example/`](https://github.com/zsibot/genisom_robot_sdk/tree/v1.0.1/example). If you are upgrading from v0.2.3, follow the [migration guide](./sdk-version-compatibility.md#migration) before building. `quick_start` and `dock_pairing` are available from v0.2.3. `dog_lowlevel_control` requires v1.0.1.

| File | Purpose |
| --- | --- |
| [`quick_start.cpp`](#quick-start-cpp) | Connect, print the device type, serial number, and versions, then wait for the first robot state |
| [`data.cpp`](#data-cpp) | Enable and disable sensor reports and inspect robot state and fault callbacks |
| [`control.cpp`](#control-cpp) | Posture, motion, lights, and data configuration |
| [`async.cpp`](#async-cpp) | Connect asynchronously, toggle the front fill light and check sending and acknowledgment. |
| [`sync.cpp`](#sync-cpp) | Connect synchronously and test lights, including a rear light request. |
| [`manual_reconnect.cpp`](#manual-reconnect-cpp) | Request application-managed reconnection when a zero-velocity send callback reports an error. |
| [`auto_reconnect.cpp`](#auto-reconnect-cpp) | Enable transport reconnection, poll state and send zero-velocity commands. |
| [`take_control.cpp`](#take-control-cpp) | Observe loss, availability and reacquisition. For explicit release see the [handoff example](./07-02-robot-control.md#handoff). |
| [`camera_bitrate.cpp`](#camera-bitrate-cpp) | Camera bitrate settings |
| [`recharge.cpp`](#recharge-cpp) | Recharge and undock tasks |
| [`led.cpp`](#led-cpp) | Automatic and manual LED modes and effects |
| [`dock_pairing.cpp`](#charging-dock-pairing-example) | Scan for, select, connect to, query, and disconnect from a Bluetooth charging dock |
| [`dog_lowlevel_control.cpp`](#dog-lowlevel) | Wheel-joint demo. Requires four specific joint names and sends motion targets when run. |

## Building the Examples

Run these commands from the SDK root on your development host. Stay in `example/build/` to run the examples.

```bash
cd example
mkdir -p build
cd build
cmake ..
cmake --build . -j6
```

The typical command format is shown below. Replace `<program-name>` with the program name and `<robot-ip>` with the robot's IP address.

```bash
./<program-name> <robot-ip> 8082
```

## Recommended Test Sequence

1. Use `quick_start` to verify the device and the first state report, then `data` to inspect ongoing reports.
2. Use `sync` to inspect synchronous lighting commands and timeouts.
3. Use `async` to observe asynchronous sends and acknowledgments while the front fill light cycles.
4. Use `take_control` for loss and reacquisition. See the [handoff example](./07-02-robot-control.md#handoff) for explicit release.
5. `control` to test supported posture and motion APIs one at a time at low speed.
6. `camera_bitrate` to verify the camera configuration acknowledgment.
7. `led` to verify automatic and manual lighting effects.
8. `recharge` once the charging dock, map, and operating area are ready.

## Running the Examples

### quick_start.cpp {#quick-start-cpp}

Run `quick_start` in `example/build/` for v1.0.1. See [First Run](./06-sdk-quickstart.md#first-run) for the command and expected output. The program calls [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#version-and-device-information) for the device type and serial number and [`SystemVersion()`](./07-01-connection-and-device-info.md#version-and-device-information) for the robot system version.

### data.cpp

Run the commands in `example/build/`. [The source](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L185-L219) changes several subscriptions. It calls `SetImuConfig(200)`. See [IMU verification](./07-03-data-reporting.md#imu-reporting) for interpreting the reply and measuring the arrival rate. The L2 capability table lists `SetLuxConfig()` as unsupported. Use [speed reports](./07-03-data-reporting.md#speed-measurement) to check both callback types.

```bash
read -r -p 'Robot IP address: ' ROBOT_IP
./data "$ROBOT_IP" 8082
```

| Terminal output | API and meaning |
| --- | --- |
| `[INFO] SDK Version`, `[INFO] Protocol Version` | [`Version()`](./07-01-connection-and-device-info.md#version-and-device-information) and [`ProtocolVersion()`](./07-01-connection-and-device-info.md#version-and-device-information) identify the local library and communication protocol. |
| `[INIT] ✓ Connected successfully` | The asynchronous [`Connect()`](./07-01-connection-and-device-info.md#connect) callback reported success. The example then checks that [`GetConnectionState()`](./07-01-connection-and-device-info.md#connection-state) returns [`CONNECTED`](./07-01-connection-and-device-info.md#connection-state). |
| `[STATE] Robot State Data` | [`OnRobotStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) received a report. Compare the battery level and current state with the robot. |
| `[FAULT] Detected` | [`OnFaultData()`](./08-callbacks-data-types-and-status-reference.md#data-events) received a nonempty fault list. Check the severity, code, and message for each entry. |

Lines starting with `[CMD]` describe configuration requests. Check [configuration acknowledgments](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) and [data callbacks](./07-03-data-reporting.md#data-reporting-configuration) to verify that the requested reports arrive.

### control.cpp

The `control.cpp` example covers a range of general-purpose SDK APIs. When running the example, test only the APIs the [support matrix](./07-sdk-api-reference.md#api-support-by-model) lists for your model.

The operations below are unsupported on the applicable models. If your SDK provides a method for one of these operations, calling it on an unsupported model returns [`Errc::UnsupportedDeviceOperation`](./07-sdk-api-reference.md#common-parameters-and-return-values).

- [`Slim()`](./07-02-robot-control.md#posture-control), [`SkWalk()`](./07-02-robot-control.md#posture-control), [`Sand()`](./07-02-robot-control.md#posture-control), and [`ReverseHeadTail()`](./07-02-robot-control.md#posture-control).
- [`BackLight()`](./07-05-peripherals-and-camera.md#lighting-apis).
- [`Climb()`](./07-02-robot-control.md#posture-control) and [`Gait()`](./07-02-robot-control.md#posture-control) on point-foot models.

On the first run, disable continuous motion and jumping operations. Test only the software emergency stop, stand-up, lie-down, front fill light, and low-speed motion.

### async.cpp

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

Check the acknowledgment in [`OnFrontLight(bool on)`](./07-05-peripherals-and-camera.md#lighting-apis) and read `RobotState::front_fill_light` for the reported state. Keep callbacks alive and stop the command loop on disconnection.

### sync.cpp

The [entry point in sync.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L208-L210) calls [`DemoLightControl()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L139-L157). It switches the front fill light on and off, then attempts to control the rear fill light. L2 returns [`UnsupportedDeviceOperation`](#the-api-returns-unsupporteddeviceoperation) for `BackLight()`. The call to `DemoPoseControl()` is commented out. Here `3000` allows up to three seconds for sending.

```cpp
auto ec = dog->FrontLight(true, 3000);
if (ec) {
    std::cerr << ec.message() << '\n';
}
```

Run synchronous calls on the application thread. See [Quickstart](./06-sdk-quickstart.md#synchronous-and-asynchronous-calls) for both forms of `StandUp()`.

### Reconnection Examples

#### manual_reconnect.cpp

While connected, [manual_reconnect.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp#L197-L216) sends an asynchronous zero-velocity test command. A send callback error wakes a [worker thread](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp#L97-L133) that disconnects and retries the connection. In your application, check device identity, emergency stops, faults and ownership again after recovery.

#### auto_reconnect.cpp

[auto_reconnect.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/auto_reconnect.cpp#L117-L136) polls `GetConnectionState()` and repeatedly calls `dog->Move(0.0, 0.0, 0.0)`. Both reconnect examples send control requests. For a read-only check, use [`quick_start`](#quick-start-cpp). To log reasons and attempts, see the [connection event example](./07-01-connection-and-device-info.md#connection-events).

```cpp
ConnectionConfig config;
config.connect_timeout_ms = 5000;
config.auto_reconnect = true;
config.reconnect_interval_ms = 1000;
SDKClient client([](const std::error_code&) {}, config);
```

`auto_reconnect` controls transport recovery. Logical session recovery has its [own configuration](./07-01-connection-and-device-info.md#recovery). Clear the previous velocity target and [recheck ownership and task status](./09-control-ownership-tasks-and-peripherals.md#control-recovery) when the connection returns.

### take_control.cpp

Handle the following callbacks.

- [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events) — Stop sending regular control commands immediately.
- [`OnControlAvailable()`](./08-callbacks-data-types-and-status-reference.md#data-events) — Notify a worker thread that it can request control.
- [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol) — Treat the request as successful only if `error_code == 0`.

For **explicit release and acknowledgment**, see [`ReleaseControl()` in control.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L523-L525), [its `OnReleaseControlAck()` implementation](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L242-L256) or the [handoff example](./07-02-robot-control.md#handoff).

### camera_bitrate.cpp

[`CameraBitrateCmd`](./07-05-peripherals-and-camera.md#updatecamerabitrate) uses `camera_front` or `camera_back`. The bitrate range is 50000 to 100000000 bit/s. [`OnUpdateCameraBitrateAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) reports the value the device actually applies.

### recharge.cpp

Before running the example, confirm that the charging dock, Bluetooth pairing, the map's charging point, and the docking orientation are configured. Check the task at three stages.

1. Check the return value or send callback.
2. Check the command acknowledgment, such as [`OnStartRechargeTask()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback).
3. Check [`OnTaskStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events), the machine state, and the charging dock connection state.

Do not send regular motion commands while the robot is recharging or undocking.

### led.cpp

To test a manual effect, call [`SetLedAutoMode(false)`](./07-05-peripherals-and-camera.md#setledautomode) and wait for [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) to confirm manual mode before sending [`SetLedCommand()`](./07-05-peripherals-and-camera.md#setledcommand). After testing, switch back to automatic mode and use the same callback to confirm that the robot manages the status LEDs again. See [LED Control](./07-05-peripherals-and-camera.md#led-control) for the APIs and call sequence.

### Charging Dock Pairing Example

Confirm that the robot system supports [Bluetooth pairing through the SDK](./07-04-dock-and-tasks.md#pairing-with-the-sdk). Build and run `dock_pairing` from the SDK root directory. Replace the example IP and port with the robot's UDP address and port.

```bash
cd example
mkdir -p build
cd build
cmake ..
cmake --build . --target dock_pairing
./dock_pairing 192.168.234.1 8082
```

| Key | Action |
| --- | --- |
| `1` | Start scanning |
| `3` | Show the latest scan results |
| `4` | Select a charging dock by number |
| `2` | Stop scanning |
| `5` | Connect to the selected charging dock |
| `6` | Query the charging dock state |
| `7` | Disconnect from the charging dock |

To pair and query the dock, press `1 → 3 → 4 → 2 → 5 → 6` in order. After pressing `5`, wait for a successful final result before pressing `6`. If you know the dock's Bluetooth MAC address, pass it as the third argument to select the dock directly. Press `h` for help or `q` to quit. See the [official example source](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dock_pairing.cpp).

### dog_lowlevel_control.cpp {#dog-lowlevel}

::: warning Wheel-joint motion example
[The example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L60-L67) uses four wheel-joint names, `fl4_foot`, `fr4_foot`, `bl4_foot` and `br4_foot`. It actively sends motion targets. Verify names against the current configuration and feedback. These wheel-joint targets do not apply directly to the point-foot L2.
:::

For a build-only check, run this command in `example/build/`.

```bash
cmake --build . --target dog_lowlevel_control
```

| Checkpoint | Evidence |
| --- | --- |
| Build | The executable was generated. |
| Admission | [`IsLowlevelActive()`](./07-02-robot-control.md#lowlevel) returns `true`. |
| First frame | The [state callback](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) delivers valid joint data. The example allows about three seconds for the baseline. |
| Name match | [The example looks up all four names](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L131-L148). If one is missing it exits the session and disconnects. |

## Common Issues

| Symptom | Start here |
| --- | --- |
| Handshake incomplete | [Connection settings and handshake](#ping-succeeds-but-the-handshake-fails) |
| Connected with no initial state | [Default state callback](#first-state) |
| State arrives but a sensor stream is missing | [Subscription, reply and samples](#no-sensor-data-arrives) |
| Active Lowlevel session without feedback | [Session and local UDP 8084](#lowlevel-errors) |
| State arrives but control has no effect | [Ownership and operating mode](#the-connection-succeeds-but-control-has-no-effect) |

### The compiler cannot find a callback or SDKClient method {#build-migration}

Check the include path and library path together. For v1.0.1, include `robot_sdk/dog_handler.hpp` and move quadruped calls and registrations to `dog`. See the [before-and-after code](./sdk-version-compatibility.md#callback-migration). Build in a fresh directory to avoid cached v0.2.3 paths. If the linker rejects `librobot_sdk.so`, run `ls -l` and `file` on the library and its target. Under Linux the link should resolve to `librobot_sdk.so.1.0.1` for the host architecture.

### Session or transport lost {#recovery-errors}

| SDK error | What to inspect |
| --- | --- |
| `SessionLost` (10005) | Check the age of the last valid `RobotState`, the re-handshake response, and whether a fresh state arrived after the response. Inspect `session_recovery.enabled` and the retry budget. |
| `TransportLost` (10006) | Check the network link, IP, port and transport errors. Inspect `auto_reconnect` and the reconnection result. |

Record `reason`, `recovery_attempt`, `detail` and `error` from [connection events](./07-01-connection-and-device-info.md#connection-events). Look up robot faults separately in the [fault code reference](./08-callbacks-data-types-and-status-reference.md#fault-codes).

### Lowlevel is active but feedback is missing {#lowlevel-errors}

Check the current [session status](./07-02-robot-control.md#lowlevel), local UDP port 8084, and the registration of `OnLowlevelStateData()`. Pause the send loop if feedback stops. Check the new joint mapping and first valid frame after re-entry.

### Connect Fails

Check the following in order.

1. Confirm the robot has finished powering on.
2. Confirm the development host and robot are on the same network.
3. Check whether `ping <robot-ip>` succeeds.
4. Verify that the UDP port is `8082`.
5. Verify that the SDK and robot system can complete the handshake and return version information.
6. Review [`ErrorHandler`](./07-01-connection-and-device-info.md#sdkclient) output and the returned [`std::error_code`](./07-sdk-api-reference.md#common-parameters-and-return-values).
7. Check whether the firewall is blocking UDP traffic.

### Ping Succeeds but the Handshake Fails

A successful `ping` confirms IP reachability. Check the following.

- Verify that the robot IP is the control service address.
- For `HANDSHAKING`, inspect the [connection event reason](./07-01-connection-and-device-info.md#connection-events) to distinguish the initial handshake from session recovery.
- Check whether [`ProtocolVersion()`](./07-01-connection-and-device-info.md#version-and-device-information) matches the robot protocol.
- Verify that a UDP client is not using the WebSocket port.
- Check whether the robot is updating, shutting down, or running a self-test.

### The Connection Succeeds but Control Has No Effect

- Check [`RobotState::control_source`](./08-callbacks-data-types-and-status-reference.md#control-source-and-emergency-stop).
- As an observer, wait for `OnControlAvailable()` and request control from a worker thread if needed. Check [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol) for `error_code == 0`. If the app is still connected, see the [ownership rules](./09-control-ownership-tasks-and-peripherals.md#control-ownership-rules).
- Check the software and physical emergency stops.
- Check whether [`machine_status`](./08-callbacks-data-types-and-status-reference.md#machine-status) indicates navigation, recharging, updating, or a safety state.
- Verify that the current device type supports the API.

### The API Returns UnsupportedDeviceOperation

The SDK checks whether the device supports the operation. Stop retrying the call and hide the feature based on [`GetDeviceInfo().device_type`](./07-01-connection-and-device-info.md#version-and-device-information). Do not change enum values, force a type cast, or bypass the SDK to send the command.

### Connected but no initial robot state {#first-state}

`RobotState` is reported by default. Before `Connect()`, [register a data callback](./07-03-data-reporting.md#callback-registration) on the same client’s `DogHandler`. Implement `OnRobotStateData()` and keep the callback alive. Check for blocking work and review [connection events](./07-01-connection-and-device-info.md#connection-events). [`quick_start`](#quick-start-cpp) waits up to five seconds. If it times out, capture the warning, device type and versions.

### No Sensor Data Arrives

- Register [`IDogDataCallback`](./08-callbacks-data-types-and-status-reference.md#idogdatacallback) before calling [`Connect()`](./07-01-connection-and-device-info.md#connect).
- Keep the callback's `shared_ptr` alive.
- Call the corresponding [`Set...Config()`](./07-03-data-reporting.md#data-reporting-configuration) method to enable reporting.
- Check submission and sending, the `IDogControlCallback` acknowledgment, and [actual arrivals](./07-03-data-reporting.md#speed-measurement) in `IDogDataCallback`.
- Avoid blocking or throwing exceptions from a callback.
- Check that the connection is still [`CONNECTED`](./07-01-connection-and-device-info.md#connection-state).

The robot reports [`RobotState`](./08-callbacks-data-types-and-status-reference.md#robotstate) and fault data automatically. Configure reporting to receive high-frequency IMU, motion, velocity, and joint state data.

### The Program Cannot Find librobot_sdk.so

In `example/build/`, check the host architecture and inspect the executable that fails to start. This example uses `quick_start`.

```bash
uname -m
find ../../lib -name 'librobot_sdk.so*'
ldd ./quick_start
```

Set the search path for the correct architecture.

```bash
export LD_LIBRARY_PATH="$PWD/../../lib/$(uname -m)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
```

On ARM64, use `lib/aarch64`. An `Exec format error` or failure to load usually indicates an architecture mismatch in the program or shared library.

### The Motion Command Sends Successfully but the State Does Not Change

A successful send only indicates that the command passed the SDK checks and entered the communication flow. Check the following.

- Whether the corresponding [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) acknowledgment arrived.
- Whether [`motion_status`](./08-callbacks-data-types-and-status-reference.md#motion-status) reached the target state.
- Whether the client has control ownership.
- Whether an emergency stop, a fault, or a task state blocks the action.
- Whether the parameters are within the valid range.

### The Recharge Task Does Not Run

- Check the charging dock's power and [Bluetooth pairing](./07-04-dock-and-tasks.md#charging-dock-pairing).
- Check the charging point and orientation on the map.
- Check [`charging_pile_connected`](./08-callbacks-data-types-and-status-reference.md#robotstate), [`machine_status`](./08-callbacks-data-types-and-status-reference.md#machine-status), and [`TaskStateInfo`](./08-callbacks-data-types-and-status-reference.md#task-status).
- Clear the docking area and ensure the LiDAR and cameras are unobstructed.
- Record `phase` and `error_code`.

## Application Shutdown

When the application receives `SIGINT` (for example, from `Ctrl+C`) or `SIGTERM` (a termination request), the signal handler sets an exit flag. Run the following steps on the application thread.

1. **Stop the send loop.** Stop generating motion commands and joint targets. Clear the application's outgoing queue. If the connection is already [`DISCONNECTED`](./07-01-connection-and-device-info.md#connection-state), go to step 6. If the application only monitors state, go to step 5.
2. **End the active operation.** While connected, choose the case that matches the [current mode, connection and control ownership](./09-control-ownership-tasks-and-peripherals.md#shutdown-and-error-handling).
   - **Velocity control.** If the application still has control, send zero velocity through the same API used for motion. [`Move(0, 0, 0)`](./07-02-robot-control.md#move) sets the normalized lateral, forward and yaw inputs to zero. [`MoveVelocity(0, 0, 0)`](./07-02-robot-control.md#movevelocity) sets the forward velocity, lateral velocity and yaw rate to zero. Check fresh [velocity feedback](./08-callbacks-data-types-and-status-reference.md#data-events) to verify the stop.
   - **Recharge or undock.** If the application still has control and a task it started is running, call [`StopRechargeTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks) for recharge or [`StopUnDockTask()`](./07-04-dock-and-tasks.md#recharge-and-undock-tasks) for undocking. After the stop acknowledgment, check [`OnTaskStateData()`](./07-04-dock-and-tasks.md#task-outcomes) for the same task type and `task_status == TaskStatus::STOPPED`.
   - **Lowlevel joint control.** For an active session, call [`ExitLowlevel()`](./07-02-robot-control.md#lowlevel). The SDK reuses the `request_id` from session entry. After the `accepted` reply, verify that `IsLowlevelActive()` returns `false`.
3. **Restore automatic LED control.** If the application took over the LEDs and is still connected and in control, call [`SetLedAutoMode(true)`](./07-05-peripherals-and-camera.md#setledautomode). Passing `true` enables automatic mode. Check for `ack.auto_mode == true` in [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback).
4. **Release control.** If still connected and in control, call [`ReleaseControl()`](./07-02-robot-control.md#releasecontrol). Verify `ack.error_code == 0` in [`OnReleaseControlAck()`](./09-control-ownership-tasks-and-peripherals.md#releasecontrol).
5. **Disconnect.** Once all senders have stopped, call [`Disconnect(true)`](./07-01-connection-and-device-info.md#disconnect) on the application thread. With `block = true`, the call waits for the disconnect result. Check the returned [`std::error_code`](./07-sdk-api-reference.md#common-parameters-and-return-values).
6. **Wait for worker threads.** Signal any remaining application workers to exit and call `join()` on each joinable `std::thread`.
7. **Release objects.** After all workers and callbacks finish, release the callback objects and `DogHandler`, then destroy [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient).

If an acknowledgment or state report times out, record the last known state and the unconfirmed operation. [Verify them again](./09-control-ownership-tasks-and-peripherals.md#control-recovery) on the next connection.
