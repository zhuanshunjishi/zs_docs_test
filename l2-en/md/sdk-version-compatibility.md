# Genisom L2 System and SDK Version Compatibility

[Back to Documentation Overview](../index.md) | [Genisom L2 SDK Quickstart](./06-sdk-quickstart.md)

<script setup>
import RobotSdkFlow from '../../.vitepress/theme/RobotSdkFlow.vue'
</script>

## Version Matrix

Find the RK3588 version first, then read the app, SDK and S100 versions in the same group. For example, app `v1.3.8` appears twice. With RK3588 `v0.2.1` the table lists SDK `v0.2.3` and `v1.0.0`. The **RK3588 `v0.2.2`** group also lists **SDK `v1.0.1`**.

[Download the SDK](./downloads.md#sdk) · [Migrate from v0.2.3 to v1.0.1](#migration)

<table class="l2-version-matrix" tabindex="0">
  <thead>
    <tr>
      <th scope="col">RK3588 Version</th>
      <th scope="col">App Version</th>
      <th scope="col">SDK Version</th>
      <th scope="col">S100 Version</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.0.9</code></th>
      <td><code>v1.2.5</code></td>
      <td><code>v0.2.2</code></td>
      <td>—</td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.0</code></th>
      <td><code>v1.2.5</code></td>
      <td><code>v0.2.2</code></td>
      <td>—</td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.1.1</code></th>
      <td><code>v1.2.5</code></td>
      <td rowspan="2"><code>v0.2.2</code></td>
      <td rowspan="2"><code>Hermes-v0.0.7</code></td>
    </tr>
    <tr>
      <td><code>v1.2.6</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.1.2</code></th>
      <td><code>v1.2.7</code></td>
      <td rowspan="2"><code>v0.2.3</code></td>
      <td rowspan="2"><code>Hermes-v0.0.8</code></td>
    </tr>
    <tr>
      <td><code>v1.2.8</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.3</code></th>
      <td><code>v1.2.9</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="3"><code>v0.1.4</code></th>
      <td><code>v1.2.10</code></td>
      <td rowspan="3"><code>v0.2.3</code></td>
      <td rowspan="3"><code>Hermes-v0.1.0</code></td>
    </tr>
    <tr>
      <td><code>v1.3.0</code></td>
    </tr>
    <tr>
      <td><code>v1.3.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.5</code></th>
      <td><code>v1.3.1</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.6</code></th>
      <td><code>v1.3.2</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.7</code></th>
      <td><code>v1.3.3</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.8</code></th>
      <td><code>v1.3.4</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.9</code></th>
      <td><code>v1.3.5</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.0</code></th>
      <td><code>v1.3.6</code></td>
      <td><code>v0.2.3</code></td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.2.1</code></th>
      <td><code>v1.3.7</code></td>
      <td rowspan="2"><code>v0.2.3</code> / <code>v1.0.0</code></td>
      <td rowspan="2"></td>
    </tr>
    <tr>
      <td><code>v1.3.8</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="4"><code>v0.2.2</code></th>
      <td><code>v1.3.8</code></td>
      <td rowspan="4"><code>v0.2.3</code> / <code>v1.0.0</code> / <code>v1.0.1</code></td>
      <td rowspan="4"><code>Hermes-v0.1.3</code><br><code>Hermes-v0.1.5</code></td>
    </tr>
    <tr>
      <td><code>v1.3.9</code></td>
    </tr>
    <tr>
      <td><code>v1.4.0</code></td>
    </tr>
    <tr>
      <td><code>v1.4.1</code></td>
    </tr>
  </tbody>
</table>

## Migrating from v0.2.3 to v1.0.1 {#migration}

Check the robot system version in the [version matrix](#version-matrix). Apply the **v0.2.3 → v1.0.1** changes below, then rebuild and relink with headers and libraries from the same v1.0.1 package.

### Quadruped methods and callback registration {#callback-migration}

- **Update includes**<br>
  `robot_sdk/sdk_client.hpp` → `robot_sdk/dog_handler.hpp`. If you include callback declarations separately, change `sdk_callback.hpp` → `dog_callback.hpp`.
- **Get the handler (since v1.0.0)**<br>
  Direct calls on `SDKClient` → call motion, peripheral and task methods on the `DogHandler` obtained with `auto dog = client.GetDogHandler();`. Keep `client` alive while using `dog`. Use [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient) for `Connect()`, `GetDeviceInfo()` and `Disconnect()`.
- **Register data callbacks**<br>
  Change the base class `IDataCallback` → `IDogDataCallback` and the call `client.SetDataCallback(data)` → `dog->SetDataCallback(data)`.
- **Register command acknowledgments**<br>
  Change the base class `IControlCallback` → `IDogControlCallback` and the call `client.SetControlCallback(ctrl)` → `dog->SetControlCallback(ctrl)`. Register the required [callbacks](./08-callbacks-data-types-and-status-reference.md#callback-model) before `Connect()`.
- **Enable joint reports**<br>
  `client.SetJointStateConfig(true)` → `dog->SetJointStateConfig(true)`. Continue receiving reports in `OnJointStateData()`.
- **Request control**<br>
  `client.TakeControl()` → [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol). In `OnTakeControlAck()`, check for `ack.error_code == 0` to confirm that the request succeeded.

### Connection recovery and data interpretation {#changes}

- **Recovery**<br>
  One transport setting, `auto_reconnect` → separate policies for session recovery (`session_recovery.enabled`, on by default) and transport reconnection (`auto_reconnect`, off by default). Track [recovery events](./07-01-connection-and-device-info.md#recovery) with `client.SetConnectionStateHandler()`.
- **Connection errors**<br>
  Existing `Errc` handlers → add cases for `Errc::SessionLost` (`10005`, logical session lost) and `Errc::TransportLost` (`10006`, transport lost). After a successful recovery handshake and a fresh, valid `RobotState`, recheck ownership and task status. The application decides whether to resume tasks or resend commands.
- **Device faults**<br>
  `ActuatorOffline` changed in v1.0.0 (`1201` → `0x00121000`). Log the SDK version and decode [fault codes](./08-callbacks-data-types-and-status-reference.md#fault-codes) for that version.
- **Joint feedback**<br>
  High-level joint reports → high-level reports plus an optional [Lowlevel session](./07-02-robot-control.md#lowlevel). Lowlevel sends targets to UDP port `8083` and receives feedback on UDP port `8084`. After recovery, start a new Lowlevel session and check joint and IMU order with `dog->GetLowlevelMetadata()`.

### L2 capabilities and command defaults

- **Illuminance reporting**<br>
  `SetLuxConfig()` for L2 models changed from supported → unsupported in the [v1.0.1 capability table](./07-sdk-api-reference.md#api-support-by-model). Remove this call from L2 initialization.
- **Pose commands**<br>
  The six fields in `PosControlCmd` change from no in-class initializers → a default of `0.0f`. Set the target [pose](./07-02-robot-control.md#posmove) explicitly. Also specify the [camera bitrate](./07-05-peripherals-and-camera.md#updatecamerabitrate), power channel and LED settings when sending those commands.

### Connection handshake, data callbacks and control requests {#call-paths}

The first client to complete the handshake gains control automatically. The read-only example never requests control. Other clients that need control wait for the availability notification, then submit a request on a worker thread.

<RobotSdkFlow />

### v1.0.1 read-only example {#read-only-example}

Save the code as `robot-state.cpp`. Build it and pass the robot IP address and UDP port (typically `8082`) as arguments. The program registers only a data callback and waits up to 5 seconds after the handshake. It returns `0` after receiving the first state and disconnecting cleanly, or `1` on connection failure, timeout or disconnect failure.

::: details Show the read-only example source (C++17)
```cpp
<!--@include: ../../.vitepress/snippets/robot-state.cpp-->
```
:::

[Official quick_start.cpp example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [Speed reporting and callback registration](./07-03-data-reporting.md#callback-registration)

### Verify the upgrade {#verify-upgrade}

1. Check that the application loads the target architecture’s `librobot_sdk.so.1.0.1`. Inspect the library version with `Version()`.
2. Run [quick_start](./06-sdk-quickstart.md#first-run) and verify the device type, serial number, system version, and first state report.
3. Check that data reports and command acknowledgments reach the correct objects. After [recovery](./10-examples-and-troubleshooting.md#recovery-errors), recheck control ownership, tasks, and any Lowlevel session before resuming work.

## SDK Compatibility Notes

Call `Version()` to check the SDK version in use. After a successful handshake, call `SystemVersion()` to read the robot's system version. See [Version and Device Information](./07-01-connection-and-device-info.md#version-and-device-information).
