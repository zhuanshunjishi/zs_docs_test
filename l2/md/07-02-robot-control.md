# L2 机器人控制

[SDK 接口参考](./07-sdk-api-reference.md) | [通用参数和返回值](./07-sdk-api-reference.md#通用参数和返回值)

在 v1.0.1 中，先用 `auto dog = client.GetDogHandler();` 取得四足处理器。本页控制接口均由 [`DogHandler`](./07-sdk-api-reference.md#sdk-versions) 提供，连接由 `client` 管理。

## 控制权

### TakeControl

```cpp
std::error_code TakeControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

其他客户端持有控制权时，先等 `OnControlAvailable()`，再按需申请。异步发送结果由 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) 报告，同步调用直接返回发送结果。本次主动申请是否成功，以 [`OnTakeControlAck()`](./09-control-ownership-tasks-and-peripherals.md#takecontrol) 中的 `error_code == 0` 为准。见[申请与释放示例](#handoff)。

### ReleaseControl

```cpp
std::error_code ReleaseControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

主动释放当前持有的控制权。程序退出前先停止运动，再调用此接口。切换到 App 或长时间不再发送控制命令时也应主动释放。通过 [`OnReleaseControlAck()`](./09-control-ownership-tasks-and-peripherals.md#releasecontrol) 确认释放结果。

控制权的申请、接管和恢复流程见 [L2 SDK 控制流程](./09-control-ownership-tasks-and-peripherals.md#控制权模型)。

## 安全控制

### SoftEmergencyStop

```cpp
std::error_code SoftEmergencyStop(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`on == true` 触发软件急停，`on == false` 解除。软件急停不受普通控制权限制。现场应保留独立于 SDK 的急停手段。操作前确认遥控器急停可用，使用 L2-W Ultra 时还应确认机身硬急停可用。详见[设备操作与安全指南](./04-device-controller-and-app-guide.md#软件急停)。

应答通过 [`IDogControlCallback::OnSoftEmergencyStop(bool on)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 返回。通过 [`RobotState::software_emergency_status`](./08-callbacks-data-types-and-status-reference.md#控制来源与急停) 确认当前状态。

## 姿态控制

| 接口 | 功能 | L2 系列说明 |
| --- | --- | --- |
| `StandUp()` | 站立 | 支持 |
| `Walk()` | 切换到可移动的行走姿态 | 支持 |
| `BalanceStandUp()` | 原地平衡站立 | 支持 |
| `LieDown()` | 卧倒 | 支持 |
| `Stair()` | 登阶姿态 | 支持 |
| `Crawl()` | 匍匐姿态 | 支持 |
| `CrawlWalk()` | 匍匐行走 | 支持 |
| `Climb()` | 爬高台姿态 | 仅 L2-W 和 L2-W Ultra 支持 |
| `Gait()` | 精细步态 | 仅轮足设备类型支持 |
| `PosControl()` | 位置控制姿态 | 支持 |
| `Locked()` | 锁定当前姿态 | 支持 |
| `Slim()` | 窄道姿态 | 不支持 |
| `SkWalk()` | 同膝姿态 | 不支持 |
| `Sand()` | 沙地姿态 | 不支持 |
| `ReverseHeadTail()` | 调换头尾 | 不支持 |

这些接口都使用公共的 [`timeout_ms`](./07-sdk-api-reference.md#通用参数和返回值) 和 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) 参数。姿态完成情况通过 [`RobotState::motion_status`](./08-callbacks-data-types-and-status-reference.md#运动状态) 判断。

异步调用 `Walk()` 时，[`IDogControlCallback::OnWalk()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 表示机器人已收到行走姿态命令。收到应答后，通过 `RobotState::motion_status` 确认姿态已切换到 [`MotionStatus::MOTION_STATUS_WALK`](./08-callbacks-data-types-and-status-reference.md#运动状态)。

## 运动控制

切换接口时，先核对**前两个参数的轴向顺序和单位**。从卧倒起立时，等 `StandUp()` 之后新收到的[运动状态](./08-callbacks-data-types-and-status-reference.md#运动状态)变为 `MOTION_STATUS_WALK`，再开始移动。

| 参数位置 | [`Move()`](#move) · 归一化比例 | [`MoveVelocity()`](#movevelocity) · 物理量 |
| --- | --- | --- |
| 第一个 | `left_right`，左移为正 | `x`，前进为正，单位 m/s |
| 第二个 | `forward_back`，前进为正 | `y`，左移为正，单位 m/s |
| 第三个 | `yaw`，左转为正 | `yaw`，按右手定则取正，单位 rad/s |

两个接口都发送连续控制量，均无专用命令应答。核对发送结果时，同步调用看返回值，异步调用看 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值)。

### Move

```cpp
std::error_code Move(
    float left_right, float forward_back, float yaw,
    int timeout_ms = 0, WriteHandler handler = ...);
```

| 参数 | 范围 | 说明 |
| --- | --- | --- |
| `left_right` | `[-1.0, 1.0]` | 正数左移，负数右移 |
| `forward_back` | `[-1.0, 1.0]` | 正数前进，负数后退 |
| `yaw` | `[-1.0, 1.0]` | 正数左转，负数右转 |

连续移动时以 10 至 20 Hz 周期发送。停止时明确发送 `Move(0, 0, 0)`，不要只停止应用循环。

### MoveVelocity

```cpp
std::error_code MoveVelocity(
    float x, float y, float yaw,
    int timeout_ms = 0, WriteHandler handler = ...);
```

以物理单位发送机体坐标系下的速度。

| 参数 | 单位 | 正方向 |
| --- | --- | --- |
| `x` | m/s | 向前 |
| `y` | m/s | 向左 |
| `yaw` | rad/s | 绕机体竖直轴按右手定则旋转 |

传入 `NaN` 或无穷值时，SDK 返回 [`std::errc::invalid_argument`](./07-sdk-api-reference.md#standard-errors)。对于有限值，SDK 原样转发，**机器人侧按当前 [`SetSpeed()`](#setspeed) 档位执行限速**，移动超时保护仍然生效。[v1.0.1 接口说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L373-L390)建议连续运动时以 10 至 20 Hz 周期发送。开启速度上报后，可通过 [`OnSpeedData()`](./08-callbacks-data-types-and-status-reference.md#data-events) 核对实测速度。

### PosMove

```cpp
std::error_code PosMove(
    PosControlCmd cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

发送机身目标位姿。先调用 [`PosControl()`](#姿态控制)，并通过 [`RobotState::motion_status`](./08-callbacks-data-types-and-status-reference.md#运动状态) 确认进入 `MOTION_STATUS_POS_CONTROL` 后，再发送目标。

```cpp
struct PosControlCmd {
    float x = 0.0f;
    float y = 0.0f;
    float z = 0.0f;
    float roll = 0.0f;
    float pitch = 0.0f;
    float yaw = 0.0f;
};
```

`x`、`y`、`z` 为目标位置，单位为 m。`roll`、`pitch`、`yaw` 分别为目标横滚角、俯仰角和偏航角，单位为 rad。

异步发送结果通过 `WriteHandler` 获取。发送成功只表示命令已发出。公共参数和返回值见 [SDK 接口参考](./07-sdk-api-reference.md#通用参数和返回值)。

### 机身控制

| 接口 | 参数 | 说明 |
| --- | --- | --- |
| [`Turn()`](#turn) | `direction` | 调整机身横滚，绕机体纵轴向左或向右倾斜 |
| [`ControlHead()`](#controlhead) | `left_right`、`up_down` | 左右探头和俯仰 |
| [`HighLowStance()`](#highlowstance) | `stance` | 调整站姿高度 |
| [`SetSpeed()`](#setspeed) | [`speed_level`](./08-callbacks-data-types-and-status-reference.md#robotstate) | 设置移动速度档位 |

使用 [`Turn()`](#turn)、[`ControlHead()`](#controlhead) 或 [`HighLowStance()`](#highlowstance) 前，先调用 [`BalanceStandUp()`](#姿态控制)，并确认 [`RobotState::motion_status`](./08-callbacks-data-types-and-status-reference.md#运动状态) 为 `MOTION_STATUS_BALANCE_STAND`。

#### Turn

```cpp
std::error_code Turn(
    int direction, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

平衡站立时，`Turn()` 调整**机身横滚**。`direction` 取 `0` 时恢复中立姿态，取 `1` 时向左倾，取 `2` 时向右倾。超出范围时返回 [`std::errc::invalid_argument`](./07-sdk-api-reference.md#standard-errors)。若要改变航向，参见 [`Move()`](#move) 和 [`MoveVelocity()`](#movevelocity) 的 `yaw` 参数。

#### ControlHead

```cpp
std::error_code ControlHead(
    float left_right, float up_down, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

| 参数 | 范围 | 说明 |
| --- | --- | --- |
| `left_right` | `[-1.0, 1.0]` rad/s | 正数向左探头，负数向右探头 |
| `up_down` | `[-1.0, 1.0]` rad/s | 正数抬头，负数低头 |

参数超出范围时返回 [`std::errc::invalid_argument`](./07-sdk-api-reference.md#通用参数和返回值)。

#### HighLowStance

```cpp
std::error_code HighLowStance(
    int stance, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`stance` 取 `0` 时恢复站姿，取 `1` 时切换到高站姿，取 `2` 时切换到低站姿。

#### SetSpeed

```cpp
std::error_code SetSpeed(
    int speed_level, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

[`speed_level`](./08-callbacks-data-types-and-status-reference.md#robotstate) 取 `1`、`2`、`3`，分别对应低速、中速和高速。档位决定通用运动模式下 [`Move()`](#move) 的实际速度上限，默认档位为低速。超出范围时返回 [`std::errc::invalid_argument`](./07-sdk-api-reference.md#通用参数和返回值)。

机器人收到设置命令后通过 [`IDogControlCallback::OnSpeed(int speed_level)`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 应答。当前档位可通过 `RobotState::speed_level` 读取。

<a id="最小安全控制示例"></a>

## 控制权申请与释放示例 {#handoff}

本例演示 **SDK 作为观察方，在 App 断开后接手并释放控制权**。开始时由 App 持有控制权，确认允许交接后再运行，程序只接收一个机器人 IP 参数。若本客户端最先完成握手且已持权，请按[首个客户端流程](./09-control-ownership-tasks-and-peripherals.md#控制权规则)处理，跳过观察方的等待和申请。

| 阶段 | 判断与处理 |
| --- | --- |
| 等待可申请 | 最长等待 30 秒收到 `OnControlAvailable()`。若超时，先检查 App 是否还在连接。 |
| 申请 | 发送最多等待 1 秒，再等 2 秒接收申请应答。被拒时输出 `ack.reason`。 |
| 释放 | 获准后立即发起释放，等待 `OnReleaseControlAck()` 中的 `error_code == 0`。 |
| 异常 | 失权、断连或等待超时时终止流程，再次尝试前先核实控制权归属。 |

本例只验证控制权交接，程序不会发送运动命令。同步调用和等待都在应用线程执行。表中的时限由示例自行设置。

::: details 展开 C++ 示例源码
```cpp
#include <chrono>
#include <condition_variable>
#include <iostream>
#include <memory>
#include <mutex>
#include <string>
#include "robot_sdk/dog_handler.hpp"

using namespace robot_sdk;
using namespace std::chrono_literals;

struct Handoff final : IDogDataCallback, IDogControlCallback {
    enum class Step { waiting, available, granted, released, stopped };

    std::mutex mutex;
    std::condition_variable changed;
    Step step = Step::waiting;
    std::string reason;

    void report(Step next, const std::string& why = {}) {
        std::lock_guard<std::mutex> lock(mutex);
        if (step == Step::stopped || step == Step::released) return;
        if (next == Step::available && step != Step::waiting) return;
        reason = why;
        step = next;
        changed.notify_one();
    }

    void OnControlAvailable(const ControlAvailableInfo&) override {
        report(Step::available);
    }
    void OnControlLost(const ControlLostInfo&) override {
        report(Step::stopped, "control lost");
    }
    void OnTakeControlAck(const TakeControlAck& ack) override {
        report(ack.error_code == 0 ? Step::granted : Step::stopped, ack.reason);
    }
    void OnReleaseControlAck(const ReleaseControlAck& ack) override {
        report(ack.error_code == 0 ? Step::released : Step::stopped, ack.reason);
    }

    bool wait(Step expected, std::chrono::seconds timeout, const char* label) {
        std::unique_lock<std::mutex> lock(mutex);
        bool ready = changed.wait_for(lock, timeout, [&] {
            return step == expected || step == Step::stopped;
        });
        if (ready && step == expected) return true;
        auto message = ready ? reason : "timeout";
        lock.unlock();
        std::cerr << label << ": " << (message.empty() ? "denied" : message) << '\n';
        return false;
    }
};

int main(int argc, char** argv) {
    if (argc != 2) return 1;
    auto cb = std::make_shared<Handoff>();
    SDKClient client;
    auto dog = client.GetDogHandler();
    dog->SetDataCallback(cb);
    dog->SetControlCallback(cb);
    client.SetConnectionStateHandler([cb](const ConnectionStateEvent& e) {
        if (e.old_state == ConnectionState::CONNECTED &&
            e.new_state != ConnectionState::CONNECTED) {
            cb->report(Handoff::Step::stopped, "connection interrupted");
        }
    });
    if (auto ec = client.Connect(argv[1], "8082", true)) {
        std::cerr << ec.message() << '\n';
        return 1;
    }

    using Step = Handoff::Step;
    bool ok = false;
    if (cb->wait(Step::available, 30s, "availability") && client.IsConnected()) {
        if (auto ec = dog->TakeControl(1000)) {
            std::cerr << "TakeControl: " << ec.message() << '\n';
        } else if (cb->wait(Step::granted, 2s, "request") && client.IsConnected()) {
            if (auto ec = dog->ReleaseControl(1000)) {
                std::cerr << "ReleaseControl: " << ec.message() << '\n';
            } else {
                ok = cb->wait(Step::released, 2s, "release");
            }
        }
    }
    const auto ec = client.Disconnect(true);
    if (ec) std::cerr << ec.message() << '\n';
    return ok && !ec ? 0 : 1;
}
```
:::

## Lowlevel 关节控制 {#lowlevel}

[URDF 模型](./03-hardware-interfaces-and-system-architecture.md#urdf-models)使用 `FBL_FOOT_JOINT` 等关节名，SDK 示例则查找 `fl4_foot` 等名称。将仿真数据用于实机前，应读取当前会话的 `joint_names` 并逐项核对映射。

要设置整机运动速度，可使用 [`MoveVelocity()`](#movevelocity)。当应用需要逐个关节计算目标时，v1.0.1 提供独立的 Lowlevel 会话。普通控制权申请和 Lowlevel 会话准入各有自己的应答。

<SdkFlow variant="levels" />

| 在 `dog` 上调用的接口 | 应用如何判断结果 |
| --- | --- |
| `EnterLowlevel(request_id)` | 同一次申请及重试沿用同一请求标识。收到 `granted` 后，SDK 缓存设备分配的会话标识。 |
| `IsLowlevelActive()` | 等待返回 `true`，再核对元数据和首帧有效的[关节反馈](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback)。 |
| `GetLowlevelMetadata()` | 按本次会话的 `joint_names`、`imu_names` 建立名称映射，每次重新进入都要核对。 |
| `JointControl(targets)` | 目标帧发往 UDP 8083，协议无逐帧应答。用本机 UDP 8084 收到的反馈对照目标值与实测值。 |
| `QueryLowlevelState()` | SDK 自动复用缓存的标识。查询应答为 `released` 时，SDK 将本地活动状态清为 `false`。 |
| `ExitLowlevel()` | 先停止发送循环。收到 `accepted` 后，SDK 清除活动状态并停止监听 8084。 |

每个 `JointControlTarget` 用 `joint_name` 指定关节，目标字段包括位置 `position`（rad）、速度 `velocity`（rad/s）、前馈力矩 `effort`（N·m）、刚度 `kp` 和阻尼 `kd`。**部分更新会让省略的关节沿用上一帧目标。** 首次发送前应按本次会话核实的基准状态初始化全部目标，断连后丢弃缓存目标。

会话未激活时，`JointControl()` 返回 `std::errc::operation_not_permitted`。若返回 `std::errc::invalid_argument`，检查关节名是否未知或重复、数值是否有限、增益是否为负。参见[四足示例](./10-examples-and-troubleshooting.md#dog-lowlevel)和 [v1.0.1 官方接口说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md)。
