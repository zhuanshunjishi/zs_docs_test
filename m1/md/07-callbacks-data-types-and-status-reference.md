# M1 回调、数据类型与状态参考

[返回文档总览](../index.md) | [M1 SDK 控制流程](./05-sdk-control-flow-and-task-handling.md) | [M1 SDK 接口参考](./06-sdk-api-reference.md) | [示例程序与故障排查](./08-examples-and-troubleshooting.md)

## 回调模型

v1.0.1 在同一 [`DogHandler`](./06-sdk-api-reference.md#sdk-versions) 上分别注册两类回调。应用从 [`client.GetDogHandler()`](./sdk-version-compatibility.md#call-paths) 取得该对象，在 `Connect()` 之前完成注册。

| 回调接口 | 接收内容 | 注册函数 |
| --- | --- | --- |
| [`IDogDataCallback`](#idogdatacallback) | 传感器、机器人状态、故障、控制权事件、任务状态和充电桩上报 | [`dog->SetDataCallback()`](./06-03-data-reporting.md#回调设置) |
| [`IDogControlCallback`](#idogcontrolcallback) | 机器人对控制或配置命令的应答 | [`dog->SetControlCallback()`](./06-03-data-reporting.md#回调设置) |

连接状态由 [`client.SetConnectionStateHandler()`](./06-01-connection-and-device-info.md#connection-events) 单独通知。[发送结果、应答和任务状态](./05-sdk-control-flow-and-task-handling.md#调用结果的三个层次)分别对应通信过程的不同阶段。

<a id="threads"></a>

## 回调线程规则

SDK 在内部线程调用回调。连接事件在控制线程串行派发，Lowlevel 复合帧在接收线程派发。请把数据复制或校验与耗时处理分开。

- 不要执行长时间计算。
- 文件写入、数据库操作及网络请求交给工作线程。
- 不要在回调中调用同步 SDK 接口。
- 共享数据使用原子变量、互斥锁或线程安全队列保护。
- 不要从回调中抛出异常。
- 断开连接、退出任务及同步等待由应用线程处理。

<a id="idatacallback"></a>

## IDogDataCallback

以下为[数据回调接口](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp#L16-L71)的声明摘要。应用继承该类，按需覆盖成员。

::: details 展开数据回调声明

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

| 回调 | 触发方式 | 数据 |
| --- | --- | --- |
| `OnImuData` | 启用后接收 IMU 报告，[核对实际频率](./06-03-data-reporting.md#imu-reporting) | [`ImuData`](#imudata) |
| `OnLuxData` | 开启光强上报后固定 1 Hz 触发 | [`LuxData`](#luxdata) |
| `OnMcData` | 开启运动数据后固定 50 Hz 触发 | [`MotionData`](#motiondata) |
| `OnSpeedData` | 开启速度上报后按配置频率触发 | [`SpeedData`](#speeddata-和-jointstatedata) |
| `OnJointStateData` | 开启关节状态上报后触发 | [`JointStateData`](#speeddata-和-jointstatedata) |
| `OnRobotStateData` | 机器人主动上报，通常 1 Hz | [`RobotState`](#robotstate) |
| `OnFaultData` | 主动上报当前故障集合 | [`FaultDatas`](#故障数据) |
| `OnTaskStateData` | 任务状态变化时主动上报 | [`TaskStateInfo`](#任务状态) |
| `OnDockScanResult` | 扫描期间上报发现的充电桩 | [`DockScanResult`](#充电桩数据) |
| `OnDockConnectionResult` | 上报充电桩连接或断开的最终结果 | [`DockConnectionResult`](#充电桩数据) |
| `OnLowlevelStateData` | 低层会话期间接收关节与 IMU 复合帧 | [`LowlevelStateData`](#lowlevel-feedback) |

### 控制权事件

| 回调 | 含义 | 处理建议 |
| --- | --- | --- |
| `OnControlLost` | 当前 SDK 失去控制权 | 立即停止发送普通控制命令 |
| `OnControlAvailable` | 控制权重新可申请 | 由应用工作线程调用 [`TakeControl()`](./06-02-robot-control.md#takecontrol) |

`OnControlAvailable()` 通知应用可以申请控制权。提交申请后，在 [`OnTakeControlAck()`](#控制权应答结构) 中核对 `error_code`。

<a id="icontrolcallback"></a>

## IDogControlCallback

通过 [`dog->SetControlCallback()`](./06-03-data-reporting.md#回调设置) 注册。各应答参数以[控制回调声明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp#L77-L231)为准。

::: details 展开控制应答声明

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

### 应答回调分类

| 分类 | 回调 | 说明 |
| --- | --- | --- |
| 姿态命令 | `OnStandUp()`、`OnWalk()`、`OnLieDown()` 等 | 机器人已收到命令，动作完成看状态数据 |
| 速度和灯光 | `OnSpeed()`、`OnFrontLight()` 等 | 返回机器人确认的设置值 |
| 数据配置 | `OnImuConfig()`、`OnMcConfig()` 等 | 返回生效的配置 |
| 控制权 | `OnTakeControlAck()`、`OnReleaseControlAck()` | 根据 `error_code` 判断业务结果 |
| 相机 | `OnUpdateCameraBitrateAck()` | 返回相机实际码率 |
| 充电桩 | `OnDockScanConfig()`、`OnDockConnectionAck()`、`OnDockInfo()` | 分别返回扫描开关、连接或断开请求是否受理、充电桩信息 |
| 状态和任务 | `OnSwitchRemote()`、`OnStartRechargeTask()` 等 | 命令确认，任务过程看 `OnTaskStateData()` |
| 电源和 LED | `OnSetPeriphPower()`、`OnSetLedCommand()` 等 | 返回设备确认的通道或灯效 |

[连续运动接口](./06-02-robot-control.md#运动控制) `Move()`、`MoveVelocity()`、`Turn()`、`ControlHead()`、`HighLowStance()` 和 `PosMove()` 没有专用控制应答。按[同步或异步调用方式](./06-sdk-api-reference.md#command-results)检查发送结果，并结合[机器人状态](#robotstate)核对设备反馈。

## 基础类型

### TransportProtocol

| 枚举值 | 整数值 | 说明 |
| --- | ---: | --- |
| `WebSocket` | 0 | WebSocket 传输，使用端口 `8081` |
| `Udp` | 1 | UDP 传输，使用端口 `8082`；`SDKClient` 默认值 |

### DeviceInfo 和 DeviceType

```cpp
struct DeviceInfo {
    DeviceType device_type = DeviceType::UNKNOWN;
    std::string sn;
};
```

| `DeviceType` | 整数值 | 产品类型 |
| --- | ---: | --- |
| `UNKNOWN` | 0 | 未识别或尚未取得设备信息 |
| `M1` | 1 | 中狗轮足 |
| `M1F` | 2 | 中狗点足 |
| `M1_PRO` | 3 | 中狗轮足 Pro |
| `M1F_PRO` | 4 | 中狗点足 Pro |
| `M1_ULTRA` | 5 | 中狗轮足 Ultra |
| `M1F_ULTRA` | 6 | 中狗点足 Ultra |

`device_type` 来自连接握手，`sn` 为机器人序列号。连接成功前或断开后，类型可能为 `UNKNOWN`，序列号可能为空。 按 [`DeviceTypeName()` 输出](./06-sdk-api-reference.md#models)选择设备列。

## 传感器数据结构

### ImuData

```cpp
struct ImuData {
    float acc_x, acc_y, acc_z;
    float gyro_x, gyro_y, gyro_z;
    float quat_x, quat_y, quat_z, quat_w;
};
```

加速度单位为 m/s²，角速度单位为 rad/s。此结构体的四元数字段顺序为 `x, y, z, w`。

**四元数顺序**　单位姿态在 `ImuData` 的 `(x, y, z, w)` 中为 `(0, 0, 0, 1)`，在 [`MotionData::quat`](#motiondata) 的 `[w, x, y, z]` 中为 `[1, 0, 0, 0]`。转换前按字段重新排列。

### LuxData

```cpp
struct LuxData {
    float lux;
};
```

`lux` 为照度，单位为 lux。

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

| 字段 | 内容 | 单位 |
| --- | --- | --- |
| `quat` | 世界姿态四元数 `[w, x, y, z]` | — |
| `v_world` | 世界坐标系速度 `[x, y, z]` | m/s |
| `position` | 世界坐标系位置 `[x, y, z]` | m |
| `omega_world` | 世界坐标系角速度 | rad/s |
| `v_body` | 机体坐标系速度 | m/s |
| `omega_body` | 机体坐标系角速度 | rad/s |
| `time_stamp` | 数据时间戳 | ns |

### SpeedData 和 JointStateData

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

| 字段 | 含义 | 单位 |
| --- | --- | --- |
| `SpeedData::x` | 前后速度 | m/s |
| `SpeedData::y` | 左右平移速度 | m/s |
| `SpeedData::yaw` | 旋转角速度 | rad/s |
| `JointStateData::positions` | 关节位置 | rad |
| `JointStateData::velocities` | 关节速度 | rad/s |
| `JointStateData::efforts` | 关节力矩 | N·m |

`JointStateData` 的四个数组按照 `names` 的索引一一对应。

## Lowlevel 反馈与关节名称 {#lowlevel-feedback}

[低层会话](./09-lowlevel.md#joint-map)获准后，`dog->GetLowlevelMetadata()` 返回本次协商得到的 `joint_names` 和 `imu_names`。按名称建立索引映射，每次重新进入会话都要重新核对。

| 数据 | 读取方式 |
| --- | --- |
| `LowlevelStateData` | `sequence` 是 16 位帧序号。测量间隔时另行记录接收时间 |
| `joints` | 按 `joint_name` 识别关节，读取位置、速度、力矩、温度、电压、使能状态和错误码 |
| `imus` | 每项由 `imu_name` 和配套的 `ImuData` 组成 |

电池数据继续从 `RobotState::battery` 读取。首次收到有效复合帧时，用实际反馈的名称核对元数据，避免跨机型套用固定下标。

`joints[i]` 的位置、速度和力矩字段为 `position`、`velocity`、`effort`。诊断时一并读取 `temp`、`voltage`、`enable` 和 `error`。示例见[校验首帧](./09-lowlevel.md#joint-map)。

## RobotState

接收 `OnRobotStateData()` 后，先核对上报时间、`control_source`、两类急停和故障，再分别检查 `motion_status`（姿态）与 `machine_status`（整机工作状态）。`CTRL_SOURCE_SDK` 只说明当前来源类别，具体持权进程还需[核对控制权事件](./05-sdk-control-flow-and-task-handling.md#控制权机制)。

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

| 字段 | 含义 |
| --- | --- |
| `head_angle` | 头部角度 |
| `front_fill_light` / `back_fill_light` | 前后补光灯状态 |
| `auto_mode_light` | 是否启用自动补光 |
| `obstacle_avoidance` | 是否开启停障 |
| `charging_pile_connected` | 是否连接充电桩 |
| `speed_level` | 当前速度档位 |
| `software_emergency_status` | 软件急停状态 |
| `hardware_emergency_status` | 硬件急停状态 |
| `head_direction` | 当前头尾方向 |
| `motion_status` | 当前身体姿态或运动状态 |
| `machine_status` | 当前机器任务状态 |
| `battery` | 双电池数据 |
| `speed` | 当前实际速度：前后和平移单位为 m/s，旋转单位为 rad/s |
| `mile_data` | 累计里程，单位 m |
| `joint_temps` | 关节名称到温度的映射，单位 ℃ |
| `control_source` | 当前控制来源 |

[`motion_status`](#motionstatus) 描述身体姿态或运动状态，[`machine_status`](#machinestatus) 描述当前任务或工作状态。

`RobotState::speed` 的结构如下：

```cpp
struct Speed {
    double line;         // 前后速度，m/s
    double translation;  // 左右平移速度，m/s
    double angle;        // 旋转角速度，rad/s
};
```

## 电池数据

通过 `OnRobotStateData()` 获取 `RobotState::battery`。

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

字段末尾的 `1` 和 `2` 分别表示电池 1 和电池 2。电量为百分比，电压单位为 V，温度单位为 ℃，电流单位为 A。 先查看 `present1` 和 `present2`，再读取对应的电量和 `power_supply_status1/2`。电池缺席时，将该路显示为未安装。

### PowerSupplyStatus

| 枚举值 | 整数值 | 含义 |
| --- | ---: | --- |
| `UNKNOWN` | 0 | 未知 |
| `CHARGING` | 1 | 充电中 |
| `DISCHARGING` | 2 | 放电中 |
| `FULL` | 4 | 已充满 |

## 故障数据

通过 `OnFaultData()` 获取当前故障列表。

```cpp
struct FaultData {
    FaultCode code;
    FaultLevel level;
    std::string message;
};

using FaultDatas = std::vector<FaultData>;
```

### FaultCode 和 FaultLevel

设备故障使用 `FaultCode`（`int32_t`），SDK 调用失败见[错误码](./06-sdk-api-reference.md#errors)，任务失败见[业务错误码](#回充与离桩业务错误码)。

| `FaultLevel` | 整数值 | 含义 |
| --- | ---: | --- |
| `Unknown` | 0 | 未知级别 |
| `FatalError` | 1 | 致命错误 |
| `Error` | 2 | 错误 |
| `Warn` | 3 | 警告 |

### 当前故障集合如何更新 {#fault-snapshot}

[control.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L120-L130) 将一次 `OnFaultData()` 的参数作为当前故障集合处理。[data.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L121-L129) 收到空集合时直接返回，因此不能仅靠终端是否出现故障日志判断状态。

| 观察到的情况 | 应用如何处理 |
| --- | --- |
| 本次连接尚未收到故障回调 | 标记为“尚无快照” |
| 收到非空集合 | 用新集合更新活动故障，按需保存历史日志 |
| 收到空集合 | 清除上一份快照中的活动故障 |
| 连接中断 | 将缓存标为过期，恢复后重新获取状态 |

收到致命或错误级故障时，停止常规控制流程，按[当前模式与连接状态](./05-sdk-control-flow-and-task-handling.md#shutdown)处理并提示现场人员。

### 如何解析新旧故障码 {#fault-codes}

以 `FaultCode::ActuatorOffline` 为例，v0.2.3 的码值为 `1201`，v1.0.1 的码值为 `0x00121000`。新版按 `0x00CCLIII` 编码，其中 `CC = 0x12` 表示执行器类别，`L = 1` 表示错误，`III = 0x000` 是类别内索引。编码中的等级位为 0、1、2 时，依次表示警告、错误、致命错误。

以执行器离线为例，码内的错误等级位是 `1`，而 `FaultLevel::Error` 的枚举值是 `2`。应用应直接读取 `FaultData::level`，保存 SDK 版本、原始码值、故障等级和消息。迁移 `switch` 分支时，还要检查旧版 `PowerControlPowerLow` 和磁盘 I/O 相关的枚举项，这些名称已从新版移除。SDK 通信错误另见[会话和传输异常](./08-examples-and-troubleshooting.md#recovery-errors)。

按枚举名对应下列两个版本。旧日志保留原始码值和 SDK 版本。

<div class="m1-fault-list">

| 枚举项 | v1.0.1 | v0.2.3 | 含义 |
| --- | --- | --- | --- |
| `Unknown` | `0` | `0` | 未知故障 |
| `SystemOptNodeLifecycleError` | `0x00100000` | `1003` | 可选节点生命周期异常 |
| `MotionStateFallError` | `0x00100001` | `1004` | 机器人跌倒 |
| `SystemKeyNodeLifecycleError` | `0x00101000` | `1002` | 关键节点生命周期异常 |
| `SystemClockSanityError` | `0x00102000` | `1001` | 系统时钟异常 |
| `IMUDataNotUpdated` | `0x00111000` | `1102` | IMU 数据超时 |
| `IMUCrcError` | `0x00111001` | `1103` | IMU 校验错误 |
| `IMUConnectError` | `0x00112000` | `1101` | IMU 连接异常 |
| `ActuatorOverTempWarn` | `0x00120000` | `1210` | 执行器温度告警 |
| `ActuatorOffline` | `0x00121000` | `1201` | 执行器离线 |
| `ActuatorDisabled` | `0x00121001` | `1202` | 执行器未使能 |
| `ActuatorTimeout` | `0x00121002` | `1203` | 执行器控制超时 |
| `ActuatorOverVoltage` | `0x00121003` | `1205` | 执行器过压 |
| `ActuatorUndervolt` | `0x00121004` | `1206` | 执行器欠压 |
| `ActuatorOverCurrent` | `0x00121005` | `1207` | 执行器过流 |
| `ActuatorOverSpeed` | `0x00121006` | `1208` | 执行器超速 |
| `ActuatorOverheat` | `0x00121007` | `1209` | 执行器过热 |
| `ActuatorOverTempProtect` | `0x00121008` | `1211` | 执行器过温保护 |
| `ActuatorDCOverVoltage` | `0x00121009` | `1212` | 直流母线过压 |
| `ActuatorEncoderError` | `0x00122000` | `1204` | 执行器编码器异常 |
| `PowerControlOffline` | `0x00131000` | `1301` | 电源控制板离线 |
| `PowerControlPowerEmpty` | `0x00131001` | `1303` | 电量耗尽 |
| `CANBroken` | `0x00141000` | `1401` | CAN 总线通信异常 |

</div>

::: details 查看板卡诊断与标定故障
<div class="m1-fault-list">

| 枚举项 | v1.0.1 | v0.2.3 | 含义 |
| --- | --- | --- | --- |
| `SystemMcBoardMemoryUsageWarn` | `0x00150000` | `1504` | 运控板 · 内存使用率 |
| `SystemMcBoardCpuUsageWarn` | `0x00150001` | `1507` | 运控板 · CPU 使用率 |
| `SystemMcBoardCpuUsageDataUnavailable` | `0x00150002` | `1509` | 运控板 · CPU 使用率不可用 |
| `SystemMcBoardCpuCoreUsageDataUnavailable` | `0x00150003` | `1510` | 运控板 · 核使用率不可用 |
| `SystemMcBoardCpuTemperatureWarn` | `0x00150004` | `1511` | 运控板 · CPU 温度 |
| `SystemMcBoardCpuTemperatureDataUnavailable` | `0x00150005` | `1513` | 运控板 · CPU 温度不可用 |
| `SystemMcBoardCpuFrequencyLowWarn` | `0x00150006` | `1514` | 运控板 · CPU 频率过低 |
| `SystemMcBoardCpuFrequencyDataUnavailable` | `0x00150007` | `1516` | 运控板 · CPU 频率不可用 |
| `SystemAlgBoardMemoryUsageWarn` | `0x00150008` | `1520` | 算力板 · 内存使用率 |
| `SystemAlgBoardMemoryDataUnavailable` | `0x00150009` | `1522` | 算力板 · 内存数据不可用 |
| `SystemAlgBoardCpuUsageWarn` | `0x0015000A` | `1523` | 算力板 · CPU 使用率 |
| `SystemAlgBoardCpuUsageDataUnavailable` | `0x0015000B` | `1525` | 算力板 · CPU 使用率不可用 |
| `SystemAlgBoardCpuCoreUsageDataUnavailable` | `0x0015000C` | `1526` | 算力板 · 核使用率不可用 |
| `SystemAlgBoardCpuTemperatureWarn` | `0x0015000D` | `1527` | 算力板 · CPU 温度 |
| `SystemAlgBoardCpuTemperatureDataUnavailable` | `0x0015000E` | `1529` | 算力板 · CPU 温度不可用 |
| `SystemAlgBoardCpuFrequencyLowWarn` | `0x0015000F` | `1530` | 算力板 · CPU 频率过低 |
| `SystemAlgBoardCpuFrequencyDataUnavailable` | `0x00150010` | `1532` | 算力板 · CPU 频率不可用 |
| `SystemCalibrationFileMissing` | `0x00150011` | — | 标定文件缺失 |
| `SystemMcBoardMemoryUsageError` | `0x00151000` | `1505` | 运控板 · 内存使用率 |
| `SystemMcBoardMemoryDataUnavailable` | `0x00151001` | `1506` | 运控板 · 内存数据不可用 |
| `SystemMcBoardCpuUsageError` | `0x00151002` | `1508` | 运控板 · CPU 使用率 |
| `SystemMcBoardCpuTemperatureError` | `0x00151003` | `1512` | 运控板 · CPU 温度 |
| `SystemMcBoardCpuFrequencyLowError` | `0x00151004` | `1515` | 运控板 · CPU 频率过低 |
| `SystemAlgBoardMemoryUsageError` | `0x00151005` | `1521` | 算力板 · 内存使用率 |
| `SystemAlgBoardCpuUsageError` | `0x00151006` | `1524` | 算力板 · CPU 使用率 |
| `SystemAlgBoardCpuTemperatureError` | `0x00151007` | `1528` | 算力板 · CPU 温度 |
| `SystemAlgBoardCpuFrequencyLowError` | `0x00151008` | `1531` | 算力板 · CPU 频率过低 |

</div>
:::

::: details 仅在旧版中定义的 7 个枚举项
| 旧版枚举项 | v0.2.3 |
| --- | ---: |
| `PowerControlPowerLow` | `1302` |
| `SystemMcBoardDiskIoUsageWarn` | `1501` |
| `SystemMcBoardDiskIoUsageError` | `1502` |
| `SystemMcBoardDiskIoDataUnavailable` | `1503` |
| `SystemAlgBoardDiskIoUsageWarn` | `1517` |
| `SystemAlgBoardDiskIoUsageError` | `1518` |
| `SystemAlgBoardDiskIoDataUnavailable` | `1519` |
:::

[v0.2.3 类型定义](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/include/robot_sdk/sdk_type.hpp#L69-L133) · [v1.0.1 类型定义](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L75-L147)

## 关键状态枚举

### MotionStatus

| 枚举值 | 整数值 | 含义 |
| --- | ---: | --- |
| `MOTION_STATUS_UNKNOWN` | 0 | 未知 |
| `MOTION_STATUS_STAND_UP` | 1 | 站立过程中 |
| `MOTION_STATUS_WALK` | 2 | 可移动的站立状态 |
| `MOTION_STATUS_BALANCE_STAND` | 3 | 平衡站立 |
| `MOTION_STATUS_LIE_DOWN` | 4 | 卧倒 |
| `MOTION_STATUS_CRAWL` | 5 | 匍匐 |
| `MOTION_STATUS_CRAWL_WALK` | 6 | 匍匐行走 |
| `MOTION_STATUS_LOCKED` | 7 | 锁定 |
| `MOTION_STATUS_CLIMB` | 8 | 爬高台 |
| `MOTION_STATUS_STAIR` | 9 | 登阶 |
| `MOTION_STATUS_SLIM` | 10 | 瘦身过窄道 |
| `MOTION_STATUS_GAIT` | 11 | 精细步态 |
| `MOTION_STATUS_POS_CONTROL` | 13 | 位控 |
| `MOTION_STATUS_SK_WALK` | 14 | 同膝行走 |
| `MOTION_STATUS_SAND` | 15 | 沙地姿态 |

### MachineStatus

| 枚举值 | 整数值 | 含义 |
| --- | ---: | --- |
| `UNKNOWN` | 0 | 未知 |
| `IDLE` | 1 | 空闲 |
| `REMOTE` | 2 | 远程控制 |
| `OTA` | 3 | OTA 升级 |
| `RECHARGE` | 4 | 回充 |
| `MAPPING` | 5 | 建图 |
| `NAVIGATION` | 6 | 导航 |
| `SAFETY` | 7 | 安全保护 |
| `SELFTEST` | 8 | 自检 |
| `SOFT_SHUTDOWN` | 9 | 软关机 |
| `SILENCE` | 10 | 静音待机 |
| `FOLLOW` | 11 | 跟随 |
| `TRACK` | 12 | 跟踪 |
| `UNDOCK` | 13 | 离桩 |
| `DOCK_CALIBRATION` | 14 | 充电桩标定 |
| `ESTOP` | 15 | 急停 |
| `FALL` | 16 | 摔倒 |
| `LOCAL_REMOTE` | 17 | 本地遥控 |
| `LOW_LEVEL` | 18 | 低层控制 |

### 其他状态枚举

| 类型 | 枚举值 | 整数值 | 含义 |
| --- | --- | ---: | --- |
| `FillLightStatus` | `FILL_LIGHT_STATUS_UNKNOWN` | 0 | 未知 |
| `FillLightStatus` | `FILL_LIGHT_STATUS_ON` | 1 | 补光灯开启 |
| `FillLightStatus` | `FILL_LIGHT_STATUS_OFF` | 2 | 补光灯关闭 |
| `SpeedLevel` | `SPEED_LEVEL_UNKNOWN` | 0 | 未知档位 |
| `SpeedLevel` | `SPEED_LEVEL_SLOW` | 1 | 低速 |
| `SpeedLevel` | `SPEED_LEVEL_MEDIUM` | 2 | 中速 |
| `SpeedLevel` | `SPEED_LEVEL_HIGH` | 3 | 高速 |
| `EmergencyStatus` | `EMERGENCY_STATUS_UNKNOWN` | 0 | 未知 |
| `EmergencyStatus` | `EMERGENCY_STATUS_RECOVER` | 1 | 急停解除 |
| `EmergencyStatus` | `EMERGENCY_STATUS_STOP` | 2 | 急停触发 |
| `HeadDirection` | `HEAD_DIRECTION_UNKNOWN` | 0 | 未知方向 |
| `HeadDirection` | `HEAD_DIRECTION_HEAD` | 1 | 头部为前方 |
| `HeadDirection` | `HEAD_DIRECTION_TAIL` | 2 | 尾部为前方 |
| `CtrlSource` | `CTRL_SOURCE_UNKNOWN` | 0 | 未知控制来源 |
| `CtrlSource` | `CTRL_SOURCE_APP` | 1 | App 控制 |
| `CtrlSource` | `CTRL_SOURCE_SDK` | 2 | SDK 控制 |
| `CtrlSource` | `CTRL_SOURCE_OTHER` | 3 | 其他来源控制 |

## 任务状态

```cpp
struct TaskStateInfo {
    TaskType task_type;
    TaskStatus task_status;
    std::string phase;
    uint32_t error_code;
};
```

| 字段 | 含义 |
| --- | --- |
| `task_type` | 任务类型 |
| `task_status` | 任务状态 |
| `phase` | 可选的任务子阶段，可能为空 |
| `error_code` | `0` 表示成功，非 `0` 表示失败 |

回充阶段依次包括 `recharge_preparing`（准备）、`recharge_docking`（对准与入桩）、`recharge_charging`（充电）和 `recharge_completed`（充满后留桩）。离桩阶段包括 `undock_preparing`（准备）、`undock_undocking`（离桩中）和 `undock_completed`（离桩完成）。应用可用 `phase` 展示进度，并以 `task_status` 判断任务结果。

| 类型 | 枚举值 | 整数值 |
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

任务状态变化时通过 `OnTaskStateData()` 上报。回充和离桩的状态判断见[充电桩与任务](./06-04-dock-and-tasks.md#充电与离桩任务)。

### 回充与离桩业务错误码

收到 `task_status == TaskStatus::FAILURE` 时，按 `task_type` 查找 `TaskStateInfo::error_code`。回充（`RECHARGING`）的码值范围为 `0x11000`～`0x11FFF`，离桩（`UNDOCK`）为 `0x16000`～`0x16FFF`。排查时保留原始码值，并记录失败阶段 `phase`（如有）。接口调用返回的 `std::error_code` 见 [SDK 接口参考](./06-sdk-api-reference.md#通用参数和返回值)。

| 回充错误码 | 枚举 | 含义 |
| --- | --- | --- |
| `0x11000` | `ARC_UNKNOWN` | 未知回充异常 |
| `0x11001` | `ARC_CALIBRATION_FILE_INVALID` | 相机标定文件无效 |
| `0x11002` | `ARC_LOCALIZATION_CHECK_FAILED` | 感知模块未通过检查 |
| `0x11003` | `ARC_NAV_ALIGNMENT_CHECK_FAILED` | 对准模块未通过检查 |
| `0x11004` | `ARC_DOCK_START_TASK_FAILED` | 保留码，当前流程不上报 |
| `0x11005` | `ARC_STAND_UP_FAILED` | 机器人未能站起 |
| `0x11006` | `ARC_LOCALIZATION_START_FAILED` | 无法启动感知模块 |
| `0x11007` | `ARC_NAV_ALIGNMENT_START_FAILED` | 无法启动对准任务 |
| `0x11008` | `ARC_NAV_ALIGNMENT_FAILED` | 入桩过程中对准失败 |
| `0x11009` | `ARC_DOCK_CONTACT_FAILED` | 未能确认与充电桩接触 |
| `0x1100A` | `ARC_DOCK_CHARGING_START_FAILED` | 充电桩未能开始充电 |
| `0x1100B` | `ARC_CHARGING_STATE_LOST` | 未能继续接收充电状态 |
| `0x1100C` | `ARC_CHARGING_DOCK_FAULT` | 充电期间桩端报故障 |
| `0x1100D` | `ARC_CHARGING_STATE_INVALID` | 收到异常的充电状态 |
| `0x1100E` | `ARC_CHARGING_BATTERY_STATE_LOST` | 未能继续接收电池状态 |
| `0x1100F` | `ARC_DOCK_COMMAND_ACK_FAILED` | 充电桩命令应答失败 |
| `0x11010` | `ARC_LOCALIZATION_RUNTIME_IMAGE_INVALID` | 感知期间收到无效图像 |
| `0x11011` | `ARC_LOCALIZATION_RUNTIME_TARGET_TAG_TIMEOUT` | 等待目标 AprilTag 超时 |
| `0x11012` | `ARC_LOCALIZATION_RUNTIME_TAG_POSE_FAILED` | 无法计算 AprilTag 位姿 |
| `0x11013` | `ARC_LOCALIZATION_RUNTIME_DOCK_POSE_FAILED` | 无法计算充电桩位姿 |
| `0x11014` | `ARC_LOCALIZATION_RUNTIME_UNKNOWN` | 感知期间发生未知错误 |
| `0x11015` | `ARC_LOCALIZATION_RUNTIME_DUPLICATE_TARGET_TAG` | 检测到重复的目标 AprilTag |
| `0x11016` | `ARC_NAV_ALIGNMENT_STOP_FAILED` | 重试接触时未能停止对准 |

| 离桩错误码 | 枚举 | 含义 |
| --- | --- | --- |
| `0x16000` | `UNDOCK_UNKNOWN` | 未知离桩异常 |
| `0x16001` | `UNDOCK_STAND_UP_FAILED` | 离桩前未能站起 |
| `0x16002` | `UNDOCK_STOP_CHARGING_FAILED` | 无法停止充电 |
| `0x16003` | `UNDOCK_LOCALIZATION_START_FAILED` | 无法启动离桩感知 |
| `0x16004` | `UNDOCK_NAV_ALIGNMENT_START_FAILED` | 无法启动离桩对准任务 |
| `0x16005` | `UNDOCK_NAV_ALIGNMENT_FAILED` | 离桩过程中对准失败 |
| `0x16006` | `UNDOCK_CALIBRATION_FILE_INVALID` | 相机标定文件无效 |
| `0x16007` | `UNDOCK_FILL_LIGHT_FAILED` | 无法操作补光灯 |
| `0x16008` | `UNDOCK_LOCALIZATION_QR_NOT_DETECT` | 未检测到二维码 |
| `0x16009` | `UNDOCK_LOCALIZATION_CHECK_FAILED` | 感知模块未通过通信检查 |
| `0x1600A` | `UNDOCK_NAV_ALIGNMENT_CHECK_FAILED` | 对准模块未通过通信检查 |
| `0x1600B` | `UNDOCK_LOCALIZATION_RUNTIME_IMAGE_INVALID` | 离桩感知期间收到无效图像 |
| `0x1600C` | `UNDOCK_LOCALIZATION_RUNTIME_TAG_POSE_FAILED` | 无法计算 AprilTag 位姿 |
| `0x1600D` | `UNDOCK_LOCALIZATION_RUNTIME_DOCK_POSE_FAILED` | 无法计算充电桩位姿 |
| `0x1600E` | `UNDOCK_LOCALIZATION_RUNTIME_UNKNOWN` | 离桩感知期间发生未知错误 |
| `0x1600F` | `UNDOCK_LOCALIZATION_RUNTIME_DUPLICATE_TARGET_TAG` | 检测到重复的目标 AprilTag |
| `0x16010` | `UNDOCK_DETECT_OBSTACLE_FAILED` | 检测到障碍物，离桩失败 |

见 [GitHub 业务错误码表](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_errorcode_zh.md)。

## 充电桩数据

| 类型 | 字段 | 用途 |
| --- | --- | --- |
| `DockScanDevice` | `name`、`address`、`rssi`、`connectable`、`service_uuids` | 扫描到的设备名称、BLE 地址、信号强度、可连接标记和服务列表 |
| `DockScanResult` | `code`、`accepted`、`scan_active`、`devices`、`updated_at_ms` | 扫描状态和设备列表，由 `OnDockScanResult()` 上报 |
| `DockConnectConfig` | `address` | 目标充电桩的 BLE MAC 地址 |
| `DockConnectionAck` | `code`、`accepted`、`error_code`、`error_message` | 连接或断开请求的受理结果，由 `OnDockConnectionAck()` 返回 |
| `DockConnectionResult` | `code`、`success`、`error_code` | 连接或断开的最终结果，由 `OnDockConnectionResult()` 上报 |
| `DockInfo` | `code`、`ble_address`、`name`、`dock_sn`、`dock_version`、`error_code`、`error_message` | 查询结果、充电桩标识和错误信息 |
| `DockInfo` | `dock_connected`、`has_contact`、`charging_active` | BLE 连接、机械接触和正在充电的状态 |
| `DockInfo` | `light_switch_status`、`fill_light_brightness`、`auto_fill_light_enabled` | 补光灯开关、亮度和自动补光状态 |

`OnDockInfo()` 可在主动查询后返回，也可能在充电桩状态变化时触发。字段类型见[官方头文件](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp)，调用顺序见[充电桩配对流程](./06-04-dock-and-tasks.md#充电桩配对)。

## 外设与 LED 枚举

| 类型 | 枚举值 | 整数值 | 含义 |
| --- | --- | ---: | --- |
| `PeripheralPower` | `UNKNOWN` | 0 | 未知电源通道 |
| `PeripheralPower` | `M1_48V` | 1 | 48 V 电源通道 |
| `PeripheralPower` | `M1_24V` | 2 | 24 V 电源通道 |
| `PeripheralPower` | `M1_12V` | 3 | 12 V 电源通道 |
| `LedId` | `UNKNOWN` | 0 | 未知灯分组 |
| `LedId` | `ALL` | 1 | 全部状态 LED |
| `LedId` | `FRONT` | 2 | 前部状态 LED |
| `LedId` | `BACK` | 3 | 后部状态 LED |
| `LedEffect` | `UNKNOWN` | 0 | 未知灯效 |
| `LedEffect` | `OFF` | 1 | 关闭 |
| `LedEffect` | `ON` | 2 | 常亮 |
| `LedEffect` | `BREATH` | 3 | 呼吸 |
| `LedEffect` | `BLINK` | 4 | 闪烁 |
| `LedEffect` | `BLINK_TRANSIENT` | 5 | 瞬态闪烁 |

`LedColor` 的 `r/g/b/a` 通道范围均为 0 至 255。`LedCommand` 和 `LedCommandAck` 包含 `id`、`effect`、`color`、`duration_ms`；其中 `duration_ms` 的单位为 ms，表示灯效周期或闪烁间隔。调用方式见 [`SetLedCommand()`](./06-05-peripherals-and-camera.md#setledcommand)。

## 命令与应答结构

| 类型 | 主要字段 | 说明 |
| --- | --- | --- |
| `CameraBitrateCmd` / `CameraBitrateAck` | `camera_name`、`camera_bps` | 相机名称和码率，码率单位 bit/s |
| `PowerCtrlCfg` / `PowerCtrlAck` | `power`、`enable` | 电源通道和开关状态 |
| `PosControlCmd` | `x/y/z`、`roll/pitch/yaw` | 位置单位 m，姿态角单位 rad |
| `LedAutoModeAck` | `auto_mode` | `true` 为自动模式，`false` 为手动模式 |

## 控制权应答结构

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

[`TakeControl()`](./06-02-robot-control.md#takecontrol) 的申请结果由 `OnTakeControlAck()` 返回，[`ReleaseControl()`](./06-02-robot-control.md#releasecontrol) 的释放结果由 `OnReleaseControlAck()` 返回。两者均以 `ack.error_code == 0` 表示成功，失败时读取 `ack.reason`。

## 注册回调示例

以下示例只记录状态，供应用线程读取。连接前调用 `auto monitor = registerMonitor(client);`，在应用线程用 `auto status = monitor->read();` 取快照。

- `last_state` 为空时，当前连接尚无有效状态帧。分别检查软件和硬件急停，`UNKNOWN` 表示状态未知。
- `fault_count` 为空表示还没有故障快照。数值为 `0` 表示收到过空集合。
- `request_granted` 仅记录本次主动申请的结果。释放应答到达、失权或连接中断时清除该标记。申请或释放失败时，仍需核对结果。实际控制还要检查状态时效、工作模式和[控制权交接](./06-02-robot-control.md#handoff)。

::: details 完整的状态记录与回调注册代码（C++17）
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
