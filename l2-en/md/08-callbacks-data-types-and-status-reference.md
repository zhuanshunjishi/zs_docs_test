# Genisom L2 Callbacks, Data Types, and Status

[Documentation Overview](../index.md) | [SDK API Reference](./07-sdk-api-reference.md) | [Genisom L2 SDK Control Workflow](./09-control-ownership-tasks-and-peripherals.md)

## Callback Model

In v1.0.1, a single object can implement both quadruped callback interfaces. Register [connection events](./07-01-connection-and-device-info.md#connection-events) separately on `SDKClient`. For existing projects, see the [registration changes](./sdk-version-compatibility.md#callback-migration).

| Base Class | Purpose | Registration API |
| --- | --- | --- |
| [`IDogDataCallback`](#idogdatacallback) | Robot state, sensor data, faults, control ownership events, and task status | [`SetDataCallback()`](./07-03-data-reporting.md#callback-registration) |
| [`IDogControlCallback`](#idogcontrolcallback) | Acknowledgments for control, configuration, and task commands | [`SetControlCallback()`](./07-03-data-reporting.md#callback-registration) |
| [`ConnectionStateHandler`](./07-01-connection-and-device-info.md#connection-events) | Connection transitions and recovery progress | `client.SetConnectionStateHandler()` |

We recommend registering callbacks before calling [`Connect()`](./07-01-connection-and-device-info.md#connect) and using `std::shared_ptr` to keep callback objects alive.

## Callback Thread Requirements

Ordinary quadruped data and control callbacks run on the transport I/O thread. Connection events run serially on an existing SDK control thread. Lowlevel feedback runs on a separate receive thread. Copy the required data into a thread-safe queue before returning.

1. **Keep callbacks lightweight.** Copy and validate data, update simple state, or enqueue messages. Run file I/O, database operations, and complex calculations on an application worker thread.
2. **Run synchronous SDK calls on an application worker thread.** This includes [`Connect(..., true)`](./07-01-connection-and-device-info.md#connect), [`Disconnect(true)`](./07-01-connection-and-device-info.md#disconnect), and commands with [`timeout_ms > 0`](./07-sdk-api-reference.md#common-parameters-and-return-values). These calls depend on the SDK I/O thread processing more events. Calling them from a callback blocks that thread and can cause a timeout.
3. **Protect shared data.** Callbacks run concurrently with application threads. Use atomic variables, mutexes, or thread-safe queues to prevent data races, and avoid long waits for locks.
4. **Handle exceptions inside the callback.** Do not let exceptions escape the callback boundary.

<a id="idatacallback"></a>

## IDogDataCallback

```cpp
class IDogDataCallback {
public:
    virtual void OnImuData(const ImuData& data) {}
    virtual void OnLuxData(const LuxData& data) {}
    virtual void OnMcData(const MotionData& data) {}
    virtual void OnSpeedData(const SpeedData& data) {}
    virtual void OnJointStateData(const JointStateData& data) {}
    virtual void OnRobotStateData(const RobotState& data) {}
    virtual void OnFaultData(const FaultDatas& data) {}
    virtual void OnControlLost(const ControlLostInfo& info) {}
    virtual void OnControlAvailable(const ControlAvailableInfo& info) {}
    virtual void OnTaskStateData(const TaskStateInfo& info) {}
    virtual void OnDockScanResult(const DockScanResult& result) {}
    virtual void OnDockConnectionResult(const DockConnectionResult& result) {}
    virtual void OnLowlevelStateData(const LowlevelStateData& data) {}
    virtual ~IDogDataCallback() = default;
};
```

### Data callbacks and triggers {#data-events}

| Callback | Trigger |
| --- | --- |
| `OnRobotStateData()` | The robot reports its state automatically at about 1 Hz. |
| [`OnFaultData()`](#fault-snapshot) | A current fault set. An empty report clears previously active faults. |
| `OnImuData()` | Starts after configuration. See [checking the IMU reporting rate](./07-03-data-reporting.md#imu-reporting). |
| `OnLuxData()` | Shared callback. The L2 [capability matrix](./07-sdk-api-reference.md#api-support-by-model) marks `SetLuxConfig()` as unsupported. |
| `OnMcData()` | After [`SetMcConfig(true)`](./07-03-data-reporting.md#data-reporting-configuration), at about 50 Hz |
| `OnSpeedData()` | After [`SetSpeedReportConfig()`](./07-03-data-reporting.md#data-reporting-configuration), at the configured rate |
| `OnJointStateData()` | After [`SetJointStateConfig(true)`](./07-03-data-reporting.md#data-reporting-configuration) |
| `OnControlLost()` | The SDK loses control. |
| `OnControlAvailable()` | Control is available to request again. |
| `OnTaskStateData()` | Task status changes. |
| `OnDockScanResult()` | Reports charging docks discovered during a scan |
| `OnDockConnectionResult()` | Reports the final result of connecting to or disconnecting from a charging dock |
| [`OnLowlevelStateData()`](#lowlevel-feedback) | Joint and IMU feedback during an active Lowlevel session |

<a id="icontrolcallback"></a>

## IDogControlCallback

Control callbacks report the robot’s response to a command. For example, check `error_code` in `OnTakeControlAck()` to determine whether the request succeeded. After `OnStandUp()`, check the reported motion status to verify the posture. See [requesting control and checking the response](./09-control-ownership-tasks-and-peripherals.md#takecontrol).

| Category | Callbacks |
| --- | --- |
| Safety and Posture | `OnSoftEmergencyStop()`, `OnStandUp()`, `OnWalk()`, `OnBalanceStandUp()`, `OnLieDown()`, `OnStair()`, `OnCrawl()`, `OnCrawlWalk()`, `OnClimb()`, `OnGait()`, `OnPosControl()`, `OnLocked()` |
| Speed and Lighting | `OnSpeed()`, `OnFrontLight()`, `OnAutoModeLight()` |
| Data Configuration | `OnLuxConfig()`, `OnImuConfig()`, `OnMcConfig()`, `OnSpeedReportConfig()`, `OnJointStateConfig()` |
| Control Ownership | [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol), [`OnReleaseControlAck()`](./09-control-ownership-tasks-and-peripherals.md#releasecontrol) |
| Cameras | `OnUpdateCameraBitrateAck()` |
| State Switching | `OnSwitchRemote()`, `OnSwitchIdle()` |
| [Charging Dock Pairing](./07-04-dock-and-tasks.md#pairing-with-the-sdk) | `OnDockScanConfig(bool on)`, `OnDockConnectionAck(const DockConnectionAck& ack)`, `OnDockInfo(const DockInfo& info)` |
| Charging Tasks | `OnStartRechargeTask()`, `OnStopRechargeTask()`, `OnStartUnDockTask()`, `OnStopUnDockTask()` |
| [Peripheral power](./07-05-peripherals-and-camera.md#peripheral-power-control) | `OnSetPeriphPower()` echoes the request. `OnGetPeriphPower()` reports the queried state. |
| LED | `OnSetLedAutoMode()`, `OnGetLedAutoMode()`, `OnSetLedCommand()` |

The header also defines callbacks for some unsupported APIs. Calls to those APIs return [`Errc::UnsupportedDeviceOperation`](./07-sdk-api-reference.md#common-parameters-and-return-values) locally without a robot acknowledgment.

## DeviceInfo

```cpp
struct DeviceInfo {
    DeviceType device_type = DeviceType::UNKNOWN;
    std::string sn;
};
```

| Product | [`DeviceType` member](./07-sdk-api-reference.md#genisom-l2-series-device-types) | `DeviceTypeName()` output |
| --- | --- | --- |
| L2 | `L2F` | `L2F` |
| L2-W | `L2` | `L2` |
| L2-W Ultra | `L2_ULTRA` | `L2-Ultra` |

`device_type` is `UNKNOWN` before a successful connection, after disconnection, or when the handshake does not return a device type.

## Sensor and Motion Data

### ImuData

```cpp
struct ImuData {
    float acc_x, acc_y, acc_z;
    float gyro_x, gyro_y, gyro_z;
    float quat_x, quat_y, quat_z, quat_w;
};
```

`ImuData` contains three-axis acceleration, angular velocity and a quaternion. Record the receive time and map components to the order expected by the target library.

| Source | Read order | Identity quaternion example |
| --- | --- | --- |
| `ImuData` named fields | `quat_x, quat_y, quat_z, quat_w` | `0, 0, 0, 1` |
| `MotionData::quat[4]` array | `w, x, y, z` | `1, 0, 0, 0` |

If the target API expects `w, x, y, z`, read `quat_w` first, followed by `quat_x`, `quat_y` and `quat_z`.

### MotionData

```cpp
struct MotionData {
    float quat[4];
    float v_world[3];
    float position[3];
    float omega_world[3];
    float v_body[3];
    float omega_body[3];
    uint64_t time_stamp;
};
```

| Field | Meaning |
| --- | --- |
| `quat` | Orientation quaternion in w, x, y, z order |
| `v_world` | Linear velocity in the world frame, in m/s |
| `position` | Position in the world frame, in m |
| `omega_world` | Angular velocity in the world frame, in rad/s |
| `v_body` | Linear velocity in the body frame, in m/s |
| `omega_body` | Angular velocity in the body frame, in rad/s |
| `time_stamp` | Timestamp in nanoseconds |

### SpeedData and JointStateData

[`OnSpeedData()`](#data-events) delivers `SpeedData` with forward/backward velocity `x` and lateral velocity `y` in m/s, and angular velocity `yaw` in rad/s. In the `JointStateData` passed to [`OnJointStateData()`](#data-events), the same index identifies a joint across the name, position, velocity, and effort arrays.

```cpp
struct SpeedData {
    float x;
    float y;
    float yaw;
};

struct JointStateData {
    std::vector<std::string> names;
    std::vector<double> positions;
    std::vector<double> velocities;
    std::vector<double> efforts;
};
```

Verify that all four arrays contain the same number of elements before processing joint data. Build a name-to-index map from `names` so the code works with a variable joint count.

## RobotState

Each [`OnRobotStateData()`](#data-events) callback delivers a `RobotState` snapshot. If a command has no effect after the client connects, inspect [`control_source`](#control-source-and-emergency-stop) to identify the control source. Check [`motion_status`](#motion-status) for the robot’s posture and [`machine_status`](#machine-status) for its operating state.

| Field | Meaning |
| --- | --- |
| `head_angle` | Head angle |
| `front_fill_light` | Front fill light status |
| `auto_mode_light` | Automatic fill light mode |
| `charging_pile_connected` | Whether the charging dock is connected |
| `speed_level` | Current speed level |
| [`software_emergency_status`](#control-source-and-emergency-stop) | Software emergency stop status |
| [`hardware_emergency_status`](#control-source-and-emergency-stop) | Hardware emergency stop status |
| [`motion_status`](#motion-status) | Current motion posture |
| [`machine_status`](#machine-status) | Current operating state |
| `battery` | Battery state |
| `speed` | Current speed |
| `mile_data` | Total distance traveled |
| `joint_temps` | Mapping from joint names to temperatures |
| [`control_source`](#control-source-and-emergency-stop) | Current source of control |

The structure also includes general-purpose state fields. Use only the fields the current device reports and the application needs. Avoid treating unchanged fields as hardware faults.

### Battery State

```cpp
struct BatteryData {
    float power1, power2;
    bool present1, present2;
    float voltage1, voltage2;
    float temperature1, temperature2;
    float current1, current2;
    PowerSupplyStatus power_supply_status1;
    PowerSupplyStatus power_supply_status2;
};
```

Check the presence flag before using the fields with the same suffix. Both status fields can report `UNKNOWN`, `CHARGING`, `DISCHARGING` or `FULL`.

| Presence check | Charge and voltage | Temperature and current | Supply status |
| --- | --- | --- | --- |
| `present1 == true` | `power1`, `voltage1` | `temperature1`, `current1` | `power_supply_status1` |
| `present2 == true` | `power2`, `voltage2` | `temperature2`, `current2` | `power_supply_status2` |

### Motion Status

Common `MotionStatus` values are listed below.

| Enumerator | Meaning |
| --- | --- |
| `MOTION_STATUS_UNKNOWN` | Unknown |
| `MOTION_STATUS_STAND_UP` | Standing up |
| `MOTION_STATUS_WALK` | Standing up is complete and the robot can move. |
| `MOTION_STATUS_BALANCE_STAND` | Balanced standing posture |
| `MOTION_STATUS_LIE_DOWN` | Lying down |
| `MOTION_STATUS_CRAWL` | Crawling posture |
| `MOTION_STATUS_CRAWL_WALK` | Moving while crawling |
| `MOTION_STATUS_LOCKED` | Locked |
| `MOTION_STATUS_CLIMB` | Climbing onto a raised platform |
| `MOTION_STATUS_STAIR` | Stair climbing |
| `MOTION_STATUS_GAIT` | Precision gait, available on wheeled-legged device types |
| `MOTION_STATUS_POS_CONTROL` | Position control |

Some enum values may be unavailable on the current device. Do not bypass SDK capability checks by forcibly writing state values.

### Machine Status

| `MachineStatus` | Meaning |
| --- | --- |
| `UNKNOWN` | Unknown |
| `IDLE` | Idle |
| `REMOTE` | Remote control |
| `OTA` | System update |
| `RECHARGE` | Return to dock or charging task |
| `MAPPING` | Mapping |
| `NAVIGATION` | Navigation |
| `SAFETY` | Safety state |
| `SELFTEST` | Self-test |
| `SOFT_SHUTDOWN` | Software shutdown |
| `SILENCE` | Silent standby |
| `FOLLOW` | Following |
| `TRACK` | Target tracking |
| `UNDOCK` | Undocking |
| `DOCK_CALIBRATION` | Charging dock calibration |
| `ESTOP` | Emergency stop |
| `FALL` | Fallen |
| `LOCAL_REMOTE` | Local remote control |
| `LOW_LEVEL` | Low-level control |

### Control Source and Emergency Stop

| Type | Enumerator | Meaning |
| --- | --- | --- |
| `CtrlSource` | `CTRL_SOURCE_UNKNOWN` | Unknown |
| `CtrlSource` | `CTRL_SOURCE_APP` | App control |
| `CtrlSource` | `CTRL_SOURCE_SDK` | The source is an SDK client. Verify ownership for your process using the [ownership rules](./09-control-ownership-tasks-and-peripherals.md#control-ownership-rules). |
| `CtrlSource` | `CTRL_SOURCE_OTHER` | Other control source |
| `EmergencyStatus` | `EMERGENCY_STATUS_UNKNOWN` | Unknown |
| `EmergencyStatus` | `EMERGENCY_STATUS_RECOVER` | Emergency stop cleared |
| `EmergencyStatus` | `EMERGENCY_STATUS_STOP` | Emergency stop activated |

## Lowlevel feedback and joint names {#lowlevel-feedback}

After [session entry](./07-02-robot-control.md#lowlevel), `dog->GetLowlevelMetadata()` returns the negotiated `joint_names` and `imu_names`. Build a name-to-index map for this session and verify it again after re-entry.

| Data | What to read |
| --- | --- |
| `LowlevelStateData` | `sequence` is a 16-bit frame counter. Use a separate receive timestamp to measure timing. |
| `joints` | Each entry identifies the joint by `joint_name` and includes position, velocity, effort, temperature, voltage, enable state and an error code. |
| `imus` | Each entry pairs `imu_name` with `ImuData`. |

Keep battery readings in `RobotState::battery`. Verify the names in the first valid frame against the metadata before using an index from another model or run.

## Task Status

```cpp
struct TaskStateInfo {
    TaskType task_type;
    TaskStatus task_status;
    std::string phase;
    uint32_t error_code;
};
```

| Type | Enumerators |
| --- | --- |
| `TaskType` | `SCAN_QR`, `MAPPING`, `NAV`, `RECHARGING`, `UNDOCK`, `UWB_FOLLOW`, `VISUAL_TRACK` |
| `TaskStatus` | `STARTING`, `RUNNING`, `SUCCESS`, `FAILURE`, `STOPPED` |

Check `task_type` before interpreting `task_status`. The optional `phase` is for display. `RECHARGING` can stay in `RUNNING` while charging. `UNDOCK` reports `SUCCESS` on normal completion. Record `error_code` on failure. See [completion criteria](./07-04-dock-and-tasks.md#task-outcomes).

## Fault Information

```cpp
struct FaultData {
    FaultCode code;
    FaultLevel level;
    std::string message;
};
using FaultDatas = std::vector<FaultData>;
```

`FaultLevel` uses `Unknown = 0`, `FatalError = 1`, `Error = 2` and `Warn = 3`. Fault categories include robot state, sensors, actuators, power, CAN and system resources. See the [v1.0.1 type definitions](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L75).

### Updating the active fault set {#fault-snapshot}

[control.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L120-L130) treats each `OnFaultData()` report as the current fault set. [data.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L121-L129) skips empty sets, so a quiet terminal alone cannot establish fault status.

| Observation | Application handling |
| --- | --- |
| No fault callback on this connection yet | Mark the snapshot as unavailable. |
| Nonempty set received | Replace the active set and retain history separately if needed. |
| Empty set received | Clear the previously active faults. |
| Connection lost | Invalidate cached data and obtain new state after recovery. |

On a fatal or error-level fault, stop the ordinary control sequence, follow the [mode-specific shutdown procedure](./09-control-ownership-tasks-and-peripherals.md#shutdown-and-error-handling) and notify the operator.

### Reading versioned fault codes {#fault-codes}

In v0.2.3, `FaultCode::ActuatorOffline` was `1201`. In v1.0.1 it is `0x00121000`. The format is `0x00CCLIII`. Here, `CC = 0x12` identifies the actuator category, `L = 1` identifies an error, and `III = 0x000` is the category-local index. The encoded severity uses 0 for warning, 1 for error, and 2 for fatal error.

For `ActuatorOffline`, the embedded severity is `1` and `FaultLevel::Error` is `2`. Read `FaultData::level` directly. Keep the SDK version, raw code, level and message in the log. When updating a switch on `FaultCode`, review references to `PowerControlPowerLow` and the old disk I/O codes, which were removed. For SDK communication errors, see [session and transport failures](./10-examples-and-troubleshooting.md#recovery-errors).

## Callback Implementation Example

This example records state for the application thread. Call `auto monitor = registerMonitor(client);` before connecting. Read the snapshot with `auto status = monitor->read();` on your application thread.

- An empty `last_state` means this connection lacks a current state report. Check the software and hardware stops separately. `UNKNOWN` indicates unknown status.
- An empty `fault_count` indicates no snapshot yet. A value of `0` indicates an empty report.
- `request_granted` records the result of an explicit request. The example clears it on a release reply, loss of control or a connection interruption. Verify any rejected request or release. Before controlling the robot, also check state freshness, operating mode and [ownership handoff](./07-02-robot-control.md#handoff).

::: details Show C++ example
```cpp
#include <chrono>
#include <memory>
#include <mutex>
#include <optional>
#include "robot_sdk/dog_handler.hpp"

using namespace robot_sdk;

struct Snapshot {
    bool connected = false;
    bool request_granted = false;
    EmergencyStatus software = EmergencyStatus::EMERGENCY_STATUS_UNKNOWN;
    EmergencyStatus hardware = EmergencyStatus::EMERGENCY_STATUS_UNKNOWN;
    std::optional<std::chrono::steady_clock::time_point> last_state;
    std::optional<std::size_t> fault_count;
    TaskStatus last_task = TaskStatus::UNKNOWN;
};

class Monitor final : public IDogDataCallback, public IDogControlCallback {
    std::mutex mutex_;
    Snapshot state_;

public:
    Snapshot read() {
        std::lock_guard<std::mutex> lock(mutex_);
        return state_;
    }

    void onConnection(const ConnectionStateEvent& event) {
        std::lock_guard<std::mutex> lock(mutex_);
        state_.connected = event.new_state == ConnectionState::CONNECTED;
        if (!state_.connected) state_ = Snapshot{};
    }

    void OnRobotStateData(const RobotState& data) override {
        std::lock_guard<std::mutex> lock(mutex_);
        if (!state_.connected) return;
        state_.software = data.software_emergency_status;
        state_.hardware = data.hardware_emergency_status;
        state_.last_state = std::chrono::steady_clock::now();
    }

    void OnFaultData(const FaultDatas& faults) override {
        std::lock_guard<std::mutex> lock(mutex_);
        if (state_.connected) state_.fault_count = faults.size();
    }

    void OnTakeControlAck(const TakeControlAck& ack) override {
        std::lock_guard<std::mutex> lock(mutex_);
        state_.request_granted = state_.connected && ack.error_code == 0;
    }

    void OnReleaseControlAck(const ReleaseControlAck&) override {
        std::lock_guard<std::mutex> lock(mutex_);
        state_.request_granted = false;
    }

    void OnControlLost(const ControlLostInfo&) override {
        std::lock_guard<std::mutex> lock(mutex_);
        state_.request_granted = false;
    }

    void OnTaskStateData(const TaskStateInfo& info) override {
        std::lock_guard<std::mutex> lock(mutex_);
        if (state_.connected) state_.last_task = info.task_status;
    }
};

std::shared_ptr<Monitor> registerMonitor(SDKClient& client) {
    auto monitor = std::make_shared<Monitor>();
    auto dog = client.GetDogHandler();
    dog->SetDataCallback(monitor);
    dog->SetControlCallback(monitor);
    client.SetConnectionStateHandler([monitor](const ConnectionStateEvent& e) {
        monitor->onConnection(e);
    });
    return monitor;
}
```
:::
