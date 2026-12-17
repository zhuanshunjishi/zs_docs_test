# Connection and Device Information

[Overview of interfaces](./06-sdk-api-reference.md) | [Common parameters and return values](./06-sdk-api-reference.md#common-parameters-and-return-values)

## Construct & Connect

### SDKClient

In v1.0.1, `SDKClient` owns the connection and device queries. To receive state reports, obtain the handler with [`client.GetDogHandler()`](./06-sdk-api-reference.md#sdk-versions) and [register callbacks](./06-03-data-reporting.md#callback-settings) before `Connect()`.

```cpp
SDKClient(
    ErrorHandler error_callback = [](const std::error_code&) {},
    ConnectionConfig connection_config = ConnectionConfig(),
    TransportProtocol type = TransportProtocol::Udp);
```

Create a `robot_sdk::SDKClient` instance. Use `error_callback` for SDK errors, `connection_config` for [timeouts and reconnection](#connection-config), and `type` for the [transport protocol](./07-callbacks-data-types-and-status-reference.md#transportprotocol). The default is `TransportProtocol::Udp`. You can also select `TransportProtocol::WebSocket`.

#### ConnectionConfig {#connection-config}

| Field | Description |
| --- | --- |
| `connect_timeout_ms` | Connection and handshake timeout, default 5000 ms, minimum 500 ms |
| `auto_reconnect` | Enables automatic reconnection. The default is `false`. |
| `reconnect_interval_ms` | Automatic reconnection interval, default 1000 ms, minimum 500 ms. Applies only when `auto_reconnect` is `true`. |
| `session_recovery` | [Session recovery policy](#session-recovery-config), enabled by default. `auto_reconnect` controls transport recovery separately |

### Connect

```cpp
std::error_code Connect(
    std::string ip, std::string port, bool block = false,
    ConnectHandler handler = [](const std::error_code&) {});
```

`Connect()` establishes the transport connection and performs the protocol handshake. For a blocking call, check the return value. For an asynchronous call, also check the result in `ConnectHandler`. Use [`GetConnectionState()`](#getconnectionstate) to distinguish connecting, handshaking, and connected states.

Starting with SDK v0.2.3, you can retry `Connect()` on the same `SDKClient` instance if the first attempt fails due to a transport error, handshake failure, protocol mismatch, or denial of control. For asynchronous connections, wait for the failure result before retrying from the application thread.

| Parameter | Description |
| --- | --- |
| `ip` | Robot address, e.g. `192.168.234.1` or `192.168.168.168` |
| `port` | UDP typically uses `8082`. WebSocket uses `8081`. |
| `block` | `false` connects asynchronously. `true` blocks until the connection attempt completes. |
| `handler` | Callback for the asynchronous connection result |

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

`Disconnect()` closes the connection. Over UDP, the SDK sends a disconnect notification before releasing resources. `Disconnect(true)` waits for disconnection. For an asynchronous call, read the result in `DisConnectHandler`.

### IsConnected

```cpp
bool IsConnected() const;
```

`IsConnected()` returns `true` once the handshake succeeds and the state is [`ConnectionState::CONNECTED`](#getconnectionstate). [Check control ownership](./05-sdk-control-flow-and-task-handling.md#acquiring-and-releasing-control) before sending regular control commands.

### GetConnectionState

```cpp
ConnectionState GetConnectionState() const;
```

`GetConnectionState()` returns the client’s current connection state.

| Enumeration values | Integer Value | Meaning |
| --- | ---: | --- |
| `DISCONNECTING` | 0 | Disconnecting |
| `DISCONNECTED` | 1 | Disconnected |
| `CONNECTING` | 2 | Connecting |
| `HANDSHAKING` | 3 | Handshake in progress |
| `CONNECTED` | 4 | Connected |
| `RECONNECTING` | 5 | Reconnecting |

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

Call `client.SetConnectionStateHandler()` before `Connect()`. The SDK delivers events serially on its control thread. Move lengthy work to an application thread.

The callback copies each event into a queue. The application thread prints the old and new states, reason, retry count, error code and details. Pass the robot IP as the only argument. After a successful connection, the example observes events for about five seconds and disconnects. The observation window belongs to this example. A normal run verifies registration and voluntary disconnection. Recovery events appear only when a relevant failure occurs.

| `reason` in the log | [v1.0.1 enum](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp#L18-L42) | Meaning |
| --- | --- | --- |
| 0 / 1 | `CONNECT` / `SESSION_HEALTH_TIMEOUT` | Initial connection / stale state reports |
| 2 / 3 | `SESSION_RECOVERY_STARTED` / `SESSION_RECOVERY_ATTEMPT` | Session recovery begins / handshake attempt |
| 4 / 5 | `SESSION_RECOVERY_SUCCEEDED` / `SESSION_RECOVERY_FAILED` | Session recovery succeeded / failed |
| 6 / 7 / 8 | `TRANSPORT_RECOVERY_STARTED` / `TRANSPORT_RECOVERY_SUCCEEDED` / `TRANSPORT_RECOVERY_FAILED` | Transport recovery started / succeeded / failed |
| 9 | `USER_DISCONNECT` | Explicit disconnection |

::: details Show the complete connection event logger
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

Transport recovery stays in `RECONNECTING` until the handshake succeeds and the SDK receives a fresh valid `RobotState`. The example leaves transport reconnection disabled. After any session or transport loss, recheck [ownership](./05-sdk-control-flow-and-task-handling.md#control-recovery), task status, and the [Lowlevel session](./09-lowlevel.md#session). See [recovery errors](./08-examples-and-troubleshooting.md#recovery-errors).

## Version and Device Information

| Functions | Prototype | Description |
| --- | --- | --- |
| `Version` | `const std::string& Version() const` | SDK Version |
| `ProtocolVersion` | `const std::string& ProtocolVersion() const` | Communication protocol version |
| `SystemVersion` | `const std::string& SystemVersion() const` | Robot system version received during the handshake |
| `GetDeviceInfo` | `DeviceInfo GetDeviceInfo() const` | Robot model and serial number cached during the handshake |

```cpp
struct DeviceInfo {
    DeviceType device_type = DeviceType::UNKNOWN;
    std::string sn;
};
```

After the handshake, read the device information cached by the connected client.

```cpp
if (client.IsConnected()) {
    const auto info = client.GetDeviceInfo();
    std::cout << DeviceTypeName(info.device_type)
              << " / " << info.sn << std::endl;
}
```

Before connection succeeds or after disconnection, `device_type` may be `DeviceType::UNKNOWN` and `sn` may be empty.

## Identify the M1 Model {#genisom-m1-type-judgement}

After the handshake, use [`GetDeviceInfo()`](#version-and-device-information) to read the cached `device_type` and `sn` fields. Check the [model identifiers](./07-callbacks-data-types-and-status-reference.md#deviceinfo-and-devicetype) before enabling model-specific features.

If the model does not support the requested operation, the SDK returns [`Errc::UnsupportedDeviceOperation`](./06-sdk-api-reference.md#errors) before transmitting a command.

Recharging, undocking, peripheral power, and status LEDs depend on the robot hardware and system configuration. See the [M1 capability table](./06-sdk-api-reference.md#capabilities) for API support by model.

For working examples, see [Examples and Troubleshooting](./08-examples-and-troubleshooting.md).
