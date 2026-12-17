# Genisom M1 System and SDK Version Compatibility

[Back to Documentation Overview](../index.md) | [Genisom M1 SDK Quickstart](./04-sdk-quickstart.md)

<script setup>
import SdkMigration from '../../m1/.vitepress/theme/SdkMigration.vue'
import ArchitectureComparison from '../../m1/.vitepress/theme/ArchitectureComparison.vue'
</script>

[What changed in v1.0.1](#sdk-migration) · [Compare the C++ code](#quick-start-diff)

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

**Where should an existing M1 project start?** Find where the application creates `SDKClient` and registers callbacks. Keep connection management on `SDKClient`. Call `client.GetDogHandler()` to obtain the quadruped interface. Move reporting, control, motion, peripherals, and task calls to `DogHandler`, then recompile and link against the matching headers and shared library.

- **v0.2.3**　`SDKClient` manages connections, registers callbacks, and exposes quadruped commands.
- **v1.0.0**　Device-specific handlers separate robot operations from connection management. M1 uses `DogHandler`. The quadruped callback classes and device fault codes also changed.
- **v1.0.1**　Adds connection state events, logical session recovery, and built-in Lowlevel joint interfaces.

<ArchitectureComparison />

### Compare call paths {#call-paths}

Select a use case to see which object handles each call.

<SdkMigration />

### Migration checklist {#migration-checks}

<div class="m1-migration-checks">

| Check | v0.2.3 | v1.0.1 |
| --- | --- | --- |
| Connection and queries | `client.Connect()` and `client.GetDeviceInfo()` | Keep both on `SDKClient`. Use `SetConnectionStateHandler()` for state transitions |
| Callback classes | `IDataCallback` and `IControlCallback` | `IDogDataCallback` and `IDogControlCallback` |
| Callback registration | `client.SetDataCallback()` and `client.SetControlCallback()` | Call `SetDataCallback()` and `SetControlCallback()` on `dog` |
| Control and reporting | `client.TakeControl()` and `client.SetJointStateConfig()` | `dog->TakeControl()` and `dog->SetJointStateConfig()` |
| Recovery | `auto_reconnect` controls transport reconnection | Logical session recovery defaults to on. Transport reconnection defaults to off. Recovery requires a successful handshake and a fresh, valid `RobotState` |
| SDK errors | `Errc` reports connection and API errors | `SessionLost` (10005) and `TransportLost` (10006) distinguish logical session loss from transport loss |
| Device faults | `ActuatorOffline` uses `1201` | The same fault uses `0x00121000`. Update log parsers, alarms, and historical mappings for the new `FaultCode` values |
| Joint data | `OnJointStateData()` provides joint reports | High-level reporting remains available. For a Lowlevel session, use `GetLowlevelMetadata()` to interpret its negotiated joint and IMU order |

</div>

**After recovery**, recheck the latest state and control ownership. If the application was using Lowlevel, establish a new Lowlevel session and read its metadata again. The SDK does not replay motion commands or resume tasks automatically.

### Compare the read-only example {#quick-start-diff}

The data callback follows [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp). This example also shows how to migrate command acknowledgments. Lines marked `−` are removed and `+` lines replace them. Put includes and types at file scope. Register both callbacks during initialization before `Connect()`.

```diff
  #include <memory>
- #include "robot_sdk/sdk_client.hpp"
+ #include "robot_sdk/dog_handler.hpp"  // Quadruped handler and callbacks

- struct Data : robot_sdk::IDataCallback { /* ... */ };
- struct Ack : robot_sdk::IControlCallback { /* ... */ };
+ struct Data : robot_sdk::IDogDataCallback {};    // State and sensor reports
+ struct Ack : robot_sdk::IDogControlCallback {};  // Command acknowledgments

  robot_sdk::SDKClient client;  // Keep connections and queries on client
  auto data = std::make_shared<Data>();
  auto ack = std::make_shared<Ack>();
- client.SetDataCallback(data);
- client.SetControlCallback(ack);
+ auto dog = client.GetDogHandler();  // Use the same client
+ dog->SetDataCallback(data);         // Register before Connect()
+ dog->SetControlCallback(ack);       // Register command acknowledgments
```

The empty classes show the changes to the base types and registration sites. Keep your callback implementations. See [the complete subscription example](./06-03-data-reporting.md#speed-measurement).

[Old example](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/quick_start.cpp) · [New example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [Quadruped interface](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) · [Connection recovery](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_connection_en.md)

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
