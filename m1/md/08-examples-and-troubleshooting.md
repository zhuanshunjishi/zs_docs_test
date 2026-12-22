# M1 示例程序与故障排查

[返回文档总览](../index.md) | [M1 SDK 快速开始](./04-sdk-quickstart.md) | [M1 SDK 控制流程](./05-sdk-control-flow-and-task-handling.md) | [M1 SDK 接口参考](./06-sdk-api-reference.md)

## 示例程序目录

下表列出 [Robot SDK v1.0.1](./downloads.md#repositories) 中适用于四足开发的 13 个示例。首次接入只运行 `quick_start`。其他示例可能修改上报、灯光、控制权或运动状态。

| 文件 | 主要内容 |
| --- | --- |
| [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) | 只读检查连接、版本和首帧机器人状态 |
| [`data.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp) | 临时更改上报配置并读取数据 |
| [`control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp) | 综合控制、状态读取、补光灯、停障和急停 |
| [`async.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/async.cpp) | 异步连接，工作线程周期切换前补光灯 |
| [`sync.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp) | 同步发送前后补光灯命令并检查发送结果 |
| [`manual_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp) | 零速度测试命令的发送回调报错时由应用线程重连 |
| [`auto_reconnect.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/auto_reconnect.cpp) | 启用传输重连，轮询状态并发送零速度测试命令 |
| [`take_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/take_control.cpp) | 观察失权、可申请通知和申请应答，见[交接过程](#take-control-sample) |
| [`camera_bitrate.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/camera_bitrate.cpp) | 设置前后相机码率 |
| [`recharge.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/recharge.cpp) | 回充和离桩任务 |
| [`led.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/led.cpp) | LED 自动模式、手动模式和灯效 |
| [`dock_pairing.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dock_pairing.cpp) | 扫描、选择、连接、查询和断开充电桩 |
| [`dog_lowlevel_control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp) | 驱动四个指定的轮端关节，先查[机型与关节名](#dog-lowlevel) |

## 运行约定

示例的编译和首次运行步骤见 [M1 SDK 快速开始](./04-sdk-quickstart.md#编译官方示例)。

已按快速开始设置 `SDK_ROOT` 和 `ROBOT_IP` 时，在同一终端编译需要的目标。例如，以下命令仅编译 `data`。执行其他示例前，将目标名称替换为上表中去掉 `.cpp` 的文件名。

```bash
cd "$SDK_ROOT/example/build"
cmake --build . --target data
```

多数示例都使用相同的参数格式：

```text
<程序名> <机器人 IP> <端口>
```

交互示例按各自终端提示操作。建议先做[只读检查](#首次连接示例)，再核对订阅与灯光，最后按现场测试计划验证控制权和运动。退出步骤见[程序退出处理](#程序退出处理)。

## 首次连接示例

`quick_start.cpp` 先通过 `client.GetDogHandler()` 在 `DogHandler` 上[注册数据回调](./06-03-data-reporting.md#回调设置)，再调用 [`Connect(..., true)`](./06-01-connection-and-device-info.md#connect) 等待握手。连接成功后，程序打印[版本和设备信息](./06-01-connection-and-device-info.md#版本和设备信息)，并最多等待 5 秒接收 `OnRobotStateData()` 的首帧上报。

如果已看到 `[OK] Connected`，随后出现 `[WARN] Connected, but no robot state was received in 5 seconds`，说明握手成功，但程序在等待期内没有收到首帧状态。此时检查[数据回调和状态上报](#没有收到传感器数据)。程序结束时会调用 [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect)。 对照[终端输出与退出码](./04-sdk-quickstart.md#first-run)判断结果。

## data.cpp：读取状态

`data.cpp` 用于验证连接和各类数据上报。程序先注册数据与控制回调，再异步连接机器人，并输出 SDK 版本和协议版本。

检查内容：

1. 异步 [`Connect()`](./06-01-connection-and-device-info.md#connect) 的结果回调是否报告成功，[`GetConnectionState()`](./06-01-connection-and-device-info.md#getconnectionstate) 是否返回 `CONNECTED`。
2. 在 `OnRobotStateData()` 中核对[机器人状态](./07-callbacks-data-types-and-status-reference.md#robotstate)，在 `OnFaultData()` 中检查[故障码、级别和消息](./07-callbacks-data-types-and-status-reference.md#故障数据)。空列表表示本次上报的故障集合为空。
3. 按[数据上报配置](./06-03-data-reporting.md#数据上报配置)逐项开启、接收和关闭 IMU、光强、运动、速度与关节状态上报。
4. 将配置应答中的实际设置与应用请求值逐项比较。

`data.cpp` 传入 `SetImuConfig(200)`，仅表示示例的请求值。对比[IMU 应答与实测频率](./06-03-data-reporting.md#imu-reporting)。也可用[速度订阅示例](./06-03-data-reporting.md#speed-measurement)单独测量到达率。

## control.cpp：综合控制

`control.cpp` 将键盘输入映射到 `DogHandler` 方法，按下操作键会向机器人发送命令。下面按功能列出相关接口。

- [姿态控制](./06-02-robot-control.md#姿态控制)中，小写 `z` 对应 `StandUp()`，大写 `Z` 对应 `Walk()`。
- [`Move()`](./06-02-robot-control.md#move) 使用速度比例，[`MoveVelocity()`](./06-02-robot-control.md#movevelocity) 使用物理速度。速度档位见 [`SetSpeed()`](./06-02-robot-control.md#setspeed)。
- 平衡站立时可查 [`Turn()`](./06-02-robot-control.md#turn)、[`ControlHead()`](./06-02-robot-control.md#controlhead) 和 [`HighLowStance()`](./06-02-robot-control.md#highlowstance)。位控目标见 [`PosMove()`](./06-02-robot-control.md#posmove)。
- 状态与权限包括[软件急停](./06-02-robot-control.md#softemergencystop)、[控制权申请和释放](./05-sdk-control-flow-and-task-handling.md#控制权处理流程)、[远程与空闲状态切换](./05-sdk-control-flow-and-task-handling.md#远程和空闲状态切换)以及[版本与设备查询](./06-01-connection-and-device-info.md#版本和设备信息)。
- 外设操作包括[前后补光灯与停障](./06-05-peripherals-and-camera.md#灯光与感知开关)、[外设电源](./06-05-peripherals-and-camera.md#外设电源)和[状态 LED](./06-05-peripherals-and-camera.md#led-灯效)。

## async.cpp：异步调用

[async.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/async.cpp#L108-L149) 完成异步连接后，工作线程周期切换前补光灯。以下片段假设已连接且已确认控制权，`dog` 来自 `client.GetDogHandler()`。先检查 `submit_ec`，再由发送回调报告异步结果。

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

在 [`OnFrontLight(bool on)`](./06-05-peripherals-and-camera.md#灯光与感知开关) 中核对设备应答，用 `RobotState::front_fill_light` 确认上报状态。应用应管理回调对象的生命周期，断连时停止命令循环。

同步与异步的参数规则及调用结构见 [M1 SDK 控制流程](./05-sdk-control-flow-and-task-handling.md#同步与异步调用)。

异步程序需要自己管理：

- 主线程退出条件；
- 回调对象生命周期；
- 工作线程停止和回收；
- 连接断开后的停止动作；
- 多线程共享状态的同步。

## sync.cpp：同步调用

v1.0.1 的 [`main()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L208-L210) 执行 [`DemoLightControl()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L140-L157)，依次测试前后补光灯。下面的 `3000` 表示同步等待发送结果的上限为 3 秒，设备应答另看 `OnFrontLight()`。

```cpp
auto ec = dog->FrontLight(true, 3000);
if (ec) {
    std::cerr << ec.message() << '\n';
}
```

## reconnect 示例

### manual_reconnect.cpp

手动重连示例使用独立线程处理重连，避免阻塞主循环：

1. 主循环在连接正常时异步发送零速度 `Move()` 命令。
2. 写入回调返回错误时唤醒重连线程。
3. 重连线程先调用 [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect) 等待断开，再调用 [`Connect(..., true)`](./06-01-connection-and-device-info.md#connect) 等待重新握手。
4. 连接失败时再次断开，等待 2 s 后重试，直至连接成功或程序退出。

该示例不会读取设备信息，也不会重新申请控制权。业务程序如依赖控制权，应在重连后依据控制权事件和应答单独处理。

### auto_reconnect.cpp

在 [`ConnectionConfig`](./06-01-connection-and-device-info.md#connection-config) 中用 `auto_reconnect` 开启自动重连，用 `reconnect_interval_ms` 设置重试间隔。

`auto_reconnect` 管理传输重连，`session_recovery` 独立管理会话恢复。重新连接后丢弃旧目标，核对[新的状态、任务进度与持权情况](./05-sdk-control-flow-and-task-handling.md#control-recovery)。

<a id="take-control-sample"></a>

## take_control.cpp：控制权

`take_control.cpp` 在[控制权事件](./07-callbacks-data-types-and-status-reference.md#控制权事件)中处理 `OnControlLost()` 和 `OnControlAvailable()`，并通过 [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#控制权应答结构) 判断申请结果。

本例在可申请通知到达后唤醒工作线程，由它调用 `TakeControl()`。需要主动释放时，参照 [`control.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L523-L525) 和[交接示例](./06-02-robot-control.md#handoff)。

## camera_bitrate.cpp：相机码率

示例调用 [`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) 设置前后相机码率，再通过 `OnUpdateCameraBitrateAck()` 核对[设备返回的相机名和码率](./07-callbacks-data-types-and-status-reference.md#命令与应答结构)。

## recharge.cpp：回充和离桩

该示例演示启动和停止回充、启动和停止离桩，以及通过任务状态回调跟踪执行结果。任务流程见 [充电与离桩任务](./06-04-dock-and-tasks.md#充电与离桩任务)。

## led.cpp：LED 控制

该示例演示切换 LED 自动/手动模式、设置灯效和查询当前模式。接口和参数见 [M1 SDK 接口参考](./06-05-peripherals-and-camera.md#led-灯效)。

## 充电桩配对示例

在 `example/build/` 下运行，按现场网络替换机器人地址。可选的第三个参数用于指定充电桩地址。

```bash
./dock_pairing "$ROBOT_IP" 8082
```

按 `1` 开始扫描，扫描结果到达后按 `3` 查看、按 `4` 选择设备，再按 `2` 停止扫描。确认已停止扫描后按 `5` 连接，等待最终结果后按 `6` 查询状态。需要断开时按 `7`，按 `q` 退出。参见[充电桩配对流程](./06-04-dock-and-tasks.md#充电桩配对)。

## dog_lowlevel_control.cpp {#dog-lowlevel}

::: warning 轮端关节运动示例
[官方示例](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L60-L67) 会主动控制 `fl4_foot`、`fr4_foot`、`bl4_foot` 和 `br4_foot`。请先核对[会话元数据和关节映射](./09-lowlevel.md#joint-map)。点足机型或缺少指定名称的设备应跳过该轮端示例。
:::

只检查构建时，在 `example/build/` 执行以下命令。

```bash
cmake --build . --target dog_lowlevel_control
```

| 检查点 | 判断依据 |
| --- | --- |
| 编译通过 | 生成目标可执行文件 |
| 会话获准 | [`IsLowlevelActive()`](./06-02-robot-control.md#lowlevel) 返回 `true` |
| 收到首帧 | [状态回调](./07-callbacks-data-types-and-status-reference.md#lowlevel-feedback) 返回有效的关节数据。示例在约 3 秒内等待基准帧 |
| 名称匹配 | [示例按名称查找四个关节](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L131-L148)，任一缺失就退出会话并断开连接 |

## 常见问题

### 编译时找不到回调类或 SDKClient 成员 {#build-migration}

先核对头文件和动态库的路径。v1.0.1 应包含 `robot_sdk/dog_handler.hpp`，并把四足接口和回调注册移到 `dog` 上，参见[新旧代码对照](./sdk-version-compatibility.md#quick-start-diff)。使用新的构建目录，避免沿用 v0.2.3 的 CMake 缓存。链接器无法识别 `librobot_sdk.so` 时，用 `ls -l` 和 `file` 检查链接和目标文件。在 Linux 下，链接应指向当前架构的 `librobot_sdk.so.1.0.1`。

### 会话失效或传输中断 {#recovery-errors}

| SDK 错误 | 检查位置 |
| --- | --- |
| `SessionLost`（10005） | 核对最后一帧有效 `RobotState` 的接收时间、重新握手的应答和应答后的新状态，再查 `session_recovery.enabled`、重试次数和时限。 |
| `TransportLost`（10006） | 核对网卡、IP、端口和底层传输错误，再查 `auto_reconnect` 的设置及重连结果。 |

记录[连接事件](./06-01-connection-and-device-info.md#connection-events)中的 `reason`、`recovery_attempt`、`detail` 和 `error`。机器人上报的设备故障另查[故障码说明](./07-callbacks-data-types-and-status-reference.md#fault-codes)。

### Lowlevel 已激活但收不到反馈 {#lowlevel-errors}

检查[当前会话状态](./06-02-robot-control.md#lowlevel)、本机 UDP 8084 端口以及 `OnLowlevelStateData()` 的注册情况。反馈中断时先暂停发送循环。重新进入会话后，核对关节名称映射和首帧有效反馈。

### Connect 返回失败

按以下顺序检查：

1. 检查开发主机 IP 和网卡状态：`ip addr`。
2. 检查机器人地址：WiFi 通常为 `192.168.234.1`，有线通常为 `192.168.168.168`。
3. 检查 UDP 端口是否使用 `8082`。
4. 检查机器人是否已经开机完成。
5. 检查 SDK 使用的架构库是否正确。
6. 查看 `std::error_code::message()` 和构造时的 `ErrorHandler` 输出。

收到本次连接失败的结果后，可以排除原因并在同一客户端上再次调用 `Connect()`。记录[连接事件中的状态变化原因](./06-01-connection-and-device-info.md#connection-events)，区分首次握手失败和已连接后的会话失效。

### ping 成功但 SDK 未连接

`ping` 成功表示机器人 IP 可达。继续检查开发电脑与机器人之间的 SDK 通信。

1. 检查 [`Connect()`](./06-01-connection-and-device-info.md#connect) 的返回值。异步连接还需检查 `ConnectHandler` 报告的结果。
2. 调用 [`GetConnectionState()`](./06-01-connection-and-device-info.md#getconnectionstate) 查看连接是否停留在 `CONNECTING` 或 `HANDSHAKING`。
3. 对照[网络与端口](./03-system-components-and-hardware-interfaces.md#网络结构与通信端口)，核对传输协议与目标端口。
4. 查看 [`ProtocolVersion()`](./06-01-connection-and-device-info.md#版本和设备信息) 返回的通信协议版本，并查[系统与 SDK 版本对应表](./sdk-version-compatibility.md#版本对应表)。

### 连接成功但控制命令无效

先检查[控制来源](./07-callbacks-data-types-and-status-reference.md#robotstate)和当前运行状态。

1. 核对 `control_source` 及本进程最近一次申请或失权事件。`CTRL_SOURCE_SDK` 只能识别来源类别。
2. 如果需要[申请控制权](./06-02-robot-control.md#takecontrol)，检查应用是否收到 `OnControlAvailable()` 并发出 `TakeControl()` 请求。
3. 核对 [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#控制权应答结构) 的 `ack.error_code`。`0` 表示申请成功，失败时查看 `ack.reason`。
4. 检查机器人是否处于急停、保护、任务执行或其他禁止运动的状态。

### 当前机型不支持接口 {#unsupported}

收到 `UnsupportedDeviceOperation` 时，用 [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#版本和设备信息) 读取设备类型，再查[接口能力表](./06-sdk-api-reference.md#capabilities)。

### 没有收到传感器数据

`RobotState` 和故障信息由机器人主动上报。IMU、运动、速度和关节状态需要通过[数据上报配置](./06-03-data-reporting.md#数据上报配置)单独开启。

- 核对同一个 `DogHandler` 上是否已[注册数据回调](./06-03-data-reporting.md#回调设置)，并在 `OnRobotStateData()` 中检查首帧状态。
- 传感器数据缺失时，检查配置应答，再核对 [`IDogDataCallback`](./07-callbacks-data-types-and-status-reference.md#idogdatacallback) 中对应的上报方法。
- 确认回调对象仍有效，并按[回调线程规则](./07-callbacks-data-types-and-status-reference.md#回调线程规则)排查异常退出和阻塞操作。

### 程序启动时找不到 librobot_sdk.so

沿用[开发包根目录](./04-sdk-quickstart.md#sdk-root)的 `SDK_ROOT`，确认实际加载的动态库为目标架构的 `librobot_sdk.so.1.0.1`。

```bash
uname -m
file -L "$SDK_ROOT/lib/$(uname -m)/librobot_sdk.so"
ldd "$SDK_ROOT/example/build/quick_start" | grep librobot_sdk
```

ARM64 设备应使用 `lib/aarch64`。也可以在 CMake 中设置 `BUILD_RPATH`。

### 动作发送成功但动作没有完成

先核对[发送结果和命令应答](./05-sdk-control-flow-and-task-handling.md#调用结果的三个层次)。通过 [`RobotState::motion_status`](./07-callbacks-data-types-and-status-reference.md#motionstatus) 确认姿态变化。在 `OnTaskStateData()` 中读取 [`TaskStateInfo`](./07-callbacks-data-types-and-status-reference.md#任务状态)，判断任务进度和结果。

### 回充或离桩任务失败

在 `OnTaskStateData()` 中记录 `task_type`、`task_status`、`phase` 和 `error_code`。收到 `FAILURE` 后，按任务类型查询[回充与离桩业务错误码](./07-callbacks-data-types-and-status-reference.md#回充与离桩业务错误码)。现场排查可参考[回充、离桩与充电桩标定的使用条件和故障排查](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_recharge_undock_calibration_conditions_zh.md)。

### 视频没有画面

核对[前后相机的 RTSP 地址](./video-stream-reading.md#连接与流地址)、镜头和保护膜，并检查网络带宽。调整[相机码率](./06-05-peripherals-and-camera.md#updatecamerabitrate)后，在 `OnUpdateCameraBitrateAck()` 中核对实际值。

## 程序退出处理

收到 `SIGINT`（如按下 `Ctrl+C`）或 `SIGTERM`（终止请求）时，信号处理函数只设置退出标志。由应用线程按以下顺序退出。

1. **停止发送循环。** 停止发送运动指令和关节目标，清空应用的待发队列。若连接状态为 [`DISCONNECTED`](./06-01-connection-and-device-info.md#getconnectionstate)，转到第 6 步。若应用只监控状态，转到第 5 步。
2. **结束当前操作。** 根据[当前模式、连接与持权状态](./05-sdk-control-flow-and-task-handling.md#shutdown)选择一项。以下操作均要求连接正常。
   - **普通速度控制**　仍持权时，沿用当前接口发送零速度。[`Move(0, 0, 0)`](./06-02-robot-control.md#move) 的三个参数依次为左右、前后、偏航的输入比例。[`MoveVelocity(0, 0, 0)`](./06-02-robot-control.md#movevelocity) 依次对应前后速度、左右速度和偏航角速度。结合新的[速度反馈](./07-callbacks-data-types-and-status-reference.md#idogdatacallback)确认机器人已停下。
   - **回充或离桩**　仍持权时，只停止本应用发起且仍在运行的任务。回充调用 [`StopRechargeTask()`](./06-04-dock-and-tasks.md#充电与离桩任务)，离桩调用 [`StopUnDockTask()`](./06-04-dock-and-tasks.md#充电与离桩任务)。收到停止应答后，在 [`OnTaskStateData()`](./06-04-dock-and-tasks.md#task-outcomes) 中核对同一任务类型的 `task_status == TaskStatus::STOPPED`。
   - **Lowlevel 关节控制**　会话仍有效时调用 [`ExitLowlevel()`](./06-02-robot-control.md#lowlevel)。SDK 自动复用进入会话时的 `request_id`。收到 `accepted` 应答后，确认 `IsLowlevelActive()` 返回 `false`。
3. **恢复 LED 自动模式。** 若本应用曾从自动切到手动模式，且连接和控制权仍有效，调用 [`SetLedAutoMode(true)`](./06-05-peripherals-and-camera.md#setledautomode) 将 `auto_mode` 设为 `true`，在 [`OnSetLedAutoMode()`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 中确认 `ack.auto_mode == true`。
4. **释放控制权。** 仅在连接正常且仍持权时调用 [`ReleaseControl()`](./06-02-robot-control.md#releasecontrol)，在 [`OnReleaseControlAck()`](./06-02-robot-control.md#releasecontrol) 中确认 `ack.error_code == 0`。
5. **断开连接。** 各发送线程停止发送后，在应用线程调用 [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect)。`block = true` 表示阻塞等待断开结果。检查返回的 [`std::error_code`](./06-sdk-api-reference.md#通用参数和返回值)。
6. **等待工作线程退出。** 通知其余工作线程结束，对 `joinable()` 返回 `true` 的 `std::thread` 调用 `join()`。
7. **释放对象。** 确认工作线程和回调都已结束，再释放回调对象和 `DogHandler`，最后销毁 [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient)。

若等待应答或状态上报超时，记录最后一次收到的状态和待确认的操作，下次连接时[重新核对](./05-sdk-control-flow-and-task-handling.md#control-recovery)。

## 问题反馈模板

复制下表提交问题。用 `Version()`、`ProtocolVersion()` 和 `SystemVersion()` 分别获取 SDK、通信协议和机器人系统版本。机型与序列号见 [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#版本和设备信息)。

```text
M1 机型与序列号：
机器人系统版本：
SDK 版本与协议版本：
开发主机系统与架构：
连接方式（WiFi / 有线、UDP / WebSocket、目标 IP 和端口）：
最小复现步骤或调用顺序：
预期结果：
实际结果与完整错误日志（错误类别、码值、消息）：
相关回调和状态（适用时填写）：
最近的连接事件与重试次数：
首帧接收时间、控制权与任务状态：
```
