# M1 机器人控制 {#m1机器人控制}

<script setup>
import MotionGuide from '../.vitepress/theme/MotionGuide.vue'
</script>

[接口概览](./06-sdk-api-reference.md) | [通用参数和返回值](./06-sdk-api-reference.md#通用参数和返回值)

使用 `auto dog = client.GetDogHandler();` 获取 [`DogHandler`](./06-sdk-api-reference.md#sdk-versions)，再通过 `dog` 调用本页方法。普通运动命令需要核对[控制权和当前姿态](./05-sdk-control-flow-and-task-handling.md#控制权处理流程)。[只验证控制权交接](#handoff) · [关节级控制](#lowlevel)

## 控制权

### TakeControl

```cpp
std::error_code TakeControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`TakeControl()` 提交普通控制权申请。按[通用参数](./06-sdk-api-reference.md#command-results)检查提交和发送结果。在 [`OnTakeControlAck()`](./07-callbacks-data-types-and-status-reference.md#控制权应答结构) 中，`ack.error_code == 0` 表示申请成功，失败时可查看 `ack.reason`。

### ReleaseControl

```cpp
std::error_code ReleaseControl(
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

应用结束控制时调用 `ReleaseControl()`。在 [`OnReleaseControlAck()`](./07-callbacks-data-types-and-status-reference.md#控制权应答结构) 中检查 `ack.error_code`，值为 `0` 表示释放成功。

控制权的申请、接管和恢复流程见 [M1 SDK 控制流程](./05-sdk-control-flow-and-task-handling.md#控制权机制)。

## 安全控制

### SoftEmergencyStop

```cpp
std::error_code SoftEmergencyStop(
    bool on, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

触发或解除软件急停。`on == true` 触发急停，`on == false` 解除急停。软件急停不受普通控制权限制，但不能代替机身硬急停。 急停位置及操作见[设备使用与维护](./02-operation-and-maintenance.md#硬急停)。

机器人通过 [`IDogControlCallback`](./07-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 的 `OnSoftEmergencyStop(bool on)` 应答。在[机器人状态](./07-callbacks-data-types-and-status-reference.md#robotstate)中读取 `software_emergency_status`，核对软件急停状态。

## 姿态控制

以下接口都只有公共参数 `timeout_ms` 和 `handler`：

| 函数 | 原型 | 功能 |
| --- | --- | --- |
| `StandUp` | `std::error_code StandUp(int timeout_ms = 0, WriteHandler handler = ...)` | 站立 |
| `Walk` | `std::error_code Walk(int timeout_ms = 0, WriteHandler handler = ...)` | 切换到可移动的行走姿态 |
| `BalanceStandUp` | `std::error_code BalanceStandUp(int timeout_ms = 0, WriteHandler handler = ...)` | 平衡站立 |
| `LieDown` | `std::error_code LieDown(int timeout_ms = 0, WriteHandler handler = ...)` | 卧倒 |
| `Stair` | `std::error_code Stair(int timeout_ms = 0, WriteHandler handler = ...)` | 登阶姿态 |
| `Crawl` | `std::error_code Crawl(int timeout_ms = 0, WriteHandler handler = ...)` | 匍匐 |
| `CrawlWalk` | `std::error_code CrawlWalk(int timeout_ms = 0, WriteHandler handler = ...)` | 匍匐行走 |
| `Climb` | `std::error_code Climb(int timeout_ms = 0, WriteHandler handler = ...)` | 爬高台 |
| `Gait` | `std::error_code Gait(int timeout_ms = 0, WriteHandler handler = ...)` | 精细步态 |
| `Slim` | `std::error_code Slim(int timeout_ms = 0, WriteHandler handler = ...)` | 瘦身过窄道 |
| `PosControl` | `std::error_code PosControl(int timeout_ms = 0, WriteHandler handler = ...)` | 切换到位控姿态 |
| `SkWalk` | `std::error_code SkWalk(int timeout_ms = 0, WriteHandler handler = ...)` | 同膝行走 |
| `Sand` | `std::error_code Sand(int timeout_ms = 0, WriteHandler handler = ...)` | 沙地姿态 |
| `ReverseHeadTail` | `std::error_code ReverseHeadTail(int timeout_ms = 0, WriteHandler handler = ...)` | 调换头尾方向 |
| `Locked` | `std::error_code Locked(int timeout_ms = 0, WriteHandler handler = ...)` | 锁定关节位置 |

使用 `ReverseHeadTail()` 等机型相关接口前，按握手返回的 [M1 设备类型](./06-sdk-api-reference.md#capabilities)检查支持范围。

<MotionGuide />

姿态完成条件见[官方运动状态表](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_state_zh.md#L26-L43)。`ReverseHeadTail()` 影响前后方向，确认时查看 `RobotState::head_direction`。

发出 `StandUp()` 后，通过 [`RobotState::motion_status`](./07-callbacks-data-types-and-status-reference.md#motionstatus) 跟踪姿态。站立过程中通常为 `MOTION_STATUS_STAND_UP`，完成后变为 `MOTION_STATUS_WALK`，此时可以接收移动指令。`Locked()` 会保持当前关节位置，下发其他姿态命令会解除锁定。

调用 `dog->Walk()` 后，通过 `IDogControlCallback::OnWalk()` 核对应答，再用 `RobotState::motion_status` 确认姿态是否已切换到 `MOTION_STATUS_WALK`。

## 运动控制

`Move(left_right, forward_back, yaw)` 先写横向比例，再写前后比例。`MoveVelocity(x, y, yaw)` 先写前后速度，再写横向速度。两者的前两个参数顺序和单位都不同。

### Move

```cpp
std::error_code Move(
    float left_right, float forward_back, float yaw,
    int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

`Move()` 按比例设置左右平移、前后移动和旋转速度。如需用 m/s 和 rad/s 指定速度，参见 [`MoveVelocity()`](#movevelocity)。

| 参数 | 范围 | 说明 |
| --- | --- | --- |
| `left_right` | `[-1.0, 1.0]` | 左右平移比例，正数左移，负数右移 |
| `forward_back` | `[-1.0, 1.0]` | 前后移动比例，正数前进，负数后退 |
| `yaw` | `[-1.0, 1.0]` | 旋转比例，正数左转，负数右转 |

实际速度由 [`SetSpeed()`](#setspeed) 当前速度档位决定。机器人侧通常只维持最新一条 `Move()` 指令约 1 s，连续运动建议以 10 至 20 Hz 周期发送。

### MoveVelocity

```cpp
std::error_code MoveVelocity(
    float x, float y, float yaw, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

按物理单位发送机体坐标系下的速度。`x` 为前后速度，正向朝前，`y` 为横向速度，正向朝左，两者单位均为 m/s。`yaw` 为绕竖直轴的角速度，单位为 rad/s，正向遵循右手定则。

SDK 对 `NaN` 和无穷值返回 `std::errc::invalid_argument`。有限值按原值发送，机器人侧按 [`SetSpeed()`](#setspeed) 档位限速。连续运动建议按 10 至 20 Hz 发送。异步发送结果见 [`WriteHandler`](./06-sdk-api-reference.md#command-results)，实际速度见 [`OnSpeedData()`](./06-03-data-reporting.md#speed-measurement)。[接口说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L365-L388)

### PosMove

```cpp
std::error_code PosMove(
    PosControlCmd cmd, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

先调用 [`PosControl()`](#姿态控制)，确认 `motion_status` 已变为 `MOTION_STATUS_POS_CONTROL` 后再发送目标位姿。下列字段在 v1.0.1 中默认归零，发送前逐轴检查。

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

`x/y/z` 单位为 m，`roll/pitch/yaw` 单位为 rad。

**机身姿态前提**　使用 `Turn()`、`ControlHead()` 或 `HighLowStance()` 前，先请求 [`BalanceStandUp()`](#姿态控制)，再确认 `motion_status` 为 `MOTION_STATUS_BALANCE_STAND`。[三个接口的参数说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L411-L463)

### Turn

```cpp
std::error_code Turn(
    int direction, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

平衡站立时，`Turn()` 调整**机身横滚**。`direction` 为 `0` 时恢复中立，`1` 向左倾，`2` 向右倾。其他值返回 `std::errc::invalid_argument`。改变行进朝向时，查看 [`MoveVelocity()` 的偏航角速度](#movevelocity)。

### ControlHead

```cpp
std::error_code ControlHead(
    float left_right, float up_down, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

平衡站立时，`left_right` 调整左右探头，正值向左。`up_down` 调整抬头低头，正值向上。两个参数均在 `[-1.0, 1.0]` 内，越界返回 `std::errc::invalid_argument`。

### HighLowStance

```cpp
std::error_code HighLowStance(
    int stance, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

调整身体高低站姿：`0` 恢复，`1` 高站姿，`2` 低站姿。

### SetSpeed

```cpp
std::error_code SetSpeed(
    int speed_level, int timeout_ms = 0,
    WriteHandler handler = [](const std::error_code&, std::size_t) {});
```

设置 [`Move()`](#move) 的速度档位：`1` 低速，`2` 中速，`3` 高速。其他值返回参数错误。速度档位越高，横向移动和旋转的组合范围越小。

## 控制权申请与释放示例 {#handoff}

本例演示 **SDK 作为观察方，在 App 断开后接手并释放控制权**。开始时由 App 持有控制权，确认允许交接后再运行，程序只接收一个机器人 IP 参数。若本客户端最先完成握手且已持权，请按[首个客户端流程](./05-sdk-control-flow-and-task-handling.md#控制权规则)处理，跳过观察方的等待和申请。

| 阶段 | 判断与处理 |
| --- | --- |
| 等待可申请 | 最长等待 30 秒收到 `OnControlAvailable()`。若超时，先检查 App 是否还在连接。 |
| 申请 | 发送最多等待 1 秒，再等 2 秒接收申请应答。被拒时输出 `ack.reason`。 |
| 释放 | 获准后立即发起释放，等待 `OnReleaseControlAck()` 中的 `error_code == 0`。 |
| 异常 | 失权、断连或等待超时时终止流程，再次尝试前先核实控制权归属。 |

本例只申请和释放控制权。同步调用和等待都在应用线程执行。表中的时限由示例自行设置。

::: details 展开交接示例源码（C++17）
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

需要按关节计算目标时，先核对 [Lowlevel 会话与反馈](./09-lowlevel.md#session)。普通控制权申请和低层会话准入各有独立的结果。

<SdkFlow variant="levels" />

[核对关节名称和首帧](./09-lowlevel.md#joint-map) · [从独立包迁移](./09-lowlevel.md#standalone)
