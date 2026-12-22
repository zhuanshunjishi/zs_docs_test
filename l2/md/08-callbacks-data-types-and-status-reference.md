# L2 回调、数据类型与状态

[返回文档总览](../index.md) | [SDK 接口参考](./07-sdk-api-reference.md) | [L2 SDK 控制流程](./09-control-ownership-tasks-and-peripherals.md)

## 回调模型

v1.0.1 中，四足处理器通过数据回调和控制应答两类接口报告结果。两类接口可由同一个对象实现。[连接状态事件](./07-01-connection-and-device-info.md#connection-events)单独注册在 `SDKClient` 上。旧工程请对照[回调注册变化](./sdk-version-compatibility.md#callback-migration)。

| 基类 | 用途 | 注册接口 |
| --- | --- | --- |
| [`IDogDataCallback`](#idogdatacallback) | 机器人状态、传感器、故障、控制权事件和任务状态 | [`SetDataCallback()`](./07-03-data-reporting.md#回调注册) |
| [`IDogControlCallback`](#idogcontrolcallback) | 控制命令、配置命令和任务命令应答 | [`SetControlCallback()`](./07-03-data-reporting.md#回调注册) |
| [`ConnectionStateHandler`](./07-01-connection-and-device-info.md#connection-events) | 连接状态变化、恢复进度与失败原因 | `client.SetConnectionStateHandler()` |

建议在 [`Connect()`](./07-01-connection-and-device-info.md#connect) 前注册回调，并使用 `std::shared_ptr` 保持对象生命周期。

## 回调线程要求

常规四足数据与控制回调运行在传输 I/O 线程上。连接事件由 SDK 现有控制线程串行派发，Lowlevel 复合状态由独立接收线程派发。回调返回前，将后续处理所需的数据复制到线程安全队列。

1. **保持轻量。** 回调中只做数据复制、校验、轻量状态更新或消息入队。文件读写、数据库操作和复杂计算交给应用工作线程。
2. **禁止同步 SDK 调用。** 将 [`Connect(..., true)`](./07-01-connection-and-device-info.md#connect)、[`Disconnect(true)`](./07-01-connection-and-device-info.md#disconnect) 或 [`timeout_ms > 0`](./07-sdk-api-reference.md#通用参数和返回值) 的命令交给应用工作线程。同步调用依赖 SDK I/O 线程处理后续事件，会阻塞该线程并可能超时。
3. **保护共享数据。** 回调与应用线程并发运行。用原子变量、互斥锁或线程安全队列防止数据竞争，避免长时间等待锁。
4. **在回调内部处理异常。** 不得让异常越过回调边界。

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

### 数据回调与触发条件 {#data-events}

| 回调 | 触发方式 |
| --- | --- |
| `OnRobotStateData()` | 主动上报，约 1 Hz |
| [`OnFaultData()`](#fault-snapshot) | 上报当前故障集合，收到空集合时清除历史故障记录中的活动标记 |
| `OnImuData()` | 开启 IMU 后上报。见[如何核对 IMU 上报频率](./07-03-data-reporting.md#imu-reporting) |
| `OnLuxData()` | 通用回调。L2 [能力表](./07-sdk-api-reference.md#接口能力表)中 `SetLuxConfig()` 为不支持 |
| `OnMcData()` | 调用 [`SetMcConfig(true)`](./07-03-data-reporting.md#数据上报配置) 后约 50 Hz |
| `OnSpeedData()` | 调用 [`SetSpeedReportConfig()`](./07-03-data-reporting.md#数据上报配置) 后按配置频率上报 |
| `OnJointStateData()` | 调用 [`SetJointStateConfig(true)`](./07-03-data-reporting.md#数据上报配置) 后上报 |
| `OnControlLost()` | SDK 失去控制权 |
| `OnControlAvailable()` | 控制权重新可申请 |
| `OnTaskStateData()` | 任务状态改变 |
| `OnDockScanResult()` | 扫描期间上报发现的充电桩 |
| `OnDockConnectionResult()` | 充电桩连接或断开操作完成时上报终态 |
| [`OnLowlevelStateData()`](#lowlevel-feedback) | Lowlevel 会话中的关节与 IMU 复合状态 |

<a id="icontrolcallback"></a>

## IDogControlCallback

控制应答回调报告机器人对命令的响应。以申请控制权为例，收到 `OnTakeControlAck()` 后还需检查应答中的 `error_code`。以站立为例，收到 `OnStandUp()` 后还需核对机器人上报的运动状态。参见[控制权申请与结果判断](./09-control-ownership-tasks-and-peripherals.md#takecontrol)。

| 类别 | 回调 |
| --- | --- |
| 安全与姿态 | `OnSoftEmergencyStop()`、`OnStandUp()`、`OnWalk()`、`OnBalanceStandUp()`、`OnLieDown()`、`OnStair()`、`OnCrawl()`、`OnCrawlWalk()`、`OnClimb()`、`OnGait()`、`OnPosControl()`、`OnLocked()` |
| 速度和灯光 | `OnSpeed()`、`OnFrontLight()`、`OnAutoModeLight()` |
| 数据配置 | `OnLuxConfig()`、`OnImuConfig()`、`OnMcConfig()`、`OnSpeedReportConfig()`、`OnJointStateConfig()` |
| 控制权 | [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol)、[`OnReleaseControlAck()`](./09-control-ownership-tasks-and-peripherals.md#releasecontrol) |
| 相机 | `OnUpdateCameraBitrateAck()` |
| 状态切换 | `OnSwitchRemote()`、`OnSwitchIdle()` |
| [充电桩配对](./07-04-dock-and-tasks.md#通过-sdk-配对) | `OnDockScanConfig(bool on)`、`OnDockConnectionAck(const DockConnectionAck& ack)`、`OnDockInfo(const DockInfo& info)` |
| 充电任务 | `OnStartRechargeTask()`、`OnStopRechargeTask()`、`OnStartUnDockTask()`、`OnStopUnDockTask()` |
| [外设电源](./07-05-peripherals-and-camera.md#外设供电控制) | `OnSetPeriphPower()` 回显请求，`OnGetPeriphPower()` 返回查询状态 |
| LED | `OnSetLedAutoMode()`、`OnGetLedAutoMode()`、`OnSetLedCommand()` |

头文件还定义了若干与不开放接口对应的应答函数。调用不开放接口时，SDK 在本地返回 [`Errc::UnsupportedDeviceOperation`](./07-sdk-api-reference.md#通用参数和返回值)，不会收到机器人应答。

## DeviceInfo

```cpp
struct DeviceInfo {
    DeviceType device_type = DeviceType::UNKNOWN;
    std::string sn;
};
```

| 产品 | [`DeviceType` 枚举](./07-sdk-api-reference.md#l2-系列设备类型) | `DeviceTypeName()` 输出 |
| --- | --- | --- |
| L2 | `L2F` | `L2F` |
| L2-W | `L2` | `L2` |
| L2-W Ultra | `L2_ULTRA` | `L2-Ultra` |

连接成功前、断开后或握手未返回类型时，`device_type` 为 `UNKNOWN`。

## 传感器与运动数据

### ImuData

```cpp
struct ImuData {
    float acc_x, acc_y, acc_z;
    float gyro_x, gyro_y, gyro_z;
    float quat_x, quat_y, quat_z, quat_w;
};
```

`ImuData` 包含三轴加速度、三轴角速度和姿态四元数。记录接收时间，按分量名称与目标库的顺序转换。两种结构体中的单位四元数示例如下。

| 数据来源 | 读取顺序 | 单位四元数示例 |
| --- | --- | --- |
| `ImuData` 命名字段 | `quat_x, quat_y, quat_z, quat_w` | `0, 0, 0, 1` |
| `MotionData::quat[4]` 数组 | `w, x, y, z` | `1, 0, 0, 0` |

若目标接口要求 `w, x, y, z`，从 IMU 读取时依次取 `quat_w`、`quat_x`、`quat_y`、`quat_z`。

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

| 字段 | 含义 |
| --- | --- |
| `quat` | 姿态四元数，顺序为 w、x、y、z |
| `v_world` | 世界坐标系线速度，m/s |
| `position` | 世界坐标系位置，m |
| `omega_world` | 世界坐标系角速度，rad/s |
| `v_body` | 机体坐标系线速度，m/s |
| `omega_body` | 机体坐标系角速度，rad/s |
| `time_stamp` | 纳秒时间戳 |

### SpeedData 与 JointStateData

[`OnSpeedData()`](#data-events) 收到的 `SpeedData` 包含前后速度 `x`、左右速度 `y`（单位均为 m/s）和旋转角速度 `yaw`（rad/s）。[`OnJointStateData()`](#data-events) 收到的 `JointStateData` 用同一索引关联关节名称、位置、速度和力矩。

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

处理关节数据前检查四个数组长度是否一致。不要假设固定关节数量，应按 `names` 建立名称到索引的映射。

## RobotState

每次触发 [`OnRobotStateData()`](#data-events)，应用都会收到一份 `RobotState`。例如，排查「连接成功但控制无效」时，先看 [`control_source`](#控制来源与急停) 确认当前控制来源，再分别检查 [`motion_status`](#运动状态) 和 [`machine_status`](#机器状态) 对应的运动姿态与业务状态。

| 字段 | 含义 |
| --- | --- |
| `head_angle` | 头部角度 |
| `front_fill_light` | 前补光灯状态 |
| `auto_mode_light` | 自动补光模式 |
| `charging_pile_connected` | 是否连接充电桩 |
| `speed_level` | 当前速度档位 |
| [`software_emergency_status`](#控制来源与急停) | 软件急停状态 |
| [`hardware_emergency_status`](#控制来源与急停) | 硬急停状态 |
| [`motion_status`](#运动状态) | 当前运动姿态 |
| [`machine_status`](#机器状态) | 当前机器业务状态 |
| `battery` | 电池状态 |
| `speed` | 当前速度 |
| `mile_data` | 累计里程 |
| `joint_temps` | 关节名称到温度的映射 |
| [`control_source`](#控制来源与急停) | 当前控制来源 |

结构体中还包含通用状态字段。应用只应使用当前设备实际上报且业务需要的字段，不应把未变化字段当作硬件故障。

### 电池状态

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

先检查对应的在位字段，再读取同一编号的数据。`power_supply_status1` 与 `power_supply_status2` 的取值包括 `UNKNOWN`、`CHARGING`、`DISCHARGING` 和 `FULL`。

| 在位条件 | 电量与电压 | 温度与电流 | 供电状态 |
| --- | --- | --- | --- |
| `present1 == true` | `power1`、`voltage1` | `temperature1`、`current1` | `power_supply_status1` |
| `present2 == true` | `power2`、`voltage2` | `temperature2`、`current2` | `power_supply_status2` |

### 运动状态

常用 `MotionStatus`：

| 枚举 | 含义 |
| --- | --- |
| `MOTION_STATUS_UNKNOWN` | 未知 |
| `MOTION_STATUS_STAND_UP` | 站立过程 |
| `MOTION_STATUS_WALK` | 站立完成，可移动 |
| `MOTION_STATUS_BALANCE_STAND` | 平衡站立 |
| `MOTION_STATUS_LIE_DOWN` | 卧倒 |
| `MOTION_STATUS_CRAWL` | 匍匐 |
| `MOTION_STATUS_CRAWL_WALK` | 匍匐行走 |
| `MOTION_STATUS_LOCKED` | 锁定 |
| `MOTION_STATUS_CLIMB` | 爬高台 |
| `MOTION_STATUS_STAIR` | 登阶 |
| `MOTION_STATUS_GAIT` | 精细步态，轮足设备类型可用 |
| `MOTION_STATUS_POS_CONTROL` | 位置控制 |

枚举中可能存在当前设备不开放的状态值，应用不应通过强制写入状态来绕过接口能力检查。

### 机器状态

| `MachineStatus` | 含义 |
| --- | --- |
| `UNKNOWN` | 未知 |
| `IDLE` | 空闲 |
| `REMOTE` | 远程控制 |
| `OTA` | 系统升级 |
| `RECHARGE` | 回充或充电任务 |
| `MAPPING` | 建图 |
| `NAVIGATION` | 导航 |
| `SAFETY` | 安全状态 |
| `SELFTEST` | 自检 |
| `SOFT_SHUTDOWN` | 软件关机 |
| `SILENCE` | 静默待机 |
| `FOLLOW` | 跟随 |
| `TRACK` | 目标跟踪 |
| `UNDOCK` | 离桩 |
| `DOCK_CALIBRATION` | 充电桩标定 |
| `ESTOP` | 急停 |
| `FALL` | 摔倒 |
| `LOCAL_REMOTE` | 本地遥控 |
| `LOW_LEVEL` | 低层控制状态 |

### 控制来源与急停

| 类型 | 枚举 | 含义 |
| --- | --- | --- |
| `CtrlSource` | `CTRL_SOURCE_UNKNOWN` | 未知 |
| `CtrlSource` | `CTRL_SOURCE_APP` | App 控制 |
| `CtrlSource` | `CTRL_SOURCE_SDK` | 控制来源为 SDK。具体进程的持权情况见[控制权规则](./09-control-ownership-tasks-and-peripherals.md#控制权规则) |
| `CtrlSource` | `CTRL_SOURCE_OTHER` | 其他控制来源 |
| `EmergencyStatus` | `EMERGENCY_STATUS_UNKNOWN` | 未知 |
| `EmergencyStatus` | `EMERGENCY_STATUS_RECOVER` | 急停解除 |
| `EmergencyStatus` | `EMERGENCY_STATUS_STOP` | 急停触发 |

## Lowlevel 反馈与关节名称 {#lowlevel-feedback}

[低层会话](./07-02-robot-control.md#lowlevel)获准后，`dog->GetLowlevelMetadata()` 返回本次协商得到的 `joint_names` 和 `imu_names`。按名称建立索引映射，每次重新进入会话都要重新核对。

| 数据 | 读取方式 |
| --- | --- |
| `LowlevelStateData` | `sequence` 是 16 位帧序号。测量间隔时另行记录接收时间 |
| `joints` | 按 `joint_name` 识别关节，读取位置、速度、力矩、温度、电压、使能状态和错误码 |
| `imus` | 每项由 `imu_name` 和配套的 `ImuData` 组成 |

电池数据继续从 `RobotState::battery` 读取。首次收到有效复合帧时，用实际反馈的名称核对元数据，避免跨机型套用固定下标。

## 任务状态

```cpp
struct TaskStateInfo {
    TaskType task_type;
    TaskStatus task_status;
    std::string phase;
    uint32_t error_code;
};
```

| 类型 | 枚举 |
| --- | --- |
| `TaskType` | `SCAN_QR`、`MAPPING`、`NAV`、`RECHARGING`、`UNDOCK`、`UWB_FOLLOW`、`VISUAL_TRACK` |
| `TaskStatus` | `STARTING`、`RUNNING`、`SUCCESS`、`FAILURE`、`STOPPED` |

先核对 `task_type`，再按 `task_status` 判断结果。`phase` 可为空，仅用于展示进度。`RECHARGING` 在充电期间可以保持 `RUNNING`，`UNDOCK` 正常完成时返回 `SUCCESS`。失败时记录 `error_code`。参见[两种任务的完成条件](./07-04-dock-and-tasks.md#task-outcomes)。

## 故障信息

```cpp
struct FaultData {
    FaultCode code;
    FaultLevel level;
    std::string message;
};
using FaultDatas = std::vector<FaultData>;
```

`FaultLevel` 的枚举值为 `Unknown = 0`、`FatalError = 1`、`Error = 2` 和 `Warn = 3`。故障码涵盖机器人状态、传感器、执行器、电源、CAN 通信和系统资源。详见 [v1.0.1 类型定义](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L75)。

### 当前故障集合如何更新 {#fault-snapshot}

[control.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L120-L130) 将一次 `OnFaultData()` 的参数作为当前故障集合处理。[data.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L121-L129) 收到空集合时直接返回，因此不能仅靠终端是否出现故障日志判断状态。

| 观察到的情况 | 应用如何处理 |
| --- | --- |
| 本次连接尚未收到故障回调 | 标记为“尚无快照” |
| 收到非空集合 | 用新集合更新活动故障，按需保存历史日志 |
| 收到空集合 | 清除上一份快照中的活动故障 |
| 连接中断 | 将缓存标为过期，恢复后重新获取状态 |

收到致命或错误级故障时，停止常规控制流程，按[当前模式与连接状态](./09-control-ownership-tasks-and-peripherals.md#退出和异常处理)处理并提示现场人员。

### 如何解析新旧故障码 {#fault-codes}

以 `FaultCode::ActuatorOffline` 为例，v0.2.3 的码值为 `1201`，v1.0.1 的码值为 `0x00121000`。新版按 `0x00CCLIII` 编码，其中 `CC = 0x12` 表示执行器类别，`L = 1` 表示错误，`III = 0x000` 是类别内索引。编码中的等级位为 0、1、2 时，依次表示警告、错误、致命错误。

以执行器离线为例，码内的错误等级位是 `1`，而 `FaultLevel::Error` 的枚举值是 `2`。应用应直接读取 `FaultData::level`，保存 SDK 版本、原始码值、故障等级和消息。迁移 `switch` 分支时，还要检查旧版 `PowerControlPowerLow` 和磁盘 I/O 相关的枚举项，这些名称已从新版移除。SDK 通信错误另见[会话和传输异常](./10-examples-and-troubleshooting.md#recovery-errors)。

## 回调实现示例

以下示例只记录状态，供应用线程读取。连接前调用 `auto monitor = registerMonitor(client);`，在应用线程用 `auto status = monitor->read();` 取快照。

- `last_state` 为空时，当前连接尚无有效状态帧。分别检查软件和硬件急停，`UNKNOWN` 表示状态未知。
- `fault_count` 为空表示还没有故障快照。数值为 `0` 表示收到过空集合。
- `request_granted` 仅记录本次主动申请的结果。释放应答到达、失权或连接中断时清除该标记。申请或释放失败时，仍需核对结果。实际控制还要检查状态时效、工作模式和[控制权交接](./07-02-robot-control.md#handoff)。

::: details 展开 C++ 示例源码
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
