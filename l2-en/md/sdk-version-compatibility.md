# Genisom L2 System and SDK Version Compatibility

[Back to Documentation Overview](../index.md) | [Genisom L2 SDK Quickstart](./06-sdk-quickstart.md)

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

After checking the device versions in the table, rebuild and relink the C++ application using the headers and shared library from the same v1.0.1 package.

<SdkFlow variant="migration" />

**v1.0.0** moved quadruped methods to `DogHandler` and changed the encoding of device fault codes. **v1.0.1** adds connection events, logical session recovery, and Lowlevel joint control. Existing v1.0.0 applications can start with recovery behavior and the new interfaces.

### Callback registration {#callback-migration}

Lines marked `−` show the old code and `+` marks the replacement. Keep the includes at the top of the file and define the receiver classes at file or namespace scope. Create the objects and register the callbacks inside your initialization function before `Connect()`.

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

The empty classes highlight the base-class changes. Keep the callback implementations from your application. For complete v1.0.1 code, see [speed reporting and callback registration](./07-03-data-reporting.md#callback-registration) or the [minimal connection program](./06-sdk-quickstart.md#minimal-connection-program).

### What changes in an application {#changes}

| Area | v0.2.3 | v1.0.1 |
| --- | --- | --- |
| Connection and device queries | `client.Connect()`, `client.GetDeviceInfo()` | Keep these calls on [SDKClient](./07-01-connection-and-device-info.md#sdkclient). |
| Quadruped methods | `client.TakeControl()` | Call [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol). Check the acknowledgment to confirm ownership. |
| Data and acknowledgments | `sdk_callback.hpp` | Implement [quadruped callbacks](./08-callbacks-data-types-and-status-reference.md#callback-model) declared in `dog_callback.hpp`. |
| Recovery | `auto_reconnect` configures transport reconnection | [Session recovery](./07-01-connection-and-device-info.md#recovery) is enabled by default. Transport reconnection is opt-in. |
| Fault logs | `ActuatorOffline` = `1201` | Use the new [fault code](./08-callbacks-data-types-and-status-reference.md#fault-codes) `0x00121000` and record the SDK version with the log. |
| Model support | The old table listed `SetLuxConfig()` for L2 | The [v1.0.1 capability table](./07-sdk-api-reference.md#api-support-by-model) lists illuminance configuration as unsupported on L2 models. |
| Command defaults | Several scalar fields had no in-class initializers | [Pose fields](./07-02-robot-control.md#posmove) default to zero. Set the [camera bitrate](./07-05-peripherals-and-camera.md#updatecamerabitrate), power channel and LED settings explicitly before sending. |
| Joint data | High-level joint reports | [Lowlevel](./07-02-robot-control.md#lowlevel) adds a dedicated session, negotiated joint names, and combined joint and IMU feedback. |

### Verify the upgrade {#verify-upgrade}

1. Check that the application loads the target architecture’s `librobot_sdk.so.1.0.1`. Inspect the library version with `Version()`.
2. Run [quick_start](./06-sdk-quickstart.md#first-run) and verify the device type, serial number, system version, and first state report.
3. Check that data reports and command acknowledgments reach the correct objects. After [recovery](./10-examples-and-troubleshooting.md#recovery-errors), recheck control ownership, tasks, and any Lowlevel session before resuming work.

## SDK Compatibility Notes

Call `Version()` to check the SDK version in use. After a successful handshake, call `SystemVersion()` to read the robot's system version. See [Version and Device Information](./07-01-connection-and-device-info.md#version-and-device-information).
