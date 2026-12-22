# SDK Development Guide

<script setup>
import SdkFiles from '../../l1/.vitepress/theme/SdkFiles.vue'
</script>

[Back to Home](../index.md) | [System Architecture](./03-system-architecture.md) | [SDK service interfaces](./06-sdk-service-interfaces.md)

## Quick Setup

Run the following steps in a Linux terminal. The SDK provides static libraries for `x86_64` and `aarch64`. Use the library that matches the runtime CPU architecture.

Before you start, place the robot on a flat surface in an open area and make sure you can stop it at any time. After the robot boots, connect the Linux device running the SDK to the robot’s network.

### 1. Install the build tools {#_1-installation-of-compilation-tools}

```bash
sudo apt update
sudo apt install -y build-essential cmake
```

### 2. Open the SDK root directory {#_2-enter-sdk-root-directory}

After using the [SDK clone command](./downloads.md#repositories), run these commands from the directory containing the clone. For a ZIP download, use the extracted directory name in the first line.

```bash
cd genisom_L1_sdk
pwd
ls -d CMakeLists.txt include/zsibot_sdk example lib
```

Verify that the output lists `CMakeLists.txt`, `include/zsibot_sdk`, `example` and `lib`.

### 3. Check the CPU architecture {#_3-confirm-processor-structure}

```bash
uname -m
```

| Output | Matching static library |
| --- | --- |
| `x86_64` | `lib/x86_64/libzsibot.a` |
| `aarch64` | `lib/aarch64/libzsibot.a` |

### 4. Build the SDK examples {#_4-compiled-sdk-demo}

```bash
mkdir -p build
cd build
cmake -DCMAKE_BUILD_TYPE=Release ..
cmake --build .
cd ..
```

Verify that the build produced both example executables.

```bash
ls -l build/example/remote_control
ls -l build/example/sdk_control
```

### 5. Check the Network Connection to the Robot

By default, the SDK sends data to the robot at `192.168.234.1` on `8081/UDP` and receives state data on local port `8080/UDP`.

```bash
ip addr
ping -c 4 192.168.234.1
```

If `ping` fails, check that the Linux device is connected to the robot’s network and that its IP address is on a subnet that can reach the robot. Run the demo once `ping` succeeds.

### 6. Run Remote Demo

```bash
./build/example/remote_control
```

The demo uses `ROLE_REMOTE` ([communication roles and control](./03-system-architecture.md#type-of-control)). After it starts, use the following keys.

| Button | Action |
| --- | --- |
| `i` | Print device, battery, mode, and motion status |
| `2` | Stand |
| `w` / `s` | Forward / Back |
| `a` / `d` | Move Left / Right |
| `q` / `e` | Turn left / right |
| `c` | Stop moving |
| `1` | Lie down |
| `0` | Trigger the software emergency stop and lie down |

For the first test, press `i` to check the robot state. Test standing, a short move in one direction, stopping, and lying down in that order. Press `c` immediately after each direction test. Keep people clear of the robot when testing motion keys.

### 7. Run SDK Demo

Press `Ctrl+C` to close `remote_control` and then execute:

```bash
./build/example/sdk_control
```

`sdk_control` uses `ROLE_SDK` ([communication roles and control](./03-system-architecture.md#type-of-control)). Request SDK control ownership before testing motion.

1. Press `k` to send the SDK control request.
2. Press `i` to check the reported function mode and confirm that control has switched to the SDK.
3. Press `2` to stand up. Test motion in one direction only, then press `c` to stop.
4. Press `1` to make the robot lie down.
5. Press `r` to request that control return to the remote controller. Verify the reported function mode again.
6. Press `Ctrl+C` to exit the program.

Constructing `ZsibotExecutor(Role::ROLE_SDK)` ([executor setup](./06-01-control-commands.md#create-sdk-executor)) sets the communication role only. Request control and confirm ownership before sending motion commands.

### 8. Restore Terminal

Both demos disable canonical input and character echo in the terminal. If you cannot see what you type after exiting, run the following commands in the same terminal.

```bash
stty sane
reset
```

## Development workflow {#development-of-routes}

| Development goal | Interface | Where to run it | Starting point |
| --- | --- | --- | --- |
| Read state, change posture, supply continuous motion input, and control tasks | HighLevel `ZsibotExecutor` ([executor setup](./06-01-control-commands.md#create-sdk-executor)) | Linux development computer running on x86_64 or aarch64 | Start with the official HighLevel examples |
| Read raw motor feedback and check joint zero | [LowLevel shared memory](./lowlevel-overview.md) | Onboard motion computer | [Check the header and data source](./lowlevel-overview.md#build) |

## Build and header dependencies {#dependencies}

<SdkFiles />

The root `CMakeLists.txt` imports `libzsibot.a` for the target CPU. `example/CMakeLists.txt` builds two programs that link the same SDK library. Both get the executor declaration from `zsibot_api.h`, which includes `zsibot_define.h` for type definitions. See the [joint query example](./09-official-examples.md#read-abad).

## Build instructions {#build-description}

### Build Requirements

The SDK’s top-level `CMakeLists.txt` specifies these build requirements.

| Component | Requirement |
| --- | --- |
| Operating system | Linux |
| CMake | 3.10 or later |
| C++ standard | C++20 |
| Thread library | POSIX Threads, detected automatically by CMake |
| Supported architectures | `x86_64` and `aarch64` |

The root `CMakeLists.txt` sets `CMAKE_CXX_STANDARD 20`. Use the same compiler standard in your project.

The root project selects the prebuilt static library based on `CMAKE_SYSTEM_PROCESSOR`. Set `ZSIBOT_ARCH` at configure time when cross-compiling or specifying a target architecture manually.

```bash
cd build
cmake -DZSIBOT_ARCH=x86_64 ..
cmake --build .
cd ..
```

For ARM64, use `aarch64` as the value.

### Optional system-wide installation {#optional-installations}

To make the SDK available to other projects from the system directories, run the install target.

```bash
sudo cmake --build build --target install
```

Default installation location:

| Contents | Path |
| --- | --- |
| Header File | `/usr/local/include/zsibot_sdk/` |
| Static Library | `/usr/local/lib/libzsibot.a` |

## Choosing an example {#demo-description}

See [Official Examples](./09-official-examples.md) for the full procedures, key bindings, and steps for switching control ownership.

| Example | Communication role | Purpose | Control requirement |
| --- | --- | --- | --- |
| `remote_control.cpp` | `ROLE_REMOTE` by default ([communication roles and control](./03-system-architecture.md#type-of-control)) | Use keyboard controls and read HighLevel state data | Verify that the robot is in Remote mode |
| `sdk_control.cpp` | `ROLE_SDK` | Test control logic for automated tasks | Request SDK control and verify the reported function mode |

Both examples use non-blocking terminal input. They send continuous motion input through `SetRemote()` ([continuous motion input](./06-01-control-commands.md#set-continuous-movement-input)) and discrete commands through `SetCmd()` ([discrete commands](./06-01-control-commands.md#send-a-discrete-command)). See [System Architecture](./03-system-architecture.md) for control ownership and [Control Command Interface](./06-01-control-commands.md) for commands and state confirmation. The demos validate the interfaces. Applications must check the connection, confirm control ownership, stop motion on timeout, and handle unexpected exits safely.

## Create Your Own HighLevel Project

Create your own `robot_app/` directory alongside `genisom_L1_sdk/`. Create `main.cpp` and `CMakeLists.txt` inside `robot_app/`. Save the [minimal example](./06-sdk-service-interfaces.md#minimal-process-example) as `main.cpp`.

### CMake Integration

Save the following configuration in `robot_app/CMakeLists.txt`. If you keep the SDK elsewhere, set `ZSIBOT_SDK_ROOT` to the actual SDK root.

```cmake
cmake_minimum_required(VERSION 3.10)
project(robot_app LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Threads REQUIRED)

set(ZSIBOT_SDK_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/../genisom_L1_sdk"
    CACHE PATH "Zsibot SDK root")

add_subdirectory(
    "${ZSIBOT_SDK_ROOT}"
    "${CMAKE_BINARY_DIR}/zsibot_sdk"
)

add_executable(robot_app main.cpp)
target_link_libraries(robot_app PRIVATE zsibot_sdk Threads::Threads)
```

Run the following commands in `robot_app/`.

```bash
mkdir -p build
cd build
cmake ..
cmake --build .
```

## Debugging and Troubleshooting

### Common Problems

| Symptom | What to check | What to do |
| --- | --- | --- |
| CMake cannot find `CMakeLists.txt` | Current working directory | Return to the root of the project you are building and run CMake again. |
| The linker cannot find `libzsibot.a` | SDK files, `uname -m`, and `ZSIBOT_ARCH` | Select the static library for the target CPU architecture. |
| C++ standard errors | Compiler and project settings | Use a compiler that supports C++20 and set `CMAKE_CXX_STANDARD` to `20`. |
| `ping` succeeds but `IsConnected()` ([connection check](./06-03-heartbeat.md#check-the-connection-state)) returns `false` | UDP traffic in both directions, firewall rules, and robot status | Check that the SDK can send to UDP port `8081` on the robot and receive reports on local UDP port `8080`. |
| `sdk_control` connects but the robot does not move | Control ownership and function mode | Request SDK control and check the value returned by `GetFunctionMode()` ([speed and mode queries](./06-02-real-time-sensor-data.md#retrieving-speed-and-mode)). |
| Typed characters are invisible after the example exits | Terminal echo | Run `stty sane` in the same terminal. If needed, run `reset`. |
| Linking fails on Windows | Target platform | The supplied static libraries support Linux on x86_64 and aarch64. |
| SSH works but the SDK example cannot connect | SDK communication uses UDP independently of SSH | Check the robot IP address, UDP ports, incoming status reports, and firewall rules. |

[Back to Home](../index.md)
