# Genisom M1 System and SDK Version Compatibility

[Back to Documentation Overview](../index.md) | [Genisom M1 SDK Quickstart](./04-sdk-quickstart.md)

<script setup>
import RobotSdkFlow from '../../.vitepress/theme/RobotSdkFlow.vue'
</script>

[What changed in v1.0.1](#sdk-migration) · [v1.0.1 read-only example](#read-only-example)

## Version Matrix

On the remote controller, open **设置 (Settings)** → **设备信息 (Device Information)** to find the robot's RK3588 version. Use that version to look up the corresponding app, SDK, S100, and OrinNX versions. An RK3588 version may have multiple combinations.

For example, if the motion control host reports `v0.3.5`, find the [matching row](#sdk-update). Refer to `v0.2.3` for existing projects or select `v1.0.1` to review the migration. Check support for the specific configuration in the device delivery notes.

<table class="m1-version-matrix" tabindex="0">
  <thead>
    <tr>
      <th scope="col">RK3588 Version</th>
      <th scope="col">App Version</th>
      <th scope="col">SDK Version</th>
      <th scope="col">S100 Version</th>
      <th scope="col">OrinNX Version</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.1.9</code></th>
      <td rowspan="2"><code>v1.1.5</code></td>
      <td rowspan="2"><code>v0.0.9</code></td>
      <td rowspan="2">—</td>
      <td><code>v0.3.8</code></td>
    </tr>
    <tr>
      <td><code>v0.4.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.0</code></th>
      <td><code>v1.1.6</code></td>
      <td><code>v0.1.0</code></td>
      <td>—</td>
      <td><code>v0.4.2</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.1</code></th>
      <td><code>v1.1.7</code></td>
      <td><code>v0.1.0</code></td>
      <td>—</td>
      <td><code>v0.4.3</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.2</code></th>
      <td><code>v1.1.7</code></td>
      <td><code>v0.1.0</code></td>
      <td>—</td>
      <td><code>v0.4.4</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.3</code></th>
      <td><code>v1.1.8</code></td>
      <td><code>v0.1.1</code></td>
      <td>—</td>
      <td><code>v0.4.4</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="4"><code>v0.2.4</code></th>
      <td rowspan="2"><code>v1.1.9</code></td>
      <td rowspan="4"><code>v0.1.1</code></td>
      <td rowspan="3"><code>v0.0.4</code></td>
      <td><code>v0.4.5</code></td>
    </tr>
    <tr>
      <td rowspan="3"><code>v0.4.6</code></td>
    </tr>
    <tr>
      <td><code>v1.1.10</code></td>
    </tr>
    <tr>
      <td><code>v1.1.11</code></td>
      <td><code>v0.0.5</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="3"><code>v0.3.0</code></th>
      <td><code>v1.2.0</code></td>
      <td rowspan="3"><code>v0.2.0</code></td>
      <td rowspan="3">—</td>
      <td rowspan="3"><code>v0.5.0</code></td>
    </tr>
    <tr>
      <td><code>v1.2.1</code></td>
    </tr>
    <tr>
      <td><code>v1.2.3</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.3.1</code></th>
      <td><code>v1.2.4</code></td>
      <td><code>v0.2.1</code></td>
      <td>—</td>
      <td><code>v0.5.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.3.2</code></th>
      <td rowspan="2"><code>v1.2.5</code></td>
      <td rowspan="2"><code>v0.2.2</code></td>
      <td rowspan="2">—</td>
      <td><code>v0.5.1</code></td>
    </tr>
    <tr>
      <td><code>v0.5.2</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="3"><code>v0.3.3</code></th>
      <td><code>v1.2.6</code></td>
      <td rowspan="3"><code>v0.2.2</code></td>
      <td><code>v0.1.0</code></td>
      <td rowspan="3"><code>v0.5.2</code></td>
    </tr>
    <tr>
      <td><code>v1.2.7</code></td>
      <td rowspan="2"><code>v0.1.1</code></td>
    </tr>
    <tr>
      <td><code>v1.2.8</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="6"><code>v0.3.4</code></th>
      <td><code>v1.2.8</code></td>
      <td rowspan="6"><code>v0.2.3</code></td>
      <td><code>v0.1.1</code></td>
      <td rowspan="3"><code>v0.5.2</code></td>
    </tr>
    <tr>
      <td><code>v1.2.9</code></td>
      <td rowspan="5"><code>v0.1.2</code></td>
    </tr>
    <tr>
      <td><code>v1.3.0</code></td>
    </tr>
    <tr>
      <td><code>v1.3.1</code></td>
      <td rowspan="3"><code>v0.5.4</code></td>
    </tr>
    <tr>
      <td><code>v1.3.2</code></td>
    </tr>
    <tr>
      <td><code>v1.3.3</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th id="sdk-update" scope="rowgroup"><code>v0.3.5</code></th>
      <td><code>v1.3.4</code></td>
      <td><code>v0.2.3</code><br><a href="#sdk-migration"><code>v1.0.1</code></a><sup>*</sup></td>
      <td><code>v0.1.3</code></td>
      <td><code>v0.5.5</code></td>
    </tr>
  </tbody>
</table>

\* The SDK entry has been updated to v1.0.1. Check compatibility for the target model and firmware against its delivery documentation.

## Migrating from v0.2.3 to v1.0.1 {#sdk-migration}

Check the robot system version in the [version matrix](#version-matrix). Apply the **v0.2.3 → v1.0.1** changes below, then rebuild and relink with headers and libraries from the same v1.0.1 package.

### Quadruped methods and callback registration {#quick-start-diff}

- **Update includes**<br>
  `robot_sdk/sdk_client.hpp` → `robot_sdk/dog_handler.hpp`. If you include callback declarations separately, change `sdk_callback.hpp` → `dog_callback.hpp`.
- **Get the handler (since v1.0.0)**<br>
  Direct calls on `SDKClient` → call motion, peripheral and task methods on the `DogHandler` obtained with `auto dog = client.GetDogHandler();`. Keep `client` alive while using `dog`. Use [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient) for `Connect()`, `GetDeviceInfo()` and `Disconnect()`.
- **Register data callbacks**<br>
  Change the base class `IDataCallback` → `IDogDataCallback` and the call `client.SetDataCallback(data)` → `dog->SetDataCallback(data)`.
- **Register command acknowledgments**<br>
  Change the base class `IControlCallback` → `IDogControlCallback` and the call `client.SetControlCallback(ctrl)` → `dog->SetControlCallback(ctrl)`. Register the required [callbacks](./07-callbacks-data-types-and-status-reference.md#callback-model) before `Connect()`.
- **Enable joint reports**<br>
  `client.SetJointStateConfig(true)` → `dog->SetJointStateConfig(true)`. Continue receiving reports in `OnJointStateData()`.
- **Request control**<br>
  `client.TakeControl()` → [`dog->TakeControl()`](./06-02-robot-control.md#takecontrol). In `OnTakeControlAck()`, check for `ack.error_code == 0` to confirm that the request succeeded.

### Connection recovery and data interpretation {#migration-checks}

- **Recovery**<br>
  One transport setting, `auto_reconnect` → separate policies for session recovery (`session_recovery.enabled`, on by default) and transport reconnection (`auto_reconnect`, off by default). Track [recovery events](./06-01-connection-and-device-info.md#recovery) with `client.SetConnectionStateHandler()`.
- **Connection errors**<br>
  Existing `Errc` handlers → add cases for `Errc::SessionLost` (`10005`, logical session lost) and `Errc::TransportLost` (`10006`, transport lost). After a successful recovery handshake and a fresh, valid `RobotState`, recheck ownership and task status. The application decides whether to resume tasks or resend commands.
- **Device faults**<br>
  `ActuatorOffline` changed in v1.0.0 (`1201` → `0x00121000`). Log the SDK version and decode [fault codes](./07-callbacks-data-types-and-status-reference.md#fault-codes) for that version.
- **Joint feedback**<br>
  High-level joint reports → high-level reports plus an optional [Lowlevel session](./09-lowlevel.md#joint-map). Lowlevel sends targets to UDP port `8083` and receives feedback on UDP port `8084`. After recovery, start a new Lowlevel session and check joint and IMU order with `dog->GetLowlevelMetadata()`.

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

[Official quick_start.cpp example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [Speed reporting and callback registration](./06-03-data-reporting.md#speed-measurement)

### Verify the upgrade {#verify-upgrade}

1. [Rebuild in a fresh directory](./04-sdk-quickstart.md#build-official-examples). Check that the executable loads `librobot_sdk.so.1.0.1`.
2. Run the [read-only example](./04-sdk-quickstart.md#first-run). Verify the SDK version, device type, first report and exit code.
3. Compare [acknowledged and measured rates](./06-03-data-reporting.md#speed-measurement) and [decode logs by SDK version](./07-callbacks-data-types-and-status-reference.md#fault-codes).
4. For the standalone low-level package, review [joint names, timing, and feedback fields](./09-lowlevel.md#standalone).

## SDK Compatibility Notes

For Genisom M1 system versions earlier than those in the version matrix, see the SDK recommendations below.

| Genisom M1 System Version | Recommended SDK |
| --- | --- |
| `v0.0.5` to `v0.1.0-B` | `v0.0.3` |
| `v0.1.0-C` up to, but excluding, `v0.1.9` | `v0.1.1` |

Genisom M1 system `v0.3.1` also supports SDK `v0.2.2`. The Robot SDK guide recommends `v0.2.2` for new projects on this system version. See [Robot SDK compatibility](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/README.md#sdk-and-robot-system-compatibility).

With Genisom M1 system `v0.3.0` and SDK `v0.2.1`, basic control and status reads work. The protocol definition for [`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) is incompatible with this combination. For the camera bitrate API, use SDK `v0.2.0` or upgrade the robot system to `v0.3.1` and select a compatible SDK.
