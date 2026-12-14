# Real-Time Sensor Data Interface

[Return to Software Service Interface](./06-sdk-service-interfaces.md) | [Control command interface](./06-01-control-commands.md)

## Interface Description

The real-time sensor reporting interface is marked in red in the diagram. The robot sends state data to the SDK on UDP receive port `8080`. The SDK receive thread parses and caches the latest data. Applications read the cache through SDK getters.

Check `IsConnected()` ([connection check](./06-03-heartbeat.md#check-the-connection-state)) before reading state. Getters typically read cached data. How recent the data is depends on the robot’s reporting interval and when the application reads it.

## Communications Parameters

| Parameter | Default |
| --- | --- |
| Robot IP | `192.168.234.1` |
| SDK Receiving port | `8080` |
| Transfer protocol | UDP |
| Message Format | JSON |

## Type of Reporting Message

| Message Type | Corresponding | Common SDK functions |
| --- | --- | --- |
| `dog_state` | Battery level, device temperature, device name, Wi-Fi SSID, serial number, and robot model | `GetPower()`, `GetTemperature()`, `GetSn()`, `GetDevName()`, `GetWifiSsid()`, `GetModel()` ([basic state queries](#access-to-basic-information)) |
| `version` | Motion control and task software versions | `GetVersion()` |
| `speed_set` | Current speed level | `GetSpeedLevel()` ([speed and mode queries](#retrieving-speed-and-mode)) |
| `feedback` | Function mode, control mode, motion mode, motion type, and motor temperatures | `GetFunctionMode()`, `GetControlMode()`, `GetMotionMode()`, `GetMotionType()`, `GetMotorTemp()` ([motor and joint queries](#access-to-electrical-and-joint-data)) |
| `imu_info` | Quaternion, roll, pitch, and yaw, plus body-frame linear acceleration and angular velocity | `GetQuaternion()`, `GetRPY()`, `GetBodyAcc()`, `GetBodyGyro()` ([IMU and attitude queries](#accessing-imu-and-attitude-data)) |
| `odom_info` | Position and velocity in the world and body frames | `GetPosition()`, `GetWorldVelocity()`, `GetBodyVelocity()` ([odometry queries](#retrieving-mileage-data)) |
| `leg_joint_info` | Joint angles, angular velocities, and torques for all 4 legs | `GetLeg*Joint()`, `GetLeg*JointVel()`, `GetLeg*JointTorque()` |
| `dev_info` | Battery voltage, current, temperature, charge level, and error codes | `GetBatteryInfo()` ([battery status query](#get-battery-information)) |

## Access to Basic Information

| Functions | Function Prototype | Return Contents |
| --- | --- | --- |
| `GetPower` | `uint32_t GetPower() const` | Battery charge level (%) |
| `GetTemperature` | `float32_t GetTemperature() const` | Device temperature (°C) |
| `GetSn` | `std::string GetSn() const` | Device Serial Number |
| `GetDevName` | `std::string GetDevName() const` | Device Name |
| `GetWifiSsid` | `std::string GetWifiSsid() const` | Current WiFi SSID |
| `GetVersion` | `VersionInfo GetVersion() const` | Motion control and task software versions |
| `GetModel` | `Model GetModel() const` | Enum value for the current robot model |

### Relevant Data Type

#### VersionInfo

| Field | Type | Description |
| --- | --- | --- |
| `mc_version` | `string` | Motion control software version |
| `dog_task_version` | `string` | Task software version |

#### Model

| Enumeration values | Value | Description |
| --- | --- | --- |
| `MODEL_XG` | `0` | Point-foot quadruped |
| `MODEL_XGW` | `1` | Wheeled-legged quadruped |
| `MODEL_XGWHSPD` | `2` | High-speed wheeled-legged quadruped |

## Retrieving Speed and Mode

| Functions | Function Prototype | Return Contents |
| --- | --- | --- |
| `GetSpeed` | `SpeedInfo GetSpeed() const` | Forward/backward speed, angular velocity, lateral speed, and head angle |
| `GetSpeedLevel` | `SpeedLevel GetSpeedLevel() const` | Slow, normal or fast |
| `GetFunctionMode` | `FunctionMode GetFunctionMode() const` | Remote, tracking, SDK, or General SDK mode |
| `GetControlMode` | `ControlMode GetControlMode() const` | Current control state, such as standing, lying down, locked, moving, or standing in balance mode |
| `GetMotionMode` | `MotionMode GetMotionMode() const` | Stunt execution status (running, idle, or disabled) |
| `GetMotionType` | `MotionType GetMotionType() const` | Current stunt action type |

### Relevant Data Type

#### SpeedInfo

| Field | Type | Description |
| --- | --- | --- |
| `speed` | `float32_t` | Forward/backward speed |
| `angle_speed` | `float32_t` | Angular velocity |
| `shift_speed` | `float32_t` | Lateral speed |
| `angle` | `float32_t` | Head angle |

#### SpeedLevel

| Enumeration values | Value | Description |
| --- | --- | --- |
| `SL_NULL` | `0` | Invalid value |
| `SL_SLOW` | `1` | Low speed |
| `SL_NORMAL` | `2` | Normal speed |
| `SL_FAST` | `3` | Fast |

#### FunctionMode

| Enumeration values | Value | Description |
| --- | --- | --- |
| `FM_NULL` | `0` | Invalid value |
| `FM_REMOTE` | `1` | Remote Mode |
| `FM_TRACE` | `2` | Tracking Mode |
| `FM_SDK` | `3` | SDK Mode |
| `FM_GENERAL_SDK` | `4` | General SDK mode |

#### ControlMode

| Enumeration values | Value | Description |
| --- | --- | --- |
| `CM_NULL` | `0` | Invalid value |
| `CM_STAND_UP` | `1` | Stand |
| `CM_SIT_DOWN` | `2` | Lying down |
| `CM_LOCK_MODE` | `3` | Lock Mode |
| `CM_EMERGENCY_STOP` | `4` | Emergency stop. |
| `CM_MOVE_MODE` | `5` | Move Mode |
| `CM_BALANCE_STAND_MODE` | `6` | Balance Standing Mode |
| `CM_INIT` | `7` | Initialize |

#### MotionMode

| Enumeration values | Value | Description |
| --- | --- | --- |
| `MM_NULL` | `0` | Invalid value |
| `MM_RUNNING` | `1` | A stunt is in progress |
| `MM_REST` | `2` | Idle (no stunt in progress) |
| `MM_FORBID` | `3` | Stunts disabled (lab mode is off) |

#### MotionType

| Enumeration values | Value | Description |
| --- | --- | --- |
| `MT_NULL` | `0` | Invalid value |
| `MT_JUMP` | `1` | Jump. |
| `MT_FORWARD_JUMP` | `2` | Forward jump |
| `MT_BACK_FLIP` | `3` | Backflip |
| `MT_GREET` | `4` | Wave! |
| `MT_TWO_LEG_STAND` | `5` | Stand on two legs |
| `MT_FORBID` | `6` | Prohibited (high-performance mode is disabled) |
| `MT_UNKNOWN` | `7` | Unknown (no stunt in progress) |
| `MT_UNLOADING_SQUAT` | `8` | Crouch to unload |

## Accessing IMU and Attitude Data

| Functions | Type and content of return |
| --- | --- |
| `GetQuaternion()` | `std::array<float32_t, 4>`, quaternion `[w, x, y, z]` |
| `GetRPY()` | `std::array<float32_t, 3>` roll, pitch, and yaw in radians |
| `GetBodyAcc()` | `std::array<float32_t, 3>`, acceleration in the robot body frame, in m/s² |
| `GetBodyGyro()` | `std::array<float32_t, 3>`, angular velocity in the robot body frame (rad/s) |

## Retrieving Odometry Data {#retrieving-mileage-data}

| Functions | Type and content of return |
| --- | --- |
| `GetPosition()` | `std::array<float32_t, 3>`, position in the world frame (m) |
| `GetWorldVelocity()` | `std::array<float32_t, 3>`, velocity in the world frame (m/s) |
| `GetBodyVelocity()` | `std::array<float32_t, 3>`, velocity in the robot body frame (m/s) |

## Retrieving Motor and Joint Data {#access-to-electrical-and-joint-data}

| Data | Functions |
| --- | --- |
| Motor temperatures | `GetMotorTemp()` returns 16 motor temperature readings |
| Abduction/adduction joint angle, angular velocity, and torque | `GetLegAbadJoint()` / `GetLegAbadJointVel()` / `GetLegAbadJointTorque()` |
| Hip joint angle, angular velocity, and torque | `GetLegHipJoint()` / `GetLegHipJointVel()` / `GetLegHipJointTorque()` |
| Knee joint angle, angular velocity, and torque | `GetLegKneeJoint()` / `GetLegKneeJointVel()` / `GetLegKneeJointTorque()` |
| Foot joint angle, angular velocity, and torque | `GetLegFootJoint()` / `GetLegFootJointVel()` / `GetLegFootJointTorque()` |

Each joint query returns four values in a `std::array<float32_t, 4>`. The entries follow this leg order.

```text
[Left front leg, right front leg, left back leg, right back leg]
```

The SDK uses `abad`, `hip`, `knee`, and `foot` to identify the joints on each leg. It reports angles in rad, angular velocities in rad/s, and torques in N·m.

For example, `GetLegAbadJoint()[1]` and the LowLevel field `state.legs[LEG_FRONT_RIGHT].abad.p` both give the abduction angle of the robot’s front right leg (FR). [Look up the readings by leg](./joint-map.md#legs).

## Get Battery Information

| Field | Contents |
| --- | --- |
| Function Name | `GetBatteryInfo` |
| Function Prototype | `BatteryInfo GetBatteryInfo() const` |
| Function Overview | Read detailed battery status |
| Parameter | None |
| Return value | Battery current (`current`), error code (`error`), charge level (`power`), temperature (`temp`), and voltage (`volt`) |
| Notes | Check the `BatteryInfo` [field definitions](#batteryinfo-structure) for units and the hardware specifications for safety thresholds. |

### BatteryInfo Structure

| Field | Type | Description |
| --- | --- | --- |
| `current` | `float32_t` | Battery current (A) |
| `error` | `int32_t` | Battery error code |
| `power` | `int32_t` | Battery charge level (%) |
| `temp` | `float32_t` | Battery temperature (°C) |
| `volt` | `float32_t` | Battery voltage (V) |

## Use of Caution

- State queries read the latest cached report. Repeated calls may return the same report.
- Before using orientation, velocity, or joint data for control, check the connection, the age of the data, and whether the values are plausible.
- Sensors, wheel hub motors, and installed expansion hardware vary by model. Call `GetModel()` ([basic state queries](#access-to-basic-information)) before enabling model-specific features.
- Check motor temperatures, battery status, and fault reports before moving the robot and throughout operation.
