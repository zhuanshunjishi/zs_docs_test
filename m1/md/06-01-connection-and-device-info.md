# 连接与设备信息

[接口概览](./06-sdk-api-reference.md) | [通用参数和返回值](./06-sdk-api-reference.md#通用参数和返回值)

## 构造与连接

### SDKClient

v1.0.1 中，连接与设备查询由 `SDKClient` 负责。需要状态回调时，在 `Connect()` 前通过 [`client.GetDogHandler()`](./06-sdk-api-reference.md#sdk-versions) 取得 `DogHandler` 并[注册回调](./06-03-data-reporting.md#回调设置)。

```cpp
SDKClient(
    ErrorHandler error_callback = [](const std::error_code&) {},
    ConnectionConfig connection_config = ConnectionConfig(),
    TransportProtocol type = TransportProtocol::Udp);
```

创建 `robot_sdk::SDKClient` 实例。`error_callback` 接收 SDK 错误，`connection_config` 指定[超时与重连策略](#connection-config)，`type` 选择[传输协议](./07-callbacks-data-types-and-status-reference.md#transportprotocol)。默认使用 `TransportProtocol::Udp`，也可选 `TransportProtocol::WebSocket`。

#### ConnectionConfig {#connection-config}

| 字段 | 说明 |
| --- | --- |
| `connect_timeout_ms` | 连接和握手超时时间，默认 5000 ms，最小 500 ms |
| `auto_reconnect` | 是否开启自动重连，默认 `false` |
| `reconnect_interval_ms` | 自动重连间隔，默认 1000 ms，最小 500 ms。仅在 `auto_reconnect` 为 `true` 时生效 |
| `session_recovery` | [逻辑会话恢复策略](#session-recovery-config)，默认开启。`auto_reconnect` 单独控制传输重连 |

### Connect

```cpp
std::error_code Connect(
    std::string ip, std::string port, bool block = false,
    ConnectHandler handler = [](const std::error_code&) {});
```

`Connect()` 先建立传输连接，再与机器人完成协议握手。同步调用检查函数返回值，异步调用还要在 `ConnectHandler` 中检查本次连接结果。用 [`GetConnectionState()`](#getconnectionstate) 可区分正在连接、握手中和已连接。

从 SDK v0.2.3 起，首次连接因传输、握手、协议不匹配或控制被拒绝而失败后，可在同一个 `SDKClient` 实例上再次调用 `Connect()`。异步连接应等待本次失败结果再由应用线程发起重试。

| 参数 | 说明 |
| --- | --- |
| `ip` | 机器人地址，例如 `192.168.234.1` 或 `192.168.168.168` |
| `port` | UDP 通常使用 `8082`，WebSocket 使用 `8081` |
| `block` | `false`：异步连接；`true`：阻塞等待连接完成 |
| `handler` | 异步连接结果回调 |

```cpp
SDKClient client;
auto ec = client.Connect("192.168.234.1", "8082", true);
if (ec) {
    std::cerr << "connect failed: " << ec.message() << std::endl;
}
```

### Disconnect

```cpp
std::error_code Disconnect(
    bool block = false,
    DisConnectHandler handler = [](const std::error_code&) {});
```

`Disconnect()` 主动断开连接。UDP 模式下，SDK 先发送断开通知再释放连接资源。`Disconnect(true)` 等待断开完成。异步调用可在 `DisConnectHandler` 中读取结果。

### IsConnected

```cpp
bool IsConnected() const;
```

握手成功并处于 [`ConnectionState::CONNECTED`](#getconnectionstate) 时，`IsConnected()` 返回 `true`。发送普通控制命令前还需[确认控制权](./05-sdk-control-flow-and-task-handling.md#控制权处理流程)。

### GetConnectionState

```cpp
ConnectionState GetConnectionState() const;
```

`GetConnectionState()` 返回当前连接状态。

| 枚举值 | 整数值 | 含义 |
| --- | ---: | --- |
| `DISCONNECTING` | 0 | 断开中 |
| `DISCONNECTED` | 1 | 已断开 |
| `CONNECTING` | 2 | 连接中 |
| `HANDSHAKING` | 3 | 握手中 |
| `CONNECTED` | 4 | 已连接 |
| `RECONNECTING` | 5 | 自动重连中 |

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

在调用 `Connect()` 前通过 `client.SetConnectionStateHandler()` 注册监听函数。连接变化事件在 SDK 控制线程串行派发，耗时操作放在应用线程。

回调只将事件快照放入队列。应用线程负责输出原状态、新状态、原因、重试次数、错误码和详情。运行时传入机器人 IP，程序连接成功后观察约 5 秒，再主动断开。5 秒是示例的观察窗口。正常运行可验证注册和主动断开，实际发生连接异常时才会出现相应恢复事件。

| 日志中的 `reason` | [v1.0.1 枚举项](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp#L18-L42) | 含义 |
| --- | --- | --- |
| 0 / 1 | `CONNECT` / `SESSION_HEALTH_TIMEOUT` | 首次连接 / 状态上报超时 |
| 2 / 3 | `SESSION_RECOVERY_STARTED` / `SESSION_RECOVERY_ATTEMPT` | 开始恢复逻辑会话 / 尝试重新握手 |
| 4 / 5 | `SESSION_RECOVERY_SUCCEEDED` / `SESSION_RECOVERY_FAILED` | 会话恢复成功 / 失败 |
| 6 / 7 / 8 | `TRANSPORT_RECOVERY_STARTED` / `TRANSPORT_RECOVERY_SUCCEEDED` / `TRANSPORT_RECOVERY_FAILED` | 传输重连开始 / 成功 / 失败 |
| 9 | `USER_DISCONNECT` | 应用主动断开 |

::: details 查看完整的连接事件记录程序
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

开启传输重连后，SDK 重建通道并收到成功的握手应答时仍处于 `RECONNECTING`，还要接收新的有效 `RobotState` 才能恢复。本例使用默认的传输重连关闭配置。失效后应重新核对[控制权](./05-sdk-control-flow-and-task-handling.md#control-recovery)、任务进度和 [Lowlevel 会话](./09-lowlevel.md#session)。详见[恢复失败排查](./08-examples-and-troubleshooting.md#recovery-errors)。

## 版本和设备信息

| 函数 | 原型 | 说明 |
| --- | --- | --- |
| `Version` | `const std::string& Version() const` | SDK 版本 |
| `ProtocolVersion` | `const std::string& ProtocolVersion() const` | 通信协议版本 |
| `SystemVersion` | `const std::string& SystemVersion() const` | 握手得到的机器人系统版本 |
| `GetDeviceInfo` | `DeviceInfo GetDeviceInfo() const` | 获取握手缓存的机型和序列号 |

```cpp
struct DeviceInfo {
    DeviceType device_type = DeviceType::UNKNOWN;
    std::string sn;
};
```

已有连接时，在握手成功后读取缓存信息。

```cpp
if (client.IsConnected()) {
    const auto info = client.GetDeviceInfo();
    std::cout << DeviceTypeName(info.device_type)
              << " / " << info.sn << std::endl;
}
```

连接成功前或断开后，`device_type` 可能为 `DeviceType::UNKNOWN`，`sn` 可能为空。

## M1 机型判断

握手成功后，调用 [`GetDeviceInfo()`](#版本和设备信息) 读取缓存的 `device_type` 和 `sn`，按[机型枚举](./07-callbacks-data-types-and-status-reference.md#deviceinfo-和-devicetype)判断当前设备支持的功能。

调用当前机型不支持的操作时，SDK 在本地返回 [`Errc::UnsupportedDeviceOperation`](./06-sdk-api-reference.md#errors)，并跳过命令发送。

回充、离桩、外设电源和状态 LED 取决于设备硬件与系统配置。完整的接口支持范围见[M1 接口能力表](./06-sdk-api-reference.md#capabilities)。

完整的接口组合方式见 [M1 示例程序与故障排查](./08-examples-and-troubleshooting.md)。
