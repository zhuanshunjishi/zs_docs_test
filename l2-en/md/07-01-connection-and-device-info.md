# Genisom L2 Connection and Device Information

[SDK API Reference](./07-sdk-api-reference.md) | [SDK Quickstart](./06-sdk-quickstart.md)

## Construction and Connection

### SDKClient

Create a client on the development host. The constructor accepts an error callback, connection settings, and a transport protocol. [Register callbacks](./07-03-data-reporting.md#callback-registration) before calling [`Connect()`](#connect) to start the robot handshake.

```cpp
SDKClient(
    ErrorHandler error_callback = [](const std::error_code&) {},
    ConnectionConfig connection_config = ConnectionConfig(),
    TransportProtocol type = TransportProtocol::Udp);
```

#### ConnectionConfig {#connection-config}

| Field | Default | Description |
| --- | ---: | --- |
| `connect_timeout_ms` | 5000 ms | Connection and handshake timeout. The minimum is 500 ms. |
| `auto_reconnect` | `false` | Whether to reconnect automatically |
| `reconnect_interval_ms` | 1000 ms | Automatic reconnection interval. The minimum is 500 ms. Applies only when `auto_reconnect` is `true`. |
| `session_recovery` | [SessionRecoveryConfig](#session-recovery-config) | Controls logical session recovery independently of `auto_reconnect`. |

### Connect

```cpp
std::error_code Connect(
    std::string ip, std::string port, bool block = false,
    ConnectHandler handler = [](const std::error_code&) {});
```

`Connect()` opens the transport connection and negotiates the protocol with the robot. For a blocking call, check the returned [`std::error_code`](./07-sdk-api-reference.md#common-parameters-and-return-values). For an asynchronous call, also check the connection result delivered to `ConnectHandler`.

| Parameter | Description |
| --- | --- |
| `ip` | Robot IP address |
| `port` | Use `8082` for UDP and `8081` for WebSocket. |
| `block` | Set to `true` to wait for success or failure. The default, `false`, starts an asynchronous connection. |
| `handler` | The SDK calls this function with the result when an asynchronous connection attempt finishes. |

### Disconnect

```cpp
std::error_code Disconnect(
    bool block = false,
    DisConnectHandler handler = [](const std::error_code&) {});
```

Close the connection and release internal communication resources. Calling `Disconnect()` does not trigger automatic reconnection.

### Connection State

Use `IsConnected()` for a yes-or-no connection check. To distinguish the connection and handshake stages, call `GetConnectionState()`. See [handshake troubleshooting](./10-examples-and-troubleshooting.md#ping-succeeds-but-the-handshake-fails).

```cpp
bool IsConnected() const;
ConnectionState GetConnectionState() const;
```

In v1.0.1, the state numbers printed by the example are `0 DISCONNECTING`, `1 DISCONNECTED`, `2 CONNECTING`, `3 HANDSHAKING`, `4 CONNECTED` and `5 RECONNECTING`.

**If the state is `HANDSHAKING`, check `ConnectionStateEvent::reason`.** `CONNECT` identifies the initial handshake. A reason beginning with `SESSION_RECOVERY_` describes a new handshake over the existing transport. During this recovery, `IsConnected()` returns `false`. Pause ordinary commands until a new valid state report confirms recovery.

## Session and transport recovery {#recovery}

`session_recovery.enabled` controls whether the SDK repeats the handshake on the existing transport. `auto_reconnect` controls whether it rebuilds a failed transport. A client can recover a logical session while `auto_reconnect` is `false`.

<SdkFlow variant="recovery" />

### SessionRecoveryConfig {#session-recovery-config}

| Field | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Retry the handshake on the current transport |
| `state_timeout_ms` | 2800 ms | Maximum age of RobotState after a handshake and the wait for a fresh report after a transport recovery ACK. Minimum 500 ms. |
| `max_attempts` | 4 | Maximum handshake attempts per recovery episode. Minimum 1. |
| `retry_interval_ms` | 500 ms | Delay between retries. Minimum 1 ms. |
| `max_duration_ms` | 5000 ms | Time budget when the outcome is indeterminate. Explicit rejections are bounded by the attempt count. Minimum 1 ms. |

`Connect()` checks these values even when session recovery is disabled. It returns `std::errc::invalid_argument` for invalid settings. Set the policy before constructing the client.

### ConnectionStateEvent {#connection-events}

The callback copies each event into a queue. The application thread prints the old and new states, reason, retry count, error code and details. Pass the robot IP as the only argument. After a successful connection, the example observes events for about five seconds and disconnects. The observation window belongs to this example. A normal run verifies registration and voluntary disconnection. Recovery events appear only when a relevant failure occurs.

| `reason` in the log | [v1.0.1 enum](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp#L18-L42) | Meaning |
| --- | --- | --- |
| 0 / 1 | `CONNECT` / `SESSION_HEALTH_TIMEOUT` | Initial connection / stale state reports |
| 2 / 3 | `SESSION_RECOVERY_STARTED` / `SESSION_RECOVERY_ATTEMPT` | Session recovery begins / handshake attempt |
| 4 / 5 | `SESSION_RECOVERY_SUCCEEDED` / `SESSION_RECOVERY_FAILED` | Session recovery succeeded / failed |
| 6 / 7 / 8 | `TRANSPORT_RECOVERY_STARTED` / `TRANSPORT_RECOVERY_SUCCEEDED` / `TRANSPORT_RECOVERY_FAILED` | Transport recovery started / succeeded / failed |
| 9 | `USER_DISCONNECT` | Explicit disconnection |

::: details Show C++ example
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

Transport recovery stays in `RECONNECTING` until the handshake succeeds and the SDK receives a fresh valid `RobotState`. The example leaves transport reconnection disabled. After any session or transport loss, recheck [ownership](./09-control-ownership-tasks-and-peripherals.md#control-recovery), task status, and the [Lowlevel session](./07-02-robot-control.md#lowlevel). See [recovery errors](./10-examples-and-troubleshooting.md#recovery-errors).

## Version and Device Information

| API | Description |
| --- | --- |
| `Version()` | SDK version, available before connecting |
| `ProtocolVersion()` | SDK communication protocol version, available before connecting |
| `SystemVersion()` | Robot system version, valid after a successful handshake |
| `GetDeviceInfo()` | Device type and serial number, valid after a successful handshake |

```cpp
const auto info = client.GetDeviceInfo();
std::cout << DeviceTypeName(info.device_type) << '\n';
std::cout << info.sn << '\n';
```
