# L2 连接与设备信息

[SDK 接口参考](./07-sdk-api-reference.md) | [SDK 快速开始](./06-sdk-quickstart.md)

## 构造与连接

### SDKClient

在开发主机上创建客户端。构造函数接收错误回调、连接配置和传输协议。创建对象后，先[注册回调](./07-03-data-reporting.md#回调注册)，再调用 [`Connect()`](#connect) 与目标机器人握手。

```cpp
SDKClient(
    ErrorHandler error_callback = [](const std::error_code&) {},
    ConnectionConfig connection_config = ConnectionConfig(),
    TransportProtocol type = TransportProtocol::Udp);
```

#### ConnectionConfig {#connection-config}

| 字段 | 默认值 | 说明 |
| --- | ---: | --- |
| `connect_timeout_ms` | 5000 ms | 连接和握手超时，最小 500 ms |
| `auto_reconnect` | `false` | 是否自动重连 |
| `reconnect_interval_ms` | 1000 ms | 自动重连间隔，最小 500 ms。仅在 `auto_reconnect` 为 `true` 时生效 |
| `session_recovery` | [SessionRecoveryConfig](#session-recovery-config) | 单独配置逻辑会话恢复，与 `auto_reconnect` 分别生效 |

### Connect

```cpp
std::error_code Connect(
    std::string ip, std::string port, bool block = false,
    ConnectHandler handler = [](const std::error_code&) {});
```

`Connect()` 先建立传输通道，再与机器人完成协议握手。同步调用检查返回的 [`std::error_code`](./07-sdk-api-reference.md#通用参数和返回值)，异步调用还要检查 `ConnectHandler` 收到的连接结果。

| 参数 | 说明 |
| --- | --- |
| `ip` | 机器人 IP 地址 |
| `port` | UDP 使用 `8082`，WebSocket 使用 `8081` |
| `block` | `true` 时等待连接成功或失败。默认值 `false` 表示异步连接 |
| `handler` | 异步连接完成后，SDK 调用该函数报告结果 |

### Disconnect

```cpp
std::error_code Disconnect(
    bool block = false,
    DisConnectHandler handler = [](const std::error_code&) {});
```

主动断开连接并释放内部通信资源。主动断开不会触发自动重连。

### 连接状态

只需判断是否已连接时，调用 `IsConnected()`。排查连接问题时，使用 `GetConnectionState()` 区分正在连接、正在握手和已连接等阶段。[握手失败排查](./10-examples-and-troubleshooting.md#ping-正常但握手失败)

```cpp
bool IsConnected() const;
ConnectionState GetConnectionState() const;
```

下方示例按 v1.0.1 的枚举值记录状态。`0` 表示 `DISCONNECTING`，`1` 表示 `DISCONNECTED`，`2` 表示 `CONNECTING`，`3` 表示 `HANDSHAKING`，`4` 表示 `CONNECTED`，`5` 表示 `RECONNECTING`。

**处于 `HANDSHAKING` 时查看 `ConnectionStateEvent::reason`。** `CONNECT` 表示首次连接。`SESSION_RECOVERY_` 开头的原因表示在原有传输通道上恢复会话。此时通道仍可保持打开，`IsConnected()` 返回 `false`，应暂停普通命令，等待连接恢复。

## 逻辑会话恢复与传输重连 {#recovery}

`session_recovery.enabled` 决定逻辑会话失效后是否在原通道重新握手。`auto_reconnect` 决定传输通道故障后是否重建连接。即使 `auto_reconnect` 为 `false`，默认仍会尝试恢复逻辑会话。

<SdkFlow variant="recovery" />

### SessionRecoveryConfig {#session-recovery-config}

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `enabled` | `true` | 允许在当前通道上重新握手 |
| `state_timeout_ms` | 2800 ms | 握手后的 RobotState 最大允许间隔，也是传输重连收到握手应答后等待新状态的上限。最小 500 ms |
| `max_attempts` | 4 | 单次恢复过程最多尝试握手的次数，最小 1 |
| `retry_interval_ms` | 500 ms | 两次重试之间的等待时间，最小 1 ms |
| `max_duration_ms` | 5000 ms | 恢复结果未确定时的总时间预算。设备明确拒绝握手时按尝试次数限制。最小 1 ms |

构造客户端前设置恢复策略。即使关闭逻辑会话恢复，`Connect()` 仍会检查数值参数，非法参数会返回 `std::errc::invalid_argument`。

### ConnectionStateEvent {#connection-events}

回调只将事件快照放入队列。应用线程负责输出原状态、新状态、原因、重试次数、错误码和详情。运行时传入机器人 IP，程序连接成功后观察约 5 秒，再主动断开。5 秒是示例的观察窗口。正常运行可验证注册和主动断开，实际发生连接异常时才会出现相应恢复事件。

| 日志中的 `reason` | [v1.0.1 枚举项](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp#L18-L42) | 含义 |
| --- | --- | --- |
| 0 / 1 | `CONNECT` / `SESSION_HEALTH_TIMEOUT` | 首次连接 / 状态上报超时 |
| 2 / 3 | `SESSION_RECOVERY_STARTED` / `SESSION_RECOVERY_ATTEMPT` | 开始恢复逻辑会话 / 尝试重新握手 |
| 4 / 5 | `SESSION_RECOVERY_SUCCEEDED` / `SESSION_RECOVERY_FAILED` | 会话恢复成功 / 失败 |
| 6 / 7 / 8 | `TRANSPORT_RECOVERY_STARTED` / `TRANSPORT_RECOVERY_SUCCEEDED` / `TRANSPORT_RECOVERY_FAILED` | 传输重连开始 / 成功 / 失败 |
| 9 | `USER_DISCONNECT` | 应用主动断开 |

::: details 展开 C++ 示例源码
```cpp
#include <chrono>
#include <iostream>
#include <memory>
#include <mutex>
#include <thread>
#include <vector>
#include "robot_sdk/sdk_client.hpp"

using namespace robot_sdk;

struct EventLog {
    std::mutex mutex;
    std::vector<ConnectionStateEvent> pending;

    void flush() {
        std::vector<ConnectionStateEvent> batch;
        {
            std::lock_guard<std::mutex> lock(mutex);
            batch.swap(pending);
        }
        for (const auto& e : batch) {
            std::cout << "state " << static_cast<int>(e.old_state)
                      << " -> " << static_cast<int>(e.new_state)
                      << " reason=" << static_cast<int>(e.reason)
                      << " attempt=" << e.recovery_attempt
                      << "/" << e.recovery_max_attempts
                      << " error=" << e.error.value()
                      << " detail=" << e.detail << '\n';
        }
    }
};

int main(int argc, char** argv) {
    if (argc != 2) return 1;
    auto log = std::make_shared<EventLog>();
    std::error_code result;
    {
        ConnectionConfig config;
        config.session_recovery.enabled = true;
        config.auto_reconnect = false;
        SDKClient client([](const std::error_code&) {}, config);
        client.SetConnectionStateHandler([log](const ConnectionStateEvent& e) {
            std::lock_guard<std::mutex> lock(log->mutex);
            log->pending.push_back(e);
        });

        result = client.Connect(argv[1], "8082", true);
        if (!result) {
            for (int i = 0; i < 50; ++i) {
                std::this_thread::sleep_for(std::chrono::milliseconds(100));
                log->flush();
            }
            result = client.Disconnect(true);
        }
    }
    log->flush();
    if (result) std::cerr << result.message() << '\n';
    return result ? 1 : 0;
}
```
:::

开启传输重连后，SDK 重建通道并收到成功的握手应答时仍处于 `RECONNECTING`，还要接收新的有效 `RobotState` 才能恢复。本例使用默认的传输重连关闭配置。失效后应重新核对[控制权](./09-control-ownership-tasks-and-peripherals.md#control-recovery)、任务进度和 [Lowlevel 会话](./07-02-robot-control.md#lowlevel)。详见[恢复失败排查](./10-examples-and-troubleshooting.md#recovery-errors)。

## 版本和设备信息

| 接口 | 说明 |
| --- | --- |
| `Version()` | SDK 版本，连接前可用 |
| `ProtocolVersion()` | SDK 通信协议版本，连接前可用 |
| `SystemVersion()` | 机器人系统版本，握手成功后有效 |
| `GetDeviceInfo()` | 设备类型和序列号，握手成功后有效 |

```cpp
const auto info = client.GetDeviceInfo();
std::cout << DeviceTypeName(info.device_type) << '\n';
std::cout << info.sn << '\n';
```
