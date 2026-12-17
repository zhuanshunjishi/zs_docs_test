# L2 示例程序与故障排查

[返回文档总览](../index.md) | [SDK 快速开始](./06-sdk-quickstart.md) | [SDK 接口参考](./07-sdk-api-reference.md) | [L2 SDK 控制流程](./09-control-ownership-tasks-and-peripherals.md)

## 示例程序

先[下载 SDK v1.0.1](./downloads.md#sdk)。下表列出 [`example/` 目录](https://github.com/zsibot/genisom_robot_sdk/tree/v1.0.1/example)中的 13 个四足示例。从 v0.2.3 升级时，按[迁移说明](./sdk-version-compatibility.md#migration)核对工程。`quick_start` 和 `dock_pairing` 从 v0.2.3 开始提供，`dog_lowlevel_control` 从 v1.0.1 开始提供。

| 文件 | 用途 |
| --- | --- |
| [`quick_start.cpp`](#quick-start-cpp) | 建立连接，打印机型、序列号和版本，等待首条机器人状态 |
| [`data.cpp`](#data-cpp) | 分组开启和关闭传感器上报，观察机器人状态与故障回调 |
| [`control.cpp`](#control-cpp) | 综合姿态、运动、灯光和数据配置 |
| [`async.cpp`](#async-cpp) | 异步连接，周期切换前补光灯，检查发送结果与应答 |
| [`sync.cpp`](#sync-cpp) | 同步连接和灯光命令，示例也会尝试后补光 |
| [`manual_reconnect.cpp`](#manual-reconnect-cpp) | 零速度测试命令的发送回调报错时，由应用线程触发重连 |
| [`auto_reconnect.cpp`](#auto-reconnect-cpp) | 启用传输重连，轮询状态并周期发送零速度命令 |
| [`take_control.cpp`](#take-control-cpp) | 观察失权、可申请通知和重新申请。主动释放见[交接示例](./07-02-robot-control.md#handoff) |
| [`camera_bitrate.cpp`](#camera-bitrate-cpp) | 相机码率设置 |
| [`recharge.cpp`](#recharge-cpp) | 回充和离桩任务 |
| [`led.cpp`](#led-cpp) | LED 自动模式、手动模式和灯效 |
| [`dock_pairing.cpp`](#充电桩配对示例) | 扫描、选择、连接、查询和断开蓝牙充电桩 |
| [`dog_lowlevel_control.cpp`](#dog-lowlevel) | 轮端关节示例，依赖四个指定的关节名称。运行时会下发运动目标 |

## 编译

在开发主机上打开 SDK 根目录，执行以下命令。编译后留在 `example/build/` 中运行示例。

```bash
cd example
mkdir -p build
cd build
cmake ..
cmake --build . -j6
```

运行格式通常为：

```bash
./<程序名> <机器人IP> 8082
```

## 推荐测试顺序

1. 先用 `quick_start` 核对设备和首条状态。查看持续上报时运行 `data`。
2. `sync` 演示同步灯光命令，检查发送结果和超时。
3. `async` 周期切换前补光灯，观察异步发送和应答。
4. `take_control` 演示控制权丢失与重新申请。主动释放参阅[申请与释放示例](./07-02-robot-control.md#handoff)。
5. `control`：低速逐项测试支持的姿态和运动接口。
6. `camera_bitrate`：验证相机配置应答。
7. `led`：验证自动和手动灯效。
8. `recharge`：充电桩、地图和现场条件全部就绪后测试。

## 示例运行要点

### quick_start.cpp {#quick-start-cpp}

在 v1.0.1 的 `example/build/` 目录运行 `quick_start`。参见[第一次运行](./06-sdk-quickstart.md#第一次运行)中的命令和输出对照表。程序通过 [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#版本和设备信息) 核对设备类型和序列号，调用 [`SystemVersion()`](./07-01-connection-and-device-info.md#版本和设备信息) 读取机器人系统版本。

### data.cpp

在 `example/build/` 运行下列命令。[通用示例](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/data.cpp#L185-L219)依次切换多种上报配置。`SetImuConfig(200)` 是该示例的调用写法。有关回值与实际接收频率，见[IMU 核对方法](./07-03-data-reporting.md#imu-reporting)。L2 能力表将 `SetLuxConfig()` 列为不支持，建议用[速度上报](./07-03-data-reporting.md#speed-measurement)核对配置应答和数据回调。

```bash
read -r -p '机器人 IP 地址：' ROBOT_IP
./data "$ROBOT_IP" 8082
```

| 终端输出 | 对应接口与含义 |
| --- | --- |
| `[INFO] SDK Version`、`[INFO] Protocol Version` | [`Version()`](./07-01-connection-and-device-info.md#版本和设备信息) 和 [`ProtocolVersion()`](./07-01-connection-and-device-info.md#版本和设备信息) 分别读取本地开发库和通信协议版本。 |
| `[INIT] ✓ Connected successfully` | [`Connect()`](./07-01-connection-and-device-info.md#connect) 的异步回调报告连接成功。程序随后检查 [`GetConnectionState()`](./07-01-connection-and-device-info.md#连接状态) 是否为 [`CONNECTED`](./07-01-connection-and-device-info.md#连接状态)。 |
| `[STATE] Robot State Data` | [`OnRobotStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) 收到状态上报。核对电量和当前状态是否与实际设备相符。 |
| `[FAULT] Detected` | [`OnFaultData()`](./08-callbacks-data-types-and-status-reference.md#data-events) 收到非空故障列表。查看每条故障的等级、代码和消息。 |

`[CMD]` 行记录示例发起的配置请求。核对[配置应答](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback)和[数据回调](./07-03-data-reporting.md#数据上报配置)，判断对应数据是否开始上报。

### control.cpp

综合控制示例包含多种通用接口。运行示例时，只测试[接口能力表](./07-sdk-api-reference.md#接口能力表)中当前机型支持的接口。

下列操作在相应机型上不受支持。如果当前 SDK 提供对应接口，调用该接口会返回 [`Errc::UnsupportedDeviceOperation`](./07-sdk-api-reference.md#通用参数和返回值)。

- [`Slim()`](./07-02-robot-control.md#姿态控制)、[`SkWalk()`](./07-02-robot-control.md#姿态控制)、[`Sand()`](./07-02-robot-control.md#姿态控制)、[`ReverseHeadTail()`](./07-02-robot-control.md#姿态控制)。
- [`BackLight()`](./07-05-peripherals-and-camera.md#灯光接口)。
- 点足设备上的 [`Climb()`](./07-02-robot-control.md#姿态控制) 和 [`Gait()`](./07-02-robot-control.md#姿态控制)。

第一次运行时先禁用连续运动和跳跃相关操作，只测试软件急停、站立、卧倒、前补光灯和低速移动。

### async.cpp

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

在 [`OnFrontLight(bool on)`](./07-05-peripherals-and-camera.md#灯光接口) 中核对设备应答，用 `RobotState::front_fill_light` 确认上报状态。应用应管理回调对象的生命周期，断连时停止命令循环。

### sync.cpp

[sync.cpp 的 main()](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L208-L210) 调用 [`DemoLightControl()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/sync.cpp#L139-L157)。程序先开关前补光灯，再尝试后补光灯。L2 系列对 `BackLight()` 返回 [`UnsupportedDeviceOperation`](#接口返回-unsupporteddeviceoperation)。`DemoPoseControl()` 的调用在该版本中已注释。下例中的 `3000` 表示同步等待发送结果的上限为 3 秒。

```cpp
auto ec = dog->FrontLight(true, 3000);
if (ec) {
    std::cerr << ec.message() << '\n';
}
```

在应用线程中执行同步调用。若要比较 `StandUp()` 的两种调用方式，参见[快速开始](./06-sdk-quickstart.md#同步与异步调用)。

### 重连示例

#### manual_reconnect.cpp

[manual_reconnect.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp#L197-L216) 在连接有效时异步发送零速度测试命令。发送回调报告错误后，程序通知[后台线程](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/manual_reconnect.cpp#L97-L133)主动断开并重试连接。接入自己的应用时，重连后应重新读取设备信息、核对急停与故障，并按需重新申请控制权。

#### auto_reconnect.cpp

[auto_reconnect.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/auto_reconnect.cpp#L117-L136) 轮询 `GetConnectionState()`，同时周期调用 `dog->Move(0.0, 0.0, 0.0)`。两个重连示例都会提交控制请求。只需核对连接和首帧时，使用 [`quick_start`](#quick-start-cpp)。如需记录恢复原因和尝试次数，参见[连接事件示例](./07-01-connection-and-device-info.md#connection-events)。

```cpp
ConnectionConfig config;
config.connect_timeout_ms = 5000;
config.auto_reconnect = true;
config.reconnect_interval_ms = 1000;
SDKClient client([](const std::error_code&) {}, config);
```

`auto_reconnect` 控制传输重连，逻辑会话恢复使用[独立配置](./07-01-connection-and-device-info.md#recovery)。丢弃旧的速度目标，连接恢复后[重新核对控制权和任务进度](./09-control-ownership-tasks-and-peripherals.md#control-recovery)。

### take_control.cpp

关键回调：

- [`OnControlLost()`](./08-callbacks-data-types-and-status-reference.md#data-events)：立即停止普通命令。
- [`OnControlAvailable()`](./08-callbacks-data-types-and-status-reference.md#data-events)：通知工作线程可以申请控制权。
- [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol)：`error_code == 0` 才表示成功。

**主动释放与应答**可参照 [control.cpp 的 `ReleaseControl()` 调用](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L523-L525)、[`OnReleaseControlAck()` 实现](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/control.cpp#L242-L256)或本手册的[控制权申请与释放示例](./07-02-robot-control.md#handoff)。

### camera_bitrate.cpp

[`CameraBitrateCmd`](./07-05-peripherals-and-camera.md#updatecamerabitrate) 使用 `camera_front` 或 `camera_back`，码率范围为 50000 至 100000000 bit/s。设备实际生效值通过 [`OnUpdateCameraBitrateAck()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 返回。

### recharge.cpp

运行前确认充电桩、蓝牙配对、地图充电点和对接方向已经配置。任务判断区分三层：

1. 返回值或发送回调。
2. [`OnStartRechargeTask()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 等命令应答。
3. [`OnTaskStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events)、机器状态和充电桩连接状态。

回充和离桩期间不要同时发送普通运动命令。

### led.cpp

测试手动灯效时，调用 [`SetLedAutoMode(false)`](./07-05-peripherals-and-camera.md#setledautomode)，等 [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认手动模式后再发送 [`SetLedCommand()`](./07-05-peripherals-and-camera.md#setledcommand)。测试完成后切回自动模式，并通过同一回调确认机器人已恢复管理状态 LED。接口和调用顺序见 [LED 控制](./07-05-peripherals-and-camera.md#led-控制)。

### 充电桩配对示例

确认机器人系统支持 [SDK 蓝牙配对](./07-04-dock-and-tasks.md#通过-sdk-配对)。在 SDK 根目录构建并运行 `dock_pairing`。将示例中的 IP 和端口替换为实际的机器人 UDP 地址和端口。

```bash
cd example
mkdir -p build
cd build
cmake ..
cmake --build . --target dock_pairing
./dock_pairing 192.168.234.1 8082
```

| 按键 | 操作 |
| --- | --- |
| `1` | 开启扫描 |
| `3` | 查看最近的扫描结果 |
| `4` | 按序号选择充电桩 |
| `2` | 关闭扫描 |
| `5` | 连接选中的充电桩 |
| `6` | 查询充电桩状态 |
| `7` | 断开充电桩 |

按 `1 → 3 → 4 → 2 → 5 → 6` 完成配对和查询。按 `5` 后等待连接成功的终态，再按 `6` 查询。已知充电桩蓝牙 MAC 地址时，可作为第三个参数传入，直接选择目标。按 `h` 查看帮助，按 `q` 退出。参见[官方示例源码](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dock_pairing.cpp)。

### dog_lowlevel_control.cpp {#dog-lowlevel}

::: warning 轮端关节运动示例
[示例源码](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L60-L67)指定了 `fl4_foot`、`fr4_foot`、`bl4_foot`、`br4_foot` 四个轮端关节。运行时会主动发送关节运动目标。先按机型和实际反馈核对名称，点足 L2 不能直接套用这组轮端目标。
:::

只检查构建时，在 `example/build/` 执行以下命令。

```bash
cmake --build . --target dog_lowlevel_control
```

| 检查点 | 判断依据 |
| --- | --- |
| 编译通过 | 生成目标可执行文件 |
| 会话获准 | [`IsLowlevelActive()`](./07-02-robot-control.md#lowlevel) 返回 `true` |
| 收到首帧 | [状态回调](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) 返回有效的关节数据。示例在约 3 秒内等待基准帧 |
| 名称匹配 | [示例按名称查找四个关节](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L131-L148)，任一缺失就退出会话并断开连接 |

## 常见问题

| 当前现象 | 先检查 |
| --- | --- |
| 还未完成握手 | [连接参数与握手](#ping-正常但握手失败) |
| 已连接但无首帧 | [默认状态回调](#first-state) |
| 有状态帧但无指定传感器数据 | [订阅、应答和实际采样](#没有传感器数据) |
| Lowlevel 会话已激活但无复合帧 | [会话与本地 UDP 8084](#lowlevel-errors) |
| 状态上报正常但无法控制 | [控制权及业务模式](#连接成功但控制无效) |

### 编译时找不到回调类或 SDKClient 成员 {#build-migration}

先核对头文件和动态库的路径。v1.0.1 应包含 `robot_sdk/dog_handler.hpp`，并把四足接口和回调注册移到 `dog` 上，参见[新旧代码对照](./sdk-version-compatibility.md#callback-migration)。使用新的构建目录，避免沿用 v0.2.3 的 CMake 缓存。链接器无法识别 `librobot_sdk.so` 时，用 `ls -l` 和 `file` 检查链接和目标文件。在 Linux 下，链接应指向当前架构的 `librobot_sdk.so.1.0.1`。

### 会话失效或传输中断 {#recovery-errors}

| SDK 错误 | 检查位置 |
| --- | --- |
| `SessionLost`（10005） | 核对最后一帧有效 `RobotState` 的接收时间、重新握手的应答和应答后的新状态，再查 `session_recovery.enabled`、重试次数和时限。 |
| `TransportLost`（10006） | 核对网卡、IP、端口和底层传输错误，再查 `auto_reconnect` 的设置及重连结果。 |

记录[连接事件](./07-01-connection-and-device-info.md#connection-events)中的 `reason`、`recovery_attempt`、`detail` 和 `error`。机器人上报的设备故障另查[故障码说明](./08-callbacks-data-types-and-status-reference.md#fault-codes)。

### Lowlevel 已激活但收不到反馈 {#lowlevel-errors}

检查[当前会话状态](./07-02-robot-control.md#lowlevel)、本机 UDP 8084 端口以及 `OnLowlevelStateData()` 的注册情况。反馈中断时先暂停发送循环。重新进入会话后，核对关节名称映射和首帧有效反馈。

### Connect 返回失败

依次检查：

1. 机器人是否完成开机。
2. 开发主机和机器人是否在同一网络。
3. `ping <机器人IP>` 是否正常。
4. UDP 端口是否为 `8082`。
5. SDK 与机器人系统是否能够完成握手，版本信息是否正常返回。
6. [`ErrorHandler`](./07-01-connection-and-device-info.md#sdkclient) 和返回的 [`std::error_code`](./07-sdk-api-reference.md#通用参数和返回值) 内容。
7. 防火墙是否阻止 UDP 通信。

### ping 正常但握手失败

`ping` 只证明 IP 可达。继续检查：

- 机器人 IP 是否确为控制服务地址。
- 若状态为 `HANDSHAKING`，查看[连接事件原因](./07-01-connection-and-device-info.md#connection-events)，区分首次握手和逻辑会话恢复。
- [`ProtocolVersion()`](./07-01-connection-and-device-info.md#版本和设备信息) 与机器人协议是否匹配。
- 是否错误地把 UDP 客户端连接到 WebSocket 端口。
- 机器人是否处于升级、关机或自检状态。

### 连接成功但控制无效

- 检查 [`RobotState::control_source`](./08-callbacks-data-types-and-status-reference.md#控制来源与急停)。
- 若当前为观察方，先等 `OnControlAvailable()`，由工作线程按需申请。核对 [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol) 是否返回 `error_code == 0`。若 App 仍在线，参见[控制权规则](./09-control-ownership-tasks-and-peripherals.md#控制权规则)。
- 检查软件急停和硬急停。
- 检查 [`machine_status`](./08-callbacks-data-types-and-status-reference.md#机器状态) 是否处于导航、回充、升级或安全状态。
- 检查调用是否属于当前设备类型支持的接口。

### 接口返回 UnsupportedDeviceOperation

这是 SDK 的设备能力保护。程序应停止重试该接口，并根据 [`GetDeviceInfo().device_type`](./07-01-connection-and-device-info.md#版本和设备信息) 隐藏对应功能。不要通过修改枚举值、强制类型转换或绕过 SDK 发送命令。

### 已连接但没有收到首帧状态 {#first-state}

`RobotState` 默认主动上报。先确认 `Connect()` 前已在同一客户端的 `DogHandler` 上[注册数据回调](./07-03-data-reporting.md#回调注册)，实现 `OnRobotStateData()`，并保持对象存活。检查回调线程是否阻塞，再查看[连接状态变化](./07-01-connection-and-device-info.md#connection-events)。[`quick_start`](#quick-start-cpp) 最多等待 5 秒，超时应记录警告、设备类型与版本信息。

### 没有传感器数据

- 在 [`Connect()`](./07-01-connection-and-device-info.md#connect) 前注册 [`IDogDataCallback`](./08-callbacks-data-types-and-status-reference.md#idogdatacallback)。
- 保持回调 `shared_ptr` 存活。
- 调用对应的 [`Set...Config()`](./07-03-data-reporting.md#数据上报配置) 开启上报。
- 检查设置调用的返回值和发送结果，在 `IDogControlCallback` 核对应答，然后在 `IDogDataCallback` 统计[实际收到的报告](./07-03-data-reporting.md#speed-measurement)。
- 避免在回调中阻塞或抛出异常。
- 检查连接是否仍为 [`CONNECTED`](./07-01-connection-and-device-info.md#连接状态)。

[`RobotState`](./08-callbacks-data-types-and-status-reference.md#robotstate) 和故障主动上报，高频 IMU、运动、速度和关节状态需要配置后才上报。

### 找不到 librobot_sdk.so

在 SDK 的 `example/build/` 目录中，检查主机架构和启动失败的程序实际加载的动态库。这里以 `quick_start` 为例。

```bash
uname -m
find ../../lib -name 'librobot_sdk.so*'
ldd ./quick_start
```

设置对应架构的搜索路径：

```bash
export LD_LIBRARY_PATH="$PWD/../../lib/$(uname -m)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
```

ARM64 使用 `lib/aarch64`。出现 `Exec format error` 或无法加载时，通常是程序或动态库架构不匹配。

### 动作发送成功但状态没有变化

发送成功只表示命令通过 SDK 检查并进入通信流程。继续检查：

- 是否收到对应 [`IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 应答。
- [`motion_status`](./08-callbacks-data-types-and-status-reference.md#运动状态) 是否进入目标状态。
- 是否拥有控制权。
- 是否有急停、故障或任务状态阻止动作。
- 参数是否在有效范围内。

### 回充任务不执行

- 检查充电桩供电和[蓝牙配对](./07-04-dock-and-tasks.md#充电桩配对)。
- 检查地图充电点及朝向。
- 检查 [`charging_pile_connected`](./08-callbacks-data-types-and-status-reference.md#robotstate)、[`machine_status`](./08-callbacks-data-types-and-status-reference.md#机器状态) 和 [`TaskStateInfo`](./08-callbacks-data-types-and-status-reference.md#任务状态)。
- 清理对接区域，确保雷达和相机无遮挡。
- 记录 `phase` 和 `error_code`。

## 程序退出处理

收到 `SIGINT`（如按下 `Ctrl+C`）或 `SIGTERM`（终止请求）时，信号处理函数只设置退出标志。由应用线程按以下顺序退出。

1. **停止发送循环。** 停止发送运动指令和关节目标，清空应用的待发队列。若连接状态为 [`DISCONNECTED`](./07-01-connection-and-device-info.md#连接状态)，转到第 6 步。若应用只监控状态，转到第 5 步。
2. **结束当前操作。** 根据[当前模式、连接与持权状态](./09-control-ownership-tasks-and-peripherals.md#退出和异常处理)选择一项。以下操作均要求连接正常。
   - **普通速度控制**　仍持权时，沿用当前接口发送零速度。[`Move(0, 0, 0)`](./07-02-robot-control.md#move) 的三个参数依次为左右、前后、偏航的输入比例。[`MoveVelocity(0, 0, 0)`](./07-02-robot-control.md#movevelocity) 依次对应前后速度、左右速度和偏航角速度。结合新的[速度反馈](./08-callbacks-data-types-and-status-reference.md#data-events)确认机器人已停下。
   - **回充或离桩**　仍持权时，只停止本应用发起且仍在运行的任务。回充调用 [`StopRechargeTask()`](./07-04-dock-and-tasks.md#回充与离桩任务)，离桩调用 [`StopUnDockTask()`](./07-04-dock-and-tasks.md#回充与离桩任务)。收到停止应答后，在 [`OnTaskStateData()`](./07-04-dock-and-tasks.md#task-outcomes) 中核对同一任务类型的 `task_status == TaskStatus::STOPPED`。
   - **Lowlevel 关节控制**　会话仍有效时调用 [`ExitLowlevel()`](./07-02-robot-control.md#lowlevel)。SDK 自动复用进入会话时的 `request_id`。收到 `accepted` 应答后，确认 `IsLowlevelActive()` 返回 `false`。
3. **恢复 LED 自动模式。** 若本应用曾接管 LED，且连接和控制权仍有效，调用 [`SetLedAutoMode(true)`](./07-05-peripherals-and-camera.md#setledautomode) 将 `auto_mode` 设为 `true`，在 [`OnSetLedAutoMode()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 中确认 `ack.auto_mode == true`。
4. **释放控制权。** 仅在连接正常且仍持权时调用 [`ReleaseControl()`](./07-02-robot-control.md#releasecontrol)，在 [`OnReleaseControlAck()`](./09-control-ownership-tasks-and-peripherals.md#releasecontrol) 中确认 `ack.error_code == 0`。
5. **断开连接。** 各发送线程停止发送后，在应用线程调用 [`Disconnect(true)`](./07-01-connection-and-device-info.md#disconnect)。`block = true` 表示阻塞等待断开结果。检查返回的 [`std::error_code`](./07-sdk-api-reference.md#通用参数和返回值)。
6. **等待工作线程退出。** 通知其余工作线程结束，对 `joinable()` 返回 `true` 的 `std::thread` 调用 `join()`。
7. **释放对象。** 确认工作线程和回调都已结束，再释放回调对象和 `DogHandler`，最后销毁 [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient)。

若等待应答或状态上报超时，记录最后一次收到的状态和待确认的操作，下次连接时[重新核对](./09-control-ownership-tasks-and-peripherals.md#control-recovery)。
