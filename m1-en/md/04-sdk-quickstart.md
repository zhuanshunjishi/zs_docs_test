# Genisom M1 SDK Quickstart
<script setup>
import SessionSequence from '../../m1/.vitepress/theme/SessionSequence.vue'
</script>

[Documentation overview](../index.md) | [Hardware interfaces and mechanical design](./03-system-components-and-hardware-interfaces.md) | [SDK control workflow](./05-sdk-control-flow-and-task-handling.md) | [API reference](./06-sdk-api-reference.md)

Use the read-only `quick_start` example in **Robot SDK v1.0.1** to verify the handshake, identify your M1, and receive the first robot state report. The example disconnects automatically after receiving the report.

[Get the SDK](#sdk-contents) → [Build the example](#build-official-examples) → [Connect to the robot](#connect-to-the-robot) → [Check the first report](#first-run)

::: tip Choose an SDK version
Check the RK3588 system version on the controller. Use the [version matrix](./sdk-version-compatibility.md#version-matrix) and the documentation supplied with your robot to confirm compatibility. For an existing v0.2.3 project, review [how callback registration changes](./sdk-version-compatibility.md#quick-start-diff).
:::

## Development Environment

The [SDK team tested on Ubuntu 22.04](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/README.md#L9-L14). Use a C++17 compiler, CMake 3.8 or later, and Boost 1.74.

### Choose a Development Computer

You can build on a Linux computer, a virtual machine with network access to the robot, or an onboard Linux host with the build tools installed.

Run the commands in the same Bash terminal. Install the tools and download the SDK before switching to the robot’s Wi-Fi hotspot.

```bash
sudo apt update
sudo apt install build-essential cmake libboost-dev \
    git unzip file iproute2 iputils-ping
```

```bash
uname -m
g++ --version
cmake --version
```

If `uname -m` reports `x86_64`, use `lib/x86_64/`. For `aarch64`, use `lib/aarch64/`. Both the executable and the shared library must match the host that will run them.

## Get the SDK {#sdk-contents}

Choose Git or ZIP to get v1.0.1. For a ZIP, get the archive from [Downloads](./downloads.md#repositories) and run the commands on the **ZIP** tab in the directory containing it. If you already have v1.0.1, [check the SDK directory](#sdk-root).

::: code-group

```bash [Git]
git clone --branch v1.0.1 https://github.com/zsibot/genisom_robot_sdk.git
cd genisom_robot_sdk
```

```bash [ZIP]
unzip genisom_robot_sdk-1.0.1.zip
cd genisom_robot_sdk-1.0.1
```

:::

### Check the SDK Directory {#sdk-root}

In the directory containing `include/`, `lib/`, and `example/`, save the absolute path as `SDK_ROOT`.

```bash
export SDK_ROOT="$PWD"
ls include/robot_sdk/dog_handler.hpp
ls example/quick_start.cpp
file -L "lib/$(uname -m)/librobot_sdk.so"
```

Check that `file -L` reports `ELF 64-bit` and the expected architecture. If it reports `ASCII text`, a Windows checkout or extraction may have saved the symlink as a plain file. Extract or clone the SDK into a fresh directory on Linux and set `SDK_ROOT` again.

::: details Headers and directories in v1.0.1
<div class="m1-reference-table">

| Path | Purpose |
| --- | --- |
| [`sdk_client.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | `SDKClient` manages connections, queries versions and device information, and provides `GetDogHandler()` |
| [`dog_handler.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | `DogHandler` registers quadruped callbacks, configures data reporting, and submits control requests |
| [`dog_callback.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | `IDogDataCallback` receives data and `IDogControlCallback` receives command acknowledgments |
| [`sdk_connection.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | Connection events, session recovery, and transport reconnection |
| [`sdk_type.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) · [`sdk_error.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | Device types, state structures, fault codes, and SDK errors |
| `lib/<arch>/` | `librobot_sdk.so` points to `librobot_sdk.so.1.0.1` |
| [`example/`](./08-examples-and-troubleshooting.md) | Example source files and the CMake build script |

</div>

The headers are in `include/robot_sdk/`. Use headers and shared libraries from the same SDK release.
:::

## Build Official Examples {#build-official-examples}

For the first connection, build just [`quick_start`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp). The [CMake script](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/CMakeLists.txt) selects the library directory for the host architecture.

```bash
mkdir -p "$SDK_ROOT/example/build"
cd "$SDK_ROOT/example/build"
cmake .. -DCMAKE_BUILD_TYPE=Release
cmake --build . --target quick_start
```

After `Built target quick_start` appears, run this command in the build directory to check which library the executable will load.

```bash
ldd ./quick_start | grep librobot_sdk
```

The line for `librobot_sdk.so.1.0.1` should point to the architecture directory under `$SDK_ROOT/lib/` in the SDK you just downloaded.

::: details The library is missing or resolves to another SDK directory
Check `SDK_ROOT` and `uname -m`. If the library exists, put its directory first in the current terminal’s search path and check again.

```bash
export LD_LIBRARY_PATH="$SDK_ROOT/lib/$(uname -m)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
ldd "$SDK_ROOT/example/build/quick_start" | grep librobot_sdk
```

After changing SDK versions, configure CMake in a fresh build directory. See [shared library troubleshooting](./08-examples-and-troubleshooting.md#librobot-sdk-so-not-found-at-startup) for more checks.
:::

## Connect to the Robot {#connect-to-the-robot}

Choose one of the addresses below for your network. `quick_start` uses UDP port `8082` by default. Connect to the **motion control host**. If your network uses a different address, use the address assigned to that host. [Network and communication ports](./03-system-components-and-hardware-interfaces.md#network-and-communication-ports)

### Wi-Fi Connection

Join the robot’s `M1-xxxxxxx` hotspot on your development computer and set the hotspot address.

```bash
export ROBOT_IP=192.168.234.1
```

### Wired Connection

Connect the development computer to the robot’s Ethernet port and assign the computer an available address on the same subnet. The motion control host uses this wired address by default.

```bash
export ROBOT_IP=192.168.168.168
```

### Check the Network Path {#check-network}

```bash
ip route get "$ROBOT_IP"
ping -c 4 "$ROBOT_IP"
```

Check that `ip route get` selects the expected network interface. `ping` tests IP reachability. In the next step, [`Connect()`](./06-01-connection-and-device-info.md#connect) reports the SDK handshake result.

## First Run and Results {#first-run}

Use the `SDK_ROOT` and `ROBOT_IP` values set above. The last command prints the example’s exit code.

```bash
cd "$SDK_ROOT/example/build"
./quick_start "$ROBOT_IP" 8082
echo "$?"
```

<div class="m1-reference-table">

| Terminal output | What to check |
| --- | --- |
| `[OK] Connected` | The handshake succeeded. Check that `Device` and `Serial number` identify the intended robot |
| `SDK version`, `Protocol version`, `Robot system version` | These describe the development library, communication protocol, and robot system, respectively. Check that the SDK version is `1.0.1` |
| `[OK] First robot state received` | [`OnRobotStateData()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp#L17-L23) received the first `RobotState` report |
| `[OK] Disconnected cleanly` | Disconnection succeeded. Look for the first report and exit code `0` to confirm the check passed |

</div>

The callback and the main thread log independently, so the first report may appear before the version information. After the handshake, the example waits up to five seconds for the first report. [Check the exit conditions](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp#L72-L92)

### Troubleshoot by Message {#first-run-errors}

- **`[FAILED] Connect`** Check the motion control host address, UDP port, and error code. See [connection failures](./08-examples-and-troubleshooting.md#connect-returned-failed) or [handshake failures after a successful ping](./08-examples-and-troubleshooting.md#ping-sdk-not-connected).
- **`[WARN] Connected, but no robot state was received in 5 seconds`** The handshake succeeded, but the first report timed out. Even if the program disconnects cleanly, [check the first state report](./08-examples-and-troubleshooting.md#example-of-first-connection).
- **`[WARN] Active faults`** The number is the count of active faults in the report. Review them before testing control, even if the program exits with code `0`.
- **`[FAILED] Disconnect`** Record the error code and message. Check the [connection state](./06-01-connection-and-device-info.md#getconnectionstate) and any network changes.

## First Connection Program

<SessionSequence />

Save this program as `m1_demo/main.cpp` in a separate project. It takes the motion control host IP as its only argument, uses UDP port `8082`, and disconnects after receiving the first report or timing out.

1. **Get the quadruped handler.** Create an [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient) and call [`client.GetDogHandler()`](./sdk-version-compatibility.md#call-paths) to obtain a `DogHandler`.
2. **Register the callback.** Call [`dog->SetDataCallback(state)`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp#L27) before the handshake so the receiver is ready for the first report.
3. **Connect and identify the robot.** When [`Connect()`](./06-01-connection-and-device-info.md#connect) succeeds, check the model with [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#version-and-device-information).
4. **Wait for the first report and disconnect.** The callback uses `std::call_once` to notify the main thread only once. After receiving the notification or timing out, the main thread calls [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect) and checks its return value.

::: details Show C++ example
```cpp
#include <chrono>
#include <future>
#include <iostream>
#include <memory>
#include <mutex>
#include "robot_sdk/dog_handler.hpp"

struct FirstState final : robot_sdk::IDogDataCallback {
    std::promise<void> ready;
    std::once_flag once;

    void OnRobotStateData(const robot_sdk::RobotState&) override {
        std::call_once(once, [this] { ready.set_value(); });
    }
};

int main(int argc, char* argv[]) {
    if (argc != 2) {
        std::cerr << "Usage: m1_demo <robot_ip>\n";
        return 1;
    }

    robot_sdk::SDKClient client;
    auto dog = client.GetDogHandler();
    auto state = std::make_shared<FirstState>();
    auto first = state->ready.get_future();
    dog->SetDataCallback(state);

    if (auto ec = client.Connect(argv[1], "8082", true)) {
        std::cerr << "Connect failed: " << ec.message() << '\n';
        return 1;
    }

    const auto device = client.GetDeviceInfo();
    std::cout << "Device: " << robot_sdk::DeviceTypeName(device.device_type)
              << "\nSDK: " << client.Version()
              << "\nSystem: " << client.SystemVersion() << '\n';

    const bool received =
        first.wait_for(std::chrono::seconds(5)) == std::future_status::ready;
    if (auto ec = client.Disconnect(true)) {
        std::cerr << "Disconnect failed: " << ec.message() << '\n';
        return 1;
    }

    if (!received) {
        std::cerr << "No robot state in 5 seconds\n";
        return 1;
    }
    std::cout << "First robot state received\n";
    return 0;
}
```
:::

Setting the third argument of `Connect()` to `true` makes the main thread wait for the handshake. The five-second `wait_for` timeout applies to the first report. [`ConnectionConfig`](./06-01-connection-and-device-info.md#connection-config) controls the connection timeout.

## Custom CMake Project

Save this file as `m1_demo/CMakeLists.txt` alongside `main.cpp`. The project uses `CMAKE_SYSTEM_PROCESSOR` to select the architecture and links the v1.0.1 shared library.

::: details Show CMake example
```cmake
cmake_minimum_required(VERSION 3.8)
project(m1_demo LANGUAGES CXX)

find_package(Threads REQUIRED)
set(SDK_ROOT "" CACHE PATH "Robot SDK v1.0.1 directory")
set(SDK_LIB_DIR "${SDK_ROOT}/lib/${CMAKE_SYSTEM_PROCESSOR}")
set(SDK_LIBRARY "${SDK_LIB_DIR}/librobot_sdk.so.1.0.1")
if(NOT EXISTS "${SDK_ROOT}/include/robot_sdk/dog_handler.hpp"
   OR NOT EXISTS "${SDK_LIBRARY}")
    message(FATAL_ERROR "Check SDK_ROOT and architecture: ${SDK_LIB_DIR}")
endif()

add_library(robot_sdk SHARED IMPORTED)
set_target_properties(robot_sdk PROPERTIES
    IMPORTED_LOCATION "${SDK_LIBRARY}"
    INTERFACE_INCLUDE_DIRECTORIES "${SDK_ROOT}/include")

add_executable(m1_demo main.cpp)
target_compile_features(m1_demo PRIVATE cxx_std_17)
target_link_libraries(m1_demo PRIVATE robot_sdk Threads::Threads)
set_target_properties(m1_demo PROPERTIES BUILD_RPATH "${SDK_LIB_DIR}")
```
:::

Run these commands in `m1_demo/`. If you opened a new terminal, set [`SDK_ROOT`](#sdk-root) and [`ROBOT_IP`](#connect-to-the-robot) again first.

```bash
mkdir -p build
cd build
cmake .. -DSDK_ROOT="$SDK_ROOT"
cmake --build . --target m1_demo
./m1_demo "$ROBOT_IP"
```

The program prints the device type, SDK version, and system version. `First robot state received` confirms that the first report arrived and the program disconnected cleanly. When deploying to another host, include the matching `librobot_sdk.so.1.0.1` and check the resolved path with `ldd` on that host.

## Next

- See [example programs](./08-examples-and-troubleshooting.md) and the [header files in the SDK directory](#sdk-root).
- To inspect device state, see [versions and device information](./06-01-connection-and-device-info.md#version-and-device-information) and the [`RobotState` fields](./07-callbacks-data-types-and-status-reference.md#robotstate).
- Before developing a control application, review [control ownership](./05-sdk-control-flow-and-task-handling.md#acquiring-and-releasing-control) and the [API reference](./06-sdk-api-reference.md).
