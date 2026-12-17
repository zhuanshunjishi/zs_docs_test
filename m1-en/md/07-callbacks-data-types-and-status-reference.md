# Genisom M1 Callbacks, Data Types, and Status Reference

[Documentation overview](../index.md) | [SDK control workflow](./05-sdk-control-flow-and-task-handling.md) | [API reference](./06-sdk-api-reference.md) | [Examples and troubleshooting](./08-examples-and-troubleshooting.md)

## Callback Model

Register both callback interfaces on the same [`DogHandler`](./06-sdk-api-reference.md#sdk-versions). Obtain it through [`client.GetDogHandler()`](./sdk-version-compatibility.md#call-paths) before calling `Connect()`.

| Callback interface | What it receives | Registration method |
| --- | --- | --- |
| [`IDogDataCallback`](#idogdatacallback) | Sensor reports, robot state, faults, control ownership events, task status, and dock reports | [`dog->SetDataCallback()`](./06-03-data-reporting.md#callback-settings) |
| [`IDogControlCallback`](#idogcontrolcallback) | Acknowledgments of control and configuration commands | [`dog->SetControlCallback()`](./06-03-data-reporting.md#callback-settings) |

Register [`client.SetConnectionStateHandler()`](./06-01-connection-and-device-info.md#connection-events) separately for connection transitions. [Submission, sending, acknowledgments, and task state](./05-sdk-control-flow-and-task-handling.md#three-levels-of-call-results) describe different stages.

<a id="threads"></a>

## Callback Threading Rules

The SDK invokes callbacks on its own threads. It dispatches connection events serially on its control thread and Lowlevel frames on a receiver thread. Copy or validate data quickly and pass longer tasks to application threads.

- Do not carry out long calculations.
- Move file writes, database access, and network requests to a worker thread.
- Avoid synchronous SDK calls from callbacks.
- Protect shared data with atomic variables, mutexes, or thread-safe queues.
- Keep exceptions from escaping the callback.
- Handle disconnection, task shutdown, and blocking waits on an application thread.

<a id="idatacallback"></a>

## IDogDataCallback

The following declarations summarize the [data interface](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp#L16-L71). Derive from it and override the methods you need.

::: details View data callback declarations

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
:::

| Callback | Trigger Method | Data |
| --- | --- | --- |
| `OnImuData` | Receive IMU reports after enabling them. [Check the measured rate](./06-03-data-reporting.md#imu-reporting) | [`ImuData`](#imudata) |
| `OnLuxData` | Reports ambient light at a fixed 1 Hz when enabled | [`LuxData`](#luxdata) |
| `OnMcData` | Reports motion data at a fixed 50 Hz when enabled | [`MotionData`](#motiondata) |
| `OnSpeedData` | Reports speed at the configured rate when enabled | [`SpeedData`](#speeddata-and-jointstatedata) |
| `OnJointStateData` | Reports joint states when enabled | [`JointStateData`](#speeddata-and-jointstatedata) |
| `OnRobotStateData` | Reports automatically, typically at 1 Hz | [`RobotState`](#robotstate) |
| `OnFaultData` | Reports current faults automatically | [`FaultDatas`](#fault-data) |
| `OnTaskStateData` | Reports changes in task state automatically | [`TaskStateInfo`](#task-state) |
| `OnDockScanResult` | Reports charging docks found during scanning | [`DockScanResult`](#dock-data) |
| `OnDockConnectionResult` | Reports the final result of connecting to or disconnecting from the charging dock | [`DockConnectionResult`](#dock-data) |
| `OnLowlevelStateData` | Joint and IMU frames during a Lowlevel session | [`LowlevelStateData`](#lowlevel-feedback) |

### Control Ownership Events {#control-ownership-events}

| Callback | Meaning | Recommended action |
| --- | --- | --- |
| `OnControlLost` | The SDK lost control ownership | Immediately stop sending normal control commands. |
| `OnControlAvailable` | Control is available to request again | Call [`TakeControl()`](./06-02-robot-control.md#takecontrol) from an application worker thread. |

`OnControlAvailable()` signals that the application may request control. Once it sends the request, check `error_code` in [`OnTakeControlAck()`](#structure-of-control-response).

<a id="icontrolcallback"></a>

## IDogControlCallback

Register through [`dog->SetControlCallback()`](./06-03-data-reporting.md#callback-settings). Check the [acknowledgment interface](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp#L77-L231) for the exact parameter types.

::: details View acknowledgment declarations

```cpp
class IDogControlCallback {
public:
    virtual void OnSoftEmergencyStop(bool on) {}
    virtual void OnStandUp() {}
    virtual void OnBalanceStandUp() {}
    virtual void OnLieDown() {}
    virtual void OnStair() {}
    virtual void OnCrawl() {}
    virtual void OnCrawlWalk() {}
    virtual void OnClimb() {}
    virtual void OnSlim() {}
    virtual void OnGait() {}
    virtual void OnWalk() {}
    virtual void OnPosControl() {}
    virtual void OnSkWalk() {}
    virtual void OnSand() {}
    virtual void OnReverseHeadTail() {}
    virtual void OnSpeed(int speed_level) {}
    virtual void OnLocked() {}
    virtual void OnFrontLight(bool on) {}
    virtual void OnBackLight(bool on) {}
    virtual void OnAutoModeLight(bool on) {}
    virtual void OnObstacleAvoidance(bool on) {}
    virtual void OnLuxConfig(bool on) {}
    virtual void OnImuConfig(int freq) {}
    virtual void OnMcConfig(bool on) {}
    virtual void OnSpeedReportConfig(bool on, uint32_t frequency) {}
    virtual void OnJointStateConfig(bool on) {}
    virtual void OnDockScanConfig(bool on) {}
    virtual void OnTakeControlAck(const TakeControlAck& ack) {}
    virtual void OnReleaseControlAck(const ReleaseControlAck& ack) {}
    virtual void OnUpdateCameraBitrateAck(const CameraBitrateAck& ack) {}
    virtual void OnDockConnectionAck(const DockConnectionAck& ack) {}
    virtual void OnDockInfo(const DockInfo& info) {}
    virtual void OnSwitchRemote() {}
    virtual void OnSwitchIdle() {}
    virtual void OnStartRechargeTask() {}
    virtual void OnStopRechargeTask() {}
    virtual void OnStartUnDockTask() {}
    virtual void OnStopUnDockTask() {}
    virtual void OnSetPeriphPower(const PowerCtrlAck& ack) {}
    virtual void OnGetPeriphPower(const PowerCtrlAck& ack) {}
    virtual void OnSetLedAutoMode(const LedAutoModeAck& ack) {}
    virtual void OnGetLedAutoMode(const LedAutoModeAck& ack) {}
    virtual void OnSetLedCommand(const LedCommandAck& ack) {}
    virtual ~IDogControlCallback() = default;
};
```
:::

### Acknowledgment Callback Categories

| Classification | Callback | Description |
| --- | --- | --- |
| Posture commands | `OnStandUp()`, `OnWalk()`, `OnLieDown()`, etc. | The robot received the command. Check state data to determine when the motion completes. |
| Speed and lighting | `OnSpeed()`, `OnFrontLight()`, etc. | Reports the settings confirmed by the robot. |
| Data configuration | `OnImuConfig()`, `OnMcConfig()`, etc. | Reports the configuration in effect. |
| Control ownership | `OnTakeControlAck()`, `OnReleaseControlAck()` | Check `error_code` to determine whether the robot granted or released control. |
| Camera | `OnUpdateCameraBitrateAck()` | Reports the bitrate applied by the camera. |
| Charging dock | `OnDockScanConfig()`, `OnDockConnectionAck()`, `OnDockInfo()` | Report whether scanning is enabled, whether the connect or disconnect request was accepted, and charging dock details, respectively. |
| Status and tasks | `OnSwitchRemote()`, `OnStartRechargeTask()`, etc. | Acknowledges the command. Track task progress via `OnTaskStateData()`. |
| Power and LED | `OnSetPeriphPower()`, `OnSetLedCommand()`, etc. | Reports the channel or light effect confirmed by the device. |

The [motion methods](./06-02-robot-control.md#movement-control) `Move()`, `MoveVelocity()`, `Turn()`, `ControlHead()`, `HighLowStance()`, and `PosMove()` have no dedicated acknowledgment. Check the [send result for your call mode](./06-sdk-api-reference.md#command-results) and monitor [robot state](#robotstate).

## Base Type

### TransportProtocol

| Enumeration values | Integer Value | Description |
| --- | ---: | --- |
| `WebSocket` | 0 | WebSocket on port `8081` |
| `Udp` | 1 | UDP on port `8082` (default for `SDKClient`) |

### DeviceInfo and DeviceType

```cpp
struct DeviceInfo {
    DeviceType device_type = DeviceType::UNKNOWN;
    std::string sn;
};
```

| `DeviceType` | Integer Value | Type of product |
| --- | ---: | --- |
| `UNKNOWN` | 0 | Device identity unavailable |
| `M1` | 1 | M1 wheeled |
| `M1F` | 2 | M1 point-foot |
| `M1_PRO` | 3 | M1 wheeled Pro |
| `M1F_PRO` | 4 | M1 point-foot Pro |
| `M1_ULTRA` | 5 | M1 wheeled Ultra |
| `M1F_ULTRA` | 6 | M1 point-foot Ultra |

`device_type` A handshake from a connection, `sn` is the robot's serial number. The type may be `UNKNOWN` before the connection is successful or after it is disconnected, and the serial number may be empty. Use [`DeviceTypeName()` output](./06-sdk-api-reference.md#models) to select a device column.

## Sensor Data Structure

### ImuData

```cpp
struct ImuData {
    float acc_x, acc_y, acc_z;
    float gyro_x, gyro_y, gyro_z;
    float quat_x, quat_y, quat_z, quat_w;
};
```

Acceleration is in m/s² and angular velocity is in rad/s. The quaternion fields are ordered `x, y, z, w`.

**Quaternion order.** The identity rotation is `(0, 0, 0, 1)` in the `(x, y, z, w)` fields of `ImuData` and `[1, 0, 0, 0]` in [`MotionData::quat`](#motiondata), ordered `[w, x, y, z]`. Reorder components before conversion.

### LuxData

```cpp
struct LuxData {
    float lux;
};
```

`lux` For the light, in units of lux.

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

| Field | Contents | Units |
| --- | --- | --- |
| `quat` | Orientation quaternion in the world frame `[w, x, y, z]` | — |
| `v_world` | Velocity in the world frame `[x, y, z]` | m/s |
| `position` | Position in the world frame `[x, y, z]` | m |
| `omega_world` | Angular velocity in the world frame | rad/s |
| `v_body` | Velocity in the body frame | m/s |
| `omega_body` | Angular velocity in the body frame | rad/s |
| `time_stamp` | Data Timestamp | ns |

### SpeedData and JointStateData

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

| Field | Meaning | Units |
| --- | --- | --- |
| `SpeedData::x` | Longitudinal velocity | m/s |
| `SpeedData::y` | Lateral velocity | m/s |
| `SpeedData::yaw` | Yaw rate | rad/s |
| `JointStateData::positions` | Joint Position | rad |
| `JointStateData::velocities` | Joint speed | rad/s |
| `JointStateData::efforts` | Joint torque | N·m |

The four arrays in `JointStateData` align by index with `names`.

## Lowlevel feedback and joint names {#lowlevel-feedback}

After [session entry](./09-lowlevel.md#joint-map), `dog->GetLowlevelMetadata()` returns the negotiated `joint_names` and `imu_names`. Build a name-to-index map for this session and verify it again after re-entry.

| Data | What to read |
| --- | --- |
| `LowlevelStateData` | `sequence` is a 16-bit frame counter. Use a separate receive timestamp to measure timing. |
| `joints` | Each entry identifies the joint by `joint_name` and includes position, velocity, effort, temperature, voltage, enable state and an error code. |
| `imus` | Each entry pairs `imu_name` with `ImuData`. |

Keep battery readings in `RobotState::battery`. Verify the names in the first valid frame against the metadata before using an index from another model or run.

Each `joints[i]` includes `position`, `velocity`, and `effort`. Read `temp`, `voltage`, `enable`, and `error` for diagnostics. See [first-frame validation](./09-lowlevel.md#joint-map).

## RobotState

On `OnRobotStateData()`, check freshness, `control_source`, both stop states, and faults. Then inspect `motion_status` for posture and `machine_status` for the overall mode. `CTRL_SOURCE_SDK` identifies a source category. Use [ownership events](./05-sdk-control-flow-and-task-handling.md#control-ownership-mechanism) to track the current client.

```cpp
struct RobotState {
    double head_angle;
    FillLightStatus front_fill_light;
    FillLightStatus back_fill_light;
    bool auto_mode_light;
    bool obstacle_avoidance;
    bool charging_pile_connected;
    SpeedLevel speed_level;
    EmergencyStatus software_emergency_status;
    EmergencyStatus hardware_emergency_status;
    HeadDirection head_direction;
    MotionStatus motion_status;
    MachineStatus machine_status;
    BatteryData battery;
    Speed speed;
    float mile_data;
    std::unordered_map<std::string, double> joint_temps;
    CtrlSource control_source;
};
```

| Field | Meaning |
| --- | --- |
| `head_angle` | Head angle. |
| `front_fill_light` / `back_fill_light` | State of the front and rear fill lights |
| `auto_mode_light` | Whether automatic fill lighting is enabled |
| `obstacle_avoidance` | Whether obstacle stopping is enabled |
| `charging_pile_connected` | Whether the charging dock is connected |
| `speed_level` | Current speed setting |
| `software_emergency_status` | Software emergency stop state |
| `hardware_emergency_status` | Physical emergency stop state |
| `head_direction` | Which end of the robot is treated as the front |
| `motion_status` | Current body posture or motion state |
| `machine_status` | Current robot task or operating state |
| `battery` | Data for both batteries |
| `speed` | Actual velocity. Forward and lateral velocity are in m/s, and angular velocity is in rad/s |
| `mile_data` | Total distance traveled, in m |
| `joint_temps` | Map of joint names to temperature, in °C |
| `control_source` | Current control source |

Check [`motion_status`](#motionstatus) for body posture or motion and [`machine_status`](#machinestatus) for the current task or operating state.

`RobotState::speed` contains the following velocity components.

```cpp
struct Speed {
    double line;         // Longitudinal velocity, m/s
    double translation;  // Lateral velocity, m/s
    double angle;        // Yaw rate, rad/s
};
```

## Battery Data

Get by `OnRobotStateData()` `RobotState::battery`.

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

At the end of the field, `1` and `2` means batteries 1 and batteries 2, respectively. The amount is a percentage, the unit of voltage is V, the unit of temperature is °C and the unit of current is A. Check `present1` and `present2` before displaying the corresponding charge and `power_supply_status1/2`. Mark absent packs as absent.

### PowerSupplyStatus

| Enumeration values | Integer Value | Meaning |
| --- | ---: | --- |
| `UNKNOWN` | 0 | Unknown |
| `CHARGING` | 1 | Charging |
| `DISCHARGING` | 2 | Discharging |
| `FULL` | 4 | Fully charged |

## Fault Data

Fetches the list of current malfunctions by `OnFaultData()`.

```cpp
struct FaultData {
    FaultCode code;
    FaultLevel level;
    std::string message;
};

using FaultDatas = std::vector<FaultData>;
```

### FaultCode and FaultLevel

Device faults use `FaultCode` (`int32_t`). See [SDK errors](./06-sdk-api-reference.md#errors) for failed API calls and [task errors](#docking-and-undocking-error-codes) for failed tasks.

| `FaultLevel` | Integer Value | Meaning |
| --- | ---: | --- |
| `Unknown` | 0 | Unknown level |
| `FatalError` | 1 | Fatal Error |
| `Error` | 2 | Error |
| `Warn` | 3 | Warning |

### Updating the active fault set {#fault-snapshot}

[control.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L120-L130) treats each `OnFaultData()` report as the current fault set. [data.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L121-L129) skips empty sets, so a quiet terminal alone cannot establish fault status.

| Observation | Application handling |
| --- | --- |
| No fault callback on this connection yet | Mark the snapshot as unavailable. |
| Nonempty set received | Replace the active set and retain history separately if needed. |
| Empty set received | Clear the previously active faults. |
| Connection lost | Invalidate cached data and obtain new state after recovery. |

On a fatal or error-level fault, stop the ordinary control sequence, follow the [mode-specific shutdown procedure](./05-sdk-control-flow-and-task-handling.md#shutdown) and notify the operator.

### Reading versioned fault codes {#fault-codes}

In v0.2.3, `FaultCode::ActuatorOffline` was `1201`. In v1.0.1 it is `0x00121000`. The format is `0x00CCLIII`. Here, `CC = 0x12` identifies the actuator category, `L = 1` identifies an error, and `III = 0x000` is the category-local index. The encoded severity uses 0 for warning, 1 for error, and 2 for fatal error.

For `ActuatorOffline`, the embedded severity is `1` and `FaultLevel::Error` is `2`. Read `FaultData::level` directly. Keep the SDK version, raw code, level and message in the log. When updating a switch on `FaultCode`, review references to `PowerControlPowerLow` and the old disk I/O codes, which were removed. For SDK communication errors, see [session and transport failures](./08-examples-and-troubleshooting.md#recovery-errors).

Match entries by enumeration name. Retain the raw code and SDK version in historical logs.

<div class="m1-fault-list">

| Enum | v1.0.1 | v0.2.3 | Meaning |
| --- | --- | --- | --- |
| `Unknown` | `0` | `0` | Unknown fault |
| `SystemOptNodeLifecycleError` | `0x00100000` | `1003` | Optional node lifecycle error |
| `MotionStateFallError` | `0x00100001` | `1004` | Fall detected |
| `SystemKeyNodeLifecycleError` | `0x00101000` | `1002` | Critical node lifecycle error |
| `SystemClockSanityError` | `0x00102000` | `1001` | System clock error |
| `IMUDataNotUpdated` | `0x00111000` | `1102` | Stale IMU data |
| `IMUCrcError` | `0x00111001` | `1103` | IMU CRC error |
| `IMUConnectError` | `0x00112000` | `1101` | IMU connection error |
| `ActuatorOverTempWarn` | `0x00120000` | `1210` | Actuator temperature warning |
| `ActuatorOffline` | `0x00121000` | `1201` | Actuator offline |
| `ActuatorDisabled` | `0x00121001` | `1202` | Actuator disabled |
| `ActuatorTimeout` | `0x00121002` | `1203` | Actuator command timeout |
| `ActuatorOverVoltage` | `0x00121003` | `1205` | Actuator overvoltage |
| `ActuatorUndervolt` | `0x00121004` | `1206` | Actuator undervoltage |
| `ActuatorOverCurrent` | `0x00121005` | `1207` | Actuator overcurrent |
| `ActuatorOverSpeed` | `0x00121006` | `1208` | Actuator overspeed |
| `ActuatorOverheat` | `0x00121007` | `1209` | Actuator overheating |
| `ActuatorOverTempProtect` | `0x00121008` | `1211` | Actuator thermal protection |
| `ActuatorDCOverVoltage` | `0x00121009` | `1212` | DC bus overvoltage |
| `ActuatorEncoderError` | `0x00122000` | `1204` | Actuator encoder error |
| `PowerControlOffline` | `0x00131000` | `1301` | Power board offline |
| `PowerControlPowerEmpty` | `0x00131001` | `1303` | Battery depleted |
| `CANBroken` | `0x00141000` | `1401` | CAN bus error |

</div>

::: details Board and calibration diagnostics
<div class="m1-fault-list">

| Enum | v1.0.1 | v0.2.3 | Meaning |
| --- | --- | --- | --- |
| `SystemMcBoardMemoryUsageWarn` | `0x00150000` | `1504` | Motion board · Memory usage |
| `SystemMcBoardCpuUsageWarn` | `0x00150001` | `1507` | Motion board · CPU usage |
| `SystemMcBoardCpuUsageDataUnavailable` | `0x00150002` | `1509` | Motion board · CPU usage unavailable |
| `SystemMcBoardCpuCoreUsageDataUnavailable` | `0x00150003` | `1510` | Motion board · Core usage unavailable |
| `SystemMcBoardCpuTemperatureWarn` | `0x00150004` | `1511` | Motion board · CPU temperature |
| `SystemMcBoardCpuTemperatureDataUnavailable` | `0x00150005` | `1513` | Motion board · CPU temperature unavailable |
| `SystemMcBoardCpuFrequencyLowWarn` | `0x00150006` | `1514` | Motion board · Low CPU frequency |
| `SystemMcBoardCpuFrequencyDataUnavailable` | `0x00150007` | `1516` | Motion board · CPU frequency unavailable |
| `SystemAlgBoardMemoryUsageWarn` | `0x00150008` | `1520` | Compute board · Memory usage |
| `SystemAlgBoardMemoryDataUnavailable` | `0x00150009` | `1522` | Compute board · Memory data unavailable |
| `SystemAlgBoardCpuUsageWarn` | `0x0015000A` | `1523` | Compute board · CPU usage |
| `SystemAlgBoardCpuUsageDataUnavailable` | `0x0015000B` | `1525` | Compute board · CPU usage unavailable |
| `SystemAlgBoardCpuCoreUsageDataUnavailable` | `0x0015000C` | `1526` | Compute board · Core usage unavailable |
| `SystemAlgBoardCpuTemperatureWarn` | `0x0015000D` | `1527` | Compute board · CPU temperature |
| `SystemAlgBoardCpuTemperatureDataUnavailable` | `0x0015000E` | `1529` | Compute board · CPU temperature unavailable |
| `SystemAlgBoardCpuFrequencyLowWarn` | `0x0015000F` | `1530` | Compute board · Low CPU frequency |
| `SystemAlgBoardCpuFrequencyDataUnavailable` | `0x00150010` | `1532` | Compute board · CPU frequency unavailable |
| `SystemCalibrationFileMissing` | `0x00150011` | — | Calibration file missing |
| `SystemMcBoardMemoryUsageError` | `0x00151000` | `1505` | Motion board · Memory usage |
| `SystemMcBoardMemoryDataUnavailable` | `0x00151001` | `1506` | Motion board · Memory data unavailable |
| `SystemMcBoardCpuUsageError` | `0x00151002` | `1508` | Motion board · CPU usage |
| `SystemMcBoardCpuTemperatureError` | `0x00151003` | `1512` | Motion board · CPU temperature |
| `SystemMcBoardCpuFrequencyLowError` | `0x00151004` | `1515` | Motion board · Low CPU frequency |
| `SystemAlgBoardMemoryUsageError` | `0x00151005` | `1521` | Compute board · Memory usage |
| `SystemAlgBoardCpuUsageError` | `0x00151006` | `1524` | Compute board · CPU usage |
| `SystemAlgBoardCpuTemperatureError` | `0x00151007` | `1528` | Compute board · CPU temperature |
| `SystemAlgBoardCpuFrequencyLowError` | `0x00151008` | `1531` | Compute board · Low CPU frequency |

</div>
:::

::: details Seven entries defined only in the old version
| Old enum | v0.2.3 |
| --- | ---: |
| `PowerControlPowerLow` | `1302` |
| `SystemMcBoardDiskIoUsageWarn` | `1501` |
| `SystemMcBoardDiskIoUsageError` | `1502` |
| `SystemMcBoardDiskIoDataUnavailable` | `1503` |
| `SystemAlgBoardDiskIoUsageWarn` | `1517` |
| `SystemAlgBoardDiskIoUsageError` | `1518` |
| `SystemAlgBoardDiskIoDataUnavailable` | `1519` |
:::

[v0.2.3 definitions](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/include/robot_sdk/sdk_type.hpp#L69-L133) · [v1.0.1 definitions](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L75-L147)

## Key State Enums

### MotionStatus

| Enumeration values | Integer Value | Meaning |
| --- | ---: | --- |
| `MOTION_STATUS_UNKNOWN` | 0 | Unknown |
| `MOTION_STATUS_STAND_UP` | 1 | Standing |
| `MOTION_STATUS_WALK` | 2 | Walking posture |
| `MOTION_STATUS_BALANCE_STAND` | 3 | Balance Standing |
| `MOTION_STATUS_LIE_DOWN` | 4 | Lie down |
| `MOTION_STATUS_CRAWL` | 5 | Crawling posture |
| `MOTION_STATUS_CRAWL_WALK` | 6 | Moving while crawling |
| `MOTION_STATUS_LOCKED` | 7 | Lock |
| `MOTION_STATUS_CLIMB` | 8 | Climbing a raised platform |
| `MOTION_STATUS_STAIR` | 9 | Stair climbing |
| `MOTION_STATUS_SLIM` | 10 | Narrow-passage posture |
| `MOTION_STATUS_GAIT` | 11 | Precision gait |
| `MOTION_STATUS_POS_CONTROL` | 13 | Position control |
| `MOTION_STATUS_SK_WALK` | 14 | Walking with matching knee posture |
| `MOTION_STATUS_SAND` | 15 | Posture for sandy terrain |

### MachineStatus

| Enumeration values | Integer Value | Meaning |
| --- | ---: | --- |
| `UNKNOWN` | 0 | Unknown |
| `IDLE` | 1 | Idle |
| `REMOTE` | 2 | Remote control |
| `OTA` | 3 | OTA Upgrade |
| `RECHARGE` | 4 | Returning to charge |
| `MAPPING` | 5 | Mapping |
| `NAVIGATION` | 6 | Navigation |
| `SAFETY` | 7 | Safety protection |
| `SELFTEST` | 8 | Self-check |
| `SOFT_SHUTDOWN` | 9 | Soft Shutdown |
| `SILENCE` | 10 | Quiet standby |
| `FOLLOW` | 11 | Follow |
| `TRACK` | 12 | Track |
| `UNDOCK` | 13 | Undocking |
| `DOCK_CALIBRATION` | 14 | Charging dock calibration |
| `ESTOP` | 15 | Emergency stop |
| `FALL` | 16 | Fallen |
| `LOCAL_REMOTE` | 17 | Local remote control |
| `LOW_LEVEL` | 18 | Low-level control |

### Other State Enums

| Type | Enumeration values | Integer Value | Meaning |
| --- | --- | ---: | --- |
| `FillLightStatus` | `FILL_LIGHT_STATUS_UNKNOWN` | 0 | Unknown |
| `FillLightStatus` | `FILL_LIGHT_STATUS_ON` | 1 | Lights on. |
| `FillLightStatus` | `FILL_LIGHT_STATUS_OFF` | 2 | Lights off. |
| `SpeedLevel` | `SPEED_LEVEL_UNKNOWN` | 0 | Unknown speed level |
| `SpeedLevel` | `SPEED_LEVEL_SLOW` | 1 | Low Speed |
| `SpeedLevel` | `SPEED_LEVEL_MEDIUM` | 2 | Medium Speed |
| `SpeedLevel` | `SPEED_LEVEL_HIGH` | 3 | High-speed |
| `EmergencyStatus` | `EMERGENCY_STATUS_UNKNOWN` | 0 | Unknown |
| `EmergencyStatus` | `EMERGENCY_STATUS_RECOVER` | 1 | Emergency stop cleared |
| `EmergencyStatus` | `EMERGENCY_STATUS_STOP` | 2 | Emergency stop triggered |
| `HeadDirection` | `HEAD_DIRECTION_UNKNOWN` | 0 | Unknown direction |
| `HeadDirection` | `HEAD_DIRECTION_HEAD` | 1 | Head ahead. |
| `HeadDirection` | `HEAD_DIRECTION_TAIL` | 2 | End to Front |
| `CtrlSource` | `CTRL_SOURCE_UNKNOWN` | 0 | Unknown control source |
| `CtrlSource` | `CTRL_SOURCE_APP` | 1 | App Control |
| `CtrlSource` | `CTRL_SOURCE_SDK` | 2 | SDK Control |
| `CtrlSource` | `CTRL_SOURCE_OTHER` | 3 | Control of other sources |

## Task State {#task-state}

```cpp
struct TaskStateInfo {
    TaskType task_type;
    TaskStatus task_status;
    std::string phase;
    uint32_t error_code;
};
```

| Field | Meaning |
| --- | --- |
| `task_type` | Task Type |
| `task_status` | Task state |
| `phase` | Optional sub-phase of task, possibly empty |
| `error_code` | `0` for success, not `0` for failure |

Recharge progresses through `recharge_preparing` (preparing), `recharge_docking` (aligning and docking), `recharge_charging` (charging), and `recharge_completed` (fully charged and still docked). Undocking progresses through `undock_preparing` (preparing), `undock_undocking` (undocking), and `undock_completed` (undocked). Use `phase` to show progress and `task_status` to determine the task outcome.

| Type | Enumeration values | Integer Value |
| --- | --- | ---: |
| `TaskType` | `UNKNOWN` | 0 |
| `TaskType` | `SCAN_QR` | 1 |
| `TaskType` | `MAPPING` | 2 |
| `TaskType` | `NAV` | 3 |
| `TaskType` | `RECHARGING` | 4 |
| `TaskType` | `UNDOCK` | 5 |
| `TaskType` | `UWB_FOLLOW` | 6 |
| `TaskType` | `VISUAL_TRACK` | 7 |
| `TaskStatus` | `UNKNOWN` | 0 |
| `TaskStatus` | `STARTING` | 1 |
| `TaskStatus` | `RUNNING` | 2 |
| `TaskStatus` | `SUCCESS` | 3 |
| `TaskStatus` | `FAILURE` | 4 |
| `TaskStatus` | `STOPPED` | 5 |

`OnTaskStateData()` reports task state changes. See [Docking and Undocking Tasks](./06-04-dock-and-tasks.md#docking-and-undocking-tasks) for how to interpret the states.

### Docking and Undocking Error Codes {#docking-and-undocking-error-codes}

When `task_status == TaskStatus::FAILURE`, look up `TaskStateInfo::error_code` for the reported `task_type`. Recharge (`RECHARGING`) codes range from `0x11000` to `0x11FFF`. Undock (`UNDOCK`) codes range from `0x16000` to `0x16FFF`. Preserve the original code and record `phase` if present. See the [SDK API reference](./06-sdk-api-reference.md#common-parameters-and-return-values) for the `std::error_code` returned by API calls.

| Recharge Error Code | Enum | Meaning |
| --- | --- | --- |
| `0x11000` | `ARC_UNKNOWN` | Unknown recharge error |
| `0x11001` | `ARC_CALIBRATION_FILE_INVALID` | Invalid camera calibration file |
| `0x11002` | `ARC_LOCALIZATION_CHECK_FAILED` | The perception module failed its check |
| `0x11003` | `ARC_NAV_ALIGNMENT_CHECK_FAILED` | The alignment module failed its check |
| `0x11004` | `ARC_DOCK_START_TASK_FAILED` | Reserved code. The current workflow does not report it |
| `0x11005` | `ARC_STAND_UP_FAILED` | The robot failed to stand up |
| `0x11006` | `ARC_LOCALIZATION_START_FAILED` | Could not start the perception module |
| `0x11007` | `ARC_NAV_ALIGNMENT_START_FAILED` | Could not start the alignment task |
| `0x11008` | `ARC_NAV_ALIGNMENT_FAILED` | Alignment failed while docking |
| `0x11009` | `ARC_DOCK_CONTACT_FAILED` | Could not confirm contact with the charging dock |
| `0x1100A` | `ARC_DOCK_CHARGING_START_FAILED` | The charging dock failed to start charging |
| `0x1100B` | `ARC_CHARGING_STATE_LOST` | Stopped receiving charging status |
| `0x1100C` | `ARC_CHARGING_DOCK_FAULT` | The dock reported a fault during charging |
| `0x1100D` | `ARC_CHARGING_STATE_INVALID` | Received invalid charging status |
| `0x1100E` | `ARC_CHARGING_BATTERY_STATE_LOST` | Stopped receiving battery status |
| `0x1100F` | `ARC_DOCK_COMMAND_ACK_FAILED` | Charging dock command acknowledgment failed |
| `0x11010` | `ARC_LOCALIZATION_RUNTIME_IMAGE_INVALID` | Received an invalid image during perception |
| `0x11011` | `ARC_LOCALIZATION_RUNTIME_TARGET_TAG_TIMEOUT` | Timed out waiting for the target AprilTag |
| `0x11012` | `ARC_LOCALIZATION_RUNTIME_TAG_POSE_FAILED` | Could not calculate the AprilTag pose |
| `0x11013` | `ARC_LOCALIZATION_RUNTIME_DOCK_POSE_FAILED` | Could not calculate the charging dock pose |
| `0x11014` | `ARC_LOCALIZATION_RUNTIME_UNKNOWN` | Unknown error during perception |
| `0x11015` | `ARC_LOCALIZATION_RUNTIME_DUPLICATE_TARGET_TAG` | Detected a duplicate target AprilTag |
| `0x11016` | `ARC_NAV_ALIGNMENT_STOP_FAILED` | Could not stop alignment while retrying contact |

| Undocking Error Code | Enum | Meaning |
| --- | --- | --- |
| `0x16000` | `UNDOCK_UNKNOWN` | Unknown undocking error |
| `0x16001` | `UNDOCK_STAND_UP_FAILED` | The robot failed to stand up before undocking |
| `0x16002` | `UNDOCK_STOP_CHARGING_FAILED` | Could not stop charging |
| `0x16003` | `UNDOCK_LOCALIZATION_START_FAILED` | Could not start perception for undocking |
| `0x16004` | `UNDOCK_NAV_ALIGNMENT_START_FAILED` | Could not start the undocking alignment task |
| `0x16005` | `UNDOCK_NAV_ALIGNMENT_FAILED` | Alignment failed while undocking |
| `0x16006` | `UNDOCK_CALIBRATION_FILE_INVALID` | Invalid camera calibration file |
| `0x16007` | `UNDOCK_FILL_LIGHT_FAILED` | Could not operate the fill light |
| `0x16008` | `UNDOCK_LOCALIZATION_QR_NOT_DETECT` | QR code not detected |
| `0x16009` | `UNDOCK_LOCALIZATION_CHECK_FAILED` | The perception module failed its communication check |
| `0x1600A` | `UNDOCK_NAV_ALIGNMENT_CHECK_FAILED` | The alignment module failed its communication check |
| `0x1600B` | `UNDOCK_LOCALIZATION_RUNTIME_IMAGE_INVALID` | Received an invalid image during undocking perception |
| `0x1600C` | `UNDOCK_LOCALIZATION_RUNTIME_TAG_POSE_FAILED` | Could not calculate the AprilTag pose |
| `0x1600D` | `UNDOCK_LOCALIZATION_RUNTIME_DOCK_POSE_FAILED` | Could not calculate the charging dock pose |
| `0x1600E` | `UNDOCK_LOCALIZATION_RUNTIME_UNKNOWN` | Unknown error during undocking perception |
| `0x1600F` | `UNDOCK_LOCALIZATION_RUNTIME_DUPLICATE_TARGET_TAG` | Detected a duplicate target AprilTag |
| `0x16010` | `UNDOCK_DETECT_OBSTACLE_FAILED` | Undocking failed because an obstacle was detected |

See [GitHub Business Error Sheet](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_errorcode_zh.md).

## Dock Data {#dock-data}

| Type | Field | Use |
| --- | --- | --- |
| `DockScanDevice` | `name`, `address`, `rssi`, `connectable`, `service_uuids` | Scanning equipment name, BLE address, signal strength, connectable tags and list of services |
| `DockScanResult` | `code`, `accepted`, `scan_active`, `devices`, `updated_at_ms` | Scan status and equipment list, reported by `OnDockScanResult()` |
| `DockConnectConfig` | `address` | BLE MAC address of the selected charging dock |
| `DockConnectionAck` | `code`, `accepted`, `error_code`, `error_message` | `OnDockConnectionAck()` reports whether the robot accepted the connection or disconnection request |
| `DockConnectionResult` | `code`, `success`, `error_code` | `OnDockConnectionResult()` reports whether the connection or disconnection succeeded |
| `DockInfo` | `code`, `ble_address`, `name`, `dock_sn`, `dock_version`, `error_code`, `error_message` | Query results, identification of charging dock and error information |
| `DockInfo` | `dock_connected`, `has_contact`, `charging_active` | BLE connection, mechanical contact, and whether charging is active |
| `DockInfo` | `light_switch_status`, `fill_light_brightness`, `auto_fill_light_enabled` | Fill light switch state, brightness, and automatic fill light mode |

`OnDockInfo()` can run in response to a query or when the charging dock state changes. See the [SDK header](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) for field types and [Dock Pairing](./06-04-dock-and-tasks.md#dock-pairing) for the call sequence.

## Peripheral and LED Enums {#external-with-led-counts}

| Type | Enumeration values | Integer Value | Meaning |
| --- | --- | ---: | --- |
| `PeripheralPower` | `UNKNOWN` | 0 | Unknown power channel |
| `PeripheralPower` | `M1_48V` | 1 | 48 V power channel |
| `PeripheralPower` | `M1_24V` | 2 | 24 V power channel |
| `PeripheralPower` | `M1_12V` | 3 | 12 V power channel |
| `LedId` | `UNKNOWN` | 0 | Unknown Light Group |
| `LedId` | `ALL` | 1 | All status LED |
| `LedId` | `FRONT` | 2 | Front state LED |
| `LedId` | `BACK` | 3 | Back state LED |
| `LedEffect` | `UNKNOWN` | 0 | Unknown light effect |
| `LedEffect` | `OFF` | 1 | Close |
| `LedEffect` | `ON` | 2 | Chang-Lang |
| `LedEffect` | `BREATH` | 3 | Breathe. |
| `LedEffect` | `BLINK` | 4 | Flash |
| `LedEffect` | `BLINK_TRANSIENT` | 5 | Brief flash |

Each `LedColor` channel (`r`, `g`, `b`, `a`) ranges from 0 to 255. `LedCommand` and `LedCommandAck` contain `id`, `effect`, `color`, and `duration_ms`. The duration specifies the effect period or blink interval in milliseconds. See [`SetLedCommand()`](./06-05-peripherals-and-camera.md#setledcommand).

## Structure of Command and Response

| Type | Main fields | Description |
| --- | --- | --- |
| `CameraBitrateCmd` / `CameraBitrateAck` | `camera_name`, `camera_bps` | Camera name and bitrate in bit/s |
| `PowerCtrlCfg` / `PowerCtrlAck` | `power`, `enable` | Power channel and switch status |
| `PosControlCmd` | `x/y/z`, `roll/pitch/yaw` | Position in m and orientation angles in rad |
| `LedAutoModeAck` | `auto_mode` | `true` for automatic mode, `false` for manual mode |

## Structure of Control Response

```cpp
struct ControlLostInfo {};
struct ControlAvailableInfo {};

struct TakeControlAck {
    uint32_t error_code;
    std::string reason;
};

struct ReleaseControlAck {
    uint32_t error_code;
    std::string reason;
};
```

Check `OnTakeControlAck()` for the result of [`TakeControl()`](./06-02-robot-control.md#takecontrol) and `OnReleaseControlAck()` for [`ReleaseControl()`](./06-02-robot-control.md#releasecontrol). For both, `ack.error_code == 0` confirms success. Read `ack.reason` if the request fails.

## Callback Registration Example {#callback-registration-example}

This example records state for the application thread. Call `auto monitor = registerMonitor(client);` before connecting. Read the snapshot with `auto status = monitor->read();` on your application thread.

- An empty `last_state` means this connection lacks a current state report. Check the software and hardware stops separately. `UNKNOWN` indicates unknown status.
- An empty `fault_count` indicates no snapshot yet. A value of `0` indicates an empty report.
- `request_granted` records the result of an explicit request. The example clears it on a release reply, loss of control or a connection interruption. Verify any rejected request or release. Before controlling the robot, also check state freshness, operating mode and [ownership handoff](./06-02-robot-control.md#handoff).

::: details State monitor and callback registration (C++17)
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
