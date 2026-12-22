# Genisom L2 SDK Quickstart

[Documentation Overview](../index.md) | [Hardware Interfaces and System Architecture](./03-hardware-interfaces-and-system-architecture.md) | [SDK API Reference](./07-sdk-api-reference.md)

::: tip Before You Start
Use the [version matrix](./sdk-version-compatibility.md#version-matrix) to check your robot’s software, then [download SDK v1.0.1](./downloads.md#sdk). For a v0.2.3 project, start with the [migration guide](./sdk-version-compatibility.md#migration).
:::

## Development Environment

The [SDK environment requirements](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/README.md) list Ubuntu 22.04 as the validated environment. GCC 11.4 is an example compiler for that environment.

| Item | Requirement or reference |
| --- | --- |
| Operating system | Ubuntu 22.04 (validated environment) |
| Compiler | C++17 support, for example GCC 11.4 |
| CMake | 3.8 or later |
| Boost | 1.74 |
| Target | x86_64 or aarch64 with the matching SDK library |

## SDK Directory Layout

After extracting or cloning the SDK, open the directory containing `include/`, `lib/`, and `example/`. Set `SDK_ROOT` to its absolute path in your shell.

```bash
export SDK_ROOT="$PWD"
ls "$SDK_ROOT"/{include/robot_sdk,lib,example}
```

```text
genisom_robot_sdk-1.0.1/
├── include/robot_sdk/
│   ├── sdk_client.hpp
│   ├── dog_handler.hpp
│   ├── dog_callback.hpp
│   ├── robot_handler.hpp
│   ├── sdk_export.hpp
│   ├── humanoid_handler.hpp
│   ├── humanoid_callback.hpp
│   ├── sdk_connection.hpp
│   ├── sdk_error.hpp
│   └── sdk_type.hpp
├── lib/
│   ├── x86_64/
│   └── aarch64/
├── example/
├── docs/
├── README.md
└── README_zh.md
```

| File or Directory | Purpose |
| --- | --- |
| [`sdk_client.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient), connections, device queries, and handler access |
| [`dog_handler.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | [`DogHandler`](./07-sdk-api-reference.md#sdk-versions), quadruped methods and callback registration |
| [`dog_callback.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | [`IDogDataCallback` and `IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#callback-model) |
| [`sdk_connection.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | Connection states and automatic reconnection settings |
| [`sdk_error.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | SDK-specific error codes |
| [`sdk_type.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) | Enumerations, states, and data structures |
| `lib/x86_64` | Shared library for x86_64 Linux |
| `lib/aarch64` | Shared library for ARM64 Linux |
| `example` | Buildable C++ examples |

## Choosing a Development Host

The SDK can run in the following Linux environments.

- An x86_64 computer running Ubuntu 22.04 with the library in `lib/x86_64`.
- An ARM64 host running Ubuntu 22.04 with the library in `lib/aarch64`.
- The robot's onboard ARM64 Linux environment, provided the system permits you to install build tools and run user programs.

Use a separate Ubuntu host during development so you can debug, retain logs, and recover your application. Before deploying to the robot, use the separate host to test read-only state access, emergency stop, control ownership, and disconnection.

## Installing Build Tools

```bash
sudo apt update
sudo apt install -y build-essential cmake libboost-all-dev
```

Check the tool versions and host architecture.

```bash
g++ --version
cmake --version
uname -m
```

Use the x86_64 library if `uname -m` returns `x86_64` and the ARM64 library if it returns `aarch64`.

## Connecting to the Robot

Connect over the robot's Wi-Fi or the Gigabit Ethernet port in the expansion compartment. Put the development host and robot on the same network and confirm the robot's current IP address.

See [`ConnectionConfig`](./07-01-connection-and-device-info.md#connection-config) for connection timeout and automatic reconnection settings.

| Item | Configuration |
| --- | --- |
| SDK client | [`robot_sdk::SDKClient`](./07-01-connection-and-device-info.md#sdkclient) |
| Default transport | UDP |
| UDP port | `8082` |
| WebSocket port | `8081` |

```bash
ip addr
read -r -p 'Robot IP address: ' ROBOT_IP
ping -c 4 "$ROBOT_IP"
```

The examples use UDP port `8082` on the robot by default. For WebSocket, construct [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient) with [`TransportProtocol::WebSocket`](./07-01-connection-and-device-info.md#sdkclient) and pass port `8081` to [`Connect()`](./07-01-connection-and-device-info.md#connect). Use `ping` to test IP reachability. Check the [connection state](./07-01-connection-and-device-info.md#connection-state) to verify that the SDK handshake has completed.

## Building the Examples

```bash
cd "$SDK_ROOT/example"
mkdir -p build
cd build
cmake ..
cmake --build . -- -j6
```

The v1.0.1 build includes these quadruped examples. See [Example Programs](./10-examples-and-troubleshooting.md#example-programs) for their purposes and prerequisites.

```text
quick_start
data
control
async
sync
manual_reconnect
auto_reconnect
take_control
camera_bitrate
recharge
led
dock_pairing
dog_lowlevel_control
```

See the [Charging Dock Pairing Example](./10-examples-and-troubleshooting.md#charging-dock-pairing-example) for instructions on running `dock_pairing`.

## Configuring the Runtime Library

If `quick_start` fails to load a shared library, set the library search path in the same shell and inspect the dependencies of that executable. For your own program, replace the path after `ldd` with the path to the failing binary.

```bash
export LD_LIBRARY_PATH="$SDK_ROOT/lib/$(uname -m)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
ldd "$SDK_ROOT/example/build/quick_start" | grep librobot_sdk
```

Check that `ldd` resolves `librobot_sdk.so.1.0.1` in the selected SDK’s `lib/x86_64/` or `lib/aarch64/` directory. If the output still contains `not found`, see [library troubleshooting](./10-examples-and-troubleshooting.md#the-program-cannot-find-librobot-sdk-so).

## First Run

Start by checking the connection and state reports. Run the commands in the same shell where you set `SDK_ROOT` and `ROBOT_IP` on the development host.

Run the read-only [`quick_start` example](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) first. It registers a data callback on `DogHandler`, connects through `SDKClient`, and waits up to five seconds for the first state report after connecting. For a series of sensor reports, see [data.cpp](./10-examples-and-troubleshooting.md#data-cpp).

```bash
cd "$SDK_ROOT/example/build"
./quick_start "$ROBOT_IP" 8082
printf 'Exit code = %s\n' "$?"
```

| Terminal output | What to check |
| --- | --- |
| `[OK] Connected` | The handshake succeeded. Check [the printed device type](./07-sdk-api-reference.md#genisom-l2-series-device-types) and the serial number against the intended robot. |
| `SDK version`, `Protocol version`, `Robot system version` | These identify the library, communication protocol, and robot software, respectively. See [Version and Device Information](./07-01-connection-and-device-info.md#version-and-device-information). |
| `[OK] First robot state received` | [`OnRobotStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) received a state report. |
| `[WARN] Connected, but no robot state was received in 5 seconds` | No report arrived during the initial wait. See [first state troubleshooting](./10-examples-and-troubleshooting.md#first-state). |
| `[FAILED] Disconnect` | The disconnect call returned an error. Record its code and message. |
| `[OK] Disconnected cleanly` | The disconnect call succeeded. Check the first state message and the exit code separately. |

In [quick_start.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp#L72-L92), the program exits successfully only after connecting, receiving a state report and disconnecting cleanly. `[WARN] Active faults` counts faults in the current report. Check [fault details](./08-callbacks-data-types-and-status-reference.md#fault-information) before controlling the robot.

## Minimal Connection Program

Save the code below as `l2_demo/main.cpp` and follow the [CMake project instructions](#creating-a-cmake-project). After the handshake, the program reads the device type and serial number with [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#version-and-device-information), retrieves the robot system version with [`SystemVersion()`](./07-01-connection-and-device-info.md#version-and-device-information), and disconnects.
::: details Show C++ example
```cpp
#include <iostream>
#include "robot_sdk/sdk_client.hpp"

int main(int argc, char** argv) {
    if (argc != 2) {
        std::cerr << "usage: connect_demo <robot-ip>\n";
        return 1;
    }

    robot_sdk::SDKClient client;
    const auto ec = client.Connect(argv[1], "8082", true);
    if (ec) {
        std::cerr << "connect failed: " << ec.message() << '\n';
        return 1;
    }

    const auto info = client.GetDeviceInfo();
    std::cout << "device: "
              << robot_sdk::DeviceTypeName(info.device_type) << '\n';
    std::cout << "sn: " << info.sn << '\n';
    std::cout << "sdk: " << client.Version() << '\n';
    std::cout << "system: " << client.SystemVersion() << '\n';

    client.Disconnect(true);
    return 0;
}
```
:::

## Creating a CMake Project

Create `l2_demo/` outside the SDK directory. Save the preceding program as `main.cpp` and create `CMakeLists.txt` alongside it.

```text
l2_demo/
├── CMakeLists.txt
└── main.cpp
```

Add the following to `CMakeLists.txt`.

```cmake
cmake_minimum_required(VERSION 3.8)
project(l2_demo LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(ROBOT_SDK_ROOT "$ENV{SDK_ROOT}")
set(ROBOT_SDK_ARCH "${CMAKE_SYSTEM_PROCESSOR}")

add_executable(l2_demo main.cpp)
target_include_directories(l2_demo PRIVATE
    "${ROBOT_SDK_ROOT}/include")
target_link_libraries(l2_demo PRIVATE
    "${ROBOT_SDK_ROOT}/lib/${ROBOT_SDK_ARCH}/librobot_sdk.so" pthread)

set_target_properties(l2_demo PROPERTIES
    BUILD_RPATH "${ROBOT_SDK_ROOT}/lib/${ROBOT_SDK_ARCH}")
```

Run these commands from `l2_demo/` in the shell where you set `SDK_ROOT` and `ROBOT_IP`.

```bash
mkdir -p build
cd build
cmake ..
cmake --build . -- -j6
./l2_demo "$ROBOT_IP"
```

## Synchronous and Asynchronous Calls

::: warning Callback Thread
Do not call synchronous interfaces from an SDK callback thread. Limit callbacks to copying data or updating small amounts of state. Perform file writes, database operations, and complex calculations on application worker threads.
:::

The following alternatives assume that `client` is connected, `auto dog = client.GetDogHandler();` has been called, and the application has verified control ownership. In [`StandUp()`](./07-02-robot-control.md#posture-control), `timeout_ms` determines how the application receives the [send result](./07-sdk-api-reference.md#common-parameters-and-return-values).

- With `timeout_ms == 0`, check the immediate return value for submission errors. [`WriteHandler`](./07-sdk-api-reference.md#common-parameters-and-return-values) then reports the asynchronous send result.
- With [`timeout_ms > 0`](./07-sdk-api-reference.md#common-parameters-and-return-values), the function waits for the send to complete or time out and returns a [`std::error_code`](./07-sdk-api-reference.md#common-parameters-and-return-values). The value `2000` allows up to two seconds.

[`OnStandUp()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) confirms receipt of the request. During the transition, `RobotState::motion_status` may report `MOTION_STATUS_STAND_UP`. Wait for a fresh [motion state](./08-callbacks-data-types-and-status-reference.md#motion-status) reporting `MOTION_STATUS_WALK` before proceeding to movement.

```cpp
// Asynchronous
auto submit_ec = dog->StandUp(0, [](const std::error_code& ec, std::size_t) {
    if (ec) {
        std::cerr << ec.message() << '\n';
    }
});

if (submit_ec) {
    std::cerr << submit_ec.message() << '\n';
}
```

```cpp
// Synchronous, with a maximum wait of 2 seconds
auto ec = dog->StandUp(2000);
if (ec) {
    std::cerr << ec.message() << '\n';
}
```

## Recommended Control Sequence

1. Create an [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient), then obtain the quadruped handler with `client.GetDogHandler()`.
2. [Register](./07-03-data-reporting.md#callback-registration) an `IDogDataCallback` and an `IDogControlCallback` on `DogHandler`.
3. Call [`Connect()`](./07-01-connection-and-device-info.md#connect) and confirm the handshake succeeds.
4. Check the device type, system version, emergency stop state, faults, and battery level. Read [`RobotState::control_source`](./08-callbacks-data-types-and-status-reference.md#control-source-and-emergency-stop) to identify the current control source. When requesting control, follow the [control sequence](./09-control-ownership-tasks-and-peripherals.md#recommended-control-sequence) to verify the response to your request.
5. After `StandUp()`, wait for a new `RobotState` with `MOTION_STATUS_WALK`. If the wait times out, control is lost, or a stop or fault occurs, cancel the sequence and check [status and ownership](./09-control-ownership-tasks-and-peripherals.md#shutdown-and-error-handling).
6. Once the robot is ready, select a speed level and check the reported level. Send periodic motion commands only while active and request zero velocity when stopping.
7. Follow the [shutdown procedure](./09-control-ownership-tasks-and-peripherals.md#shutdown-and-error-handling) for the current mode and connection.

## Next Steps

- [SDK API Reference](./07-sdk-api-reference.md) for functions and supported capabilities.
- [Callbacks, Data Types, and Status](./08-callbacks-data-types-and-status-reference.md) for data and callbacks.
- [Genisom L2 SDK Control Workflow](./09-control-ownership-tasks-and-peripherals.md) for control ownership, machine states, and shutdown.
- [Genisom L2 Charging Dock and Tasks](./07-04-dock-and-tasks.md) for pairing, recharging, and undocking.
- [Genisom L2 Peripherals and Cameras](./07-05-peripherals-and-camera.md) for peripheral power, LEDs, and cameras.
- [Examples and Troubleshooting](./10-examples-and-troubleshooting.md) for sample programs and diagnostics.
