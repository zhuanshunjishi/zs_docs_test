# M1 SDK 快速开始
<script setup>
import SessionSequence from '../.vitepress/theme/SessionSequence.vue'
</script>

[返回文档总览](../index.md) | [系统组成、硬件接口与结构设计资料](./03-system-components-and-hardware-interfaces.md) | [M1 SDK 控制流程](./05-sdk-control-flow-and-task-handling.md) | [M1 SDK 接口参考](./06-sdk-api-reference.md)

第一次连接 M1，先用 **Robot SDK v1.0.1** 的只读示例 `quick_start` 验证握手、设备信息和首帧机器人状态。示例收到状态后会主动断开连接。

[获取 SDK](#sdk-目录) → [编译示例](#编译官方示例) → [连接机器人](#连接机器人) → [核对首帧状态](#first-run)

::: tip 选择 SDK 版本
在遥控器上查看 RK3588 系统版本，结合[版本对应表](./sdk-version-compatibility.md#版本对应表)和设备交付说明确认适配范围。已有 v0.2.3 工程可先看[回调注册与接口迁移](./sdk-version-compatibility.md#quick-start-diff)。
:::

## 开发环境

[官方验证环境](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/README_zh.md#L9-L14)为 Ubuntu 22.04，使用支持 C++17 的编译器、CMake 3.8 或更高版本及 Boost 1.74。

### 开发机选择

可使用 Linux 电脑、能访问机器人的虚拟机，或具备编译环境的机载 Linux 主机。

以下命令在同一个 Bash 终端中执行。先完成工具安装和 SDK 下载，再切换到机器人热点。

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

`uname -m` 输出 `x86_64` 或 `aarch64` 时，分别使用 `lib/x86_64/` 或 `lib/aarch64/`。程序与动态库需要匹配运行主机的架构。

## 获取 SDK {#sdk-目录}

选用 Git 或 ZIP 获取 v1.0.1。使用 ZIP 时，先从[下载汇总](./downloads.md#repositories)获取压缩包，再在压缩包所在目录执行 **ZIP** 选项卡里的命令。已有 v1.0.1 开发包可直接[检查 SDK 目录](#sdk-root)。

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

### 检查 SDK 目录 {#sdk-root}

确认当前目录包含 `include/`、`lib/` 和 `example/`，将它的绝对路径保存为 `SDK_ROOT`。

```bash
export SDK_ROOT="$PWD"
ls include/robot_sdk/dog_handler.hpp
ls example/quick_start.cpp
file -L "lib/$(uname -m)/librobot_sdk.so"
```

`file -L` 应显示 `ELF 64-bit` 和对应的处理器架构。若显示 `ASCII text`，通常是 Windows 解压或检出时将符号链接保存成了普通文件。请在 Linux 的新目录中重新解压或克隆，并重新设置 `SDK_ROOT`。

::: details 查看 v1.0.1 的头文件与目录
<div class="m1-reference-table">

| 路径 | 用途 |
| --- | --- |
| [`sdk_client.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | `SDKClient` 管理连接、查询版本和设备信息，提供 `GetDogHandler()` |
| [`dog_handler.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | `DogHandler` 负责四足回调注册、数据上报配置和控制请求 |
| [`dog_callback.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | `IDogDataCallback` 接收数据，`IDogControlCallback` 接收命令应答 |
| [`sdk_connection.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | 连接状态事件、逻辑会话恢复和传输重连 |
| [`sdk_type.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) · [`sdk_error.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | 设备类型、状态结构、故障码和 SDK 错误码 |
| `lib/<arch>/` | `librobot_sdk.so` 指向 `librobot_sdk.so.1.0.1` |
| [`example/`](./08-examples-and-troubleshooting.md) | 示例源文件和 CMake 构建脚本 |

</div>

上述头文件均位于 `include/robot_sdk/` 下。使用同一版本的头文件和动态库编译、链接。
:::

## 编译官方示例

首次连接只需构建 [`quick_start`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp)。[官方构建脚本](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/CMakeLists.txt)会按主机架构选择库目录。

```bash
mkdir -p "$SDK_ROOT/example/build"
cd "$SDK_ROOT/example/build"
cmake .. -DCMAKE_BUILD_TYPE=Release
cmake --build . --target quick_start
```

看到 `Built target quick_start` 后，在当前构建目录下检查程序将加载的动态库。

```bash
ldd ./quick_start | grep librobot_sdk
```

输出中的 `librobot_sdk.so.1.0.1` 应指向本次下载的 `$SDK_ROOT/lib/` 下的架构目录。

::: details 动态库显示 not found 或指向其他 SDK 目录
先核对 `SDK_ROOT` 和 `uname -m`。确认文件存在后，可在当前终端把对应库目录放到搜索路径首位，再检查一次。

```bash
export LD_LIBRARY_PATH="$SDK_ROOT/lib/$(uname -m)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
ldd "$SDK_ROOT/example/build/quick_start" | grep librobot_sdk
```

更换 SDK 版本后，使用新的构建目录重新配置 CMake。更多检查见[动态库排查](./08-examples-and-troubleshooting.md#程序启动时找不到-librobot-sdk-so)。
:::

## 连接机器人

按实际接入方式选择下面一组地址。`quick_start` 默认使用 UDP `8082`，连接目标是 M1 的**运控主机**。现场调整过网络时，请使用分配给运控主机的实际地址。[网络结构与通信端口](./03-system-components-and-hardware-interfaces.md#网络结构与通信端口)

### Wi-Fi 连接 {#wifi-连接}

将开发机接入机器人热点 `M1-xxxxxxx`，在终端中设置热点地址。

```bash
export ROBOT_IP=192.168.234.1
```

### 有线连接

将开发机接入机器人网口，配置同网段的可用地址。运控主机的默认有线地址如下。

```bash
export ROBOT_IP=192.168.168.168
```

### 检查网络路径 {#check-network}

```bash
ip route get "$ROBOT_IP"
ping -c 4 "$ROBOT_IP"
```

检查 `ip route get` 输出的网卡是否与接入方式一致。`ping` 用于检查 IP 可达性，SDK 握手结果由下一步的 [`Connect()`](./06-01-connection-and-device-info.md#connect) 返回。

## 首次运行与结果判断 {#first-run}

沿用上面设置的 `SDK_ROOT` 和 `ROBOT_IP`。最后一行打印示例程序的退出码。

```bash
cd "$SDK_ROOT/example/build"
./quick_start "$ROBOT_IP" 8082
echo "$?"
```

<div class="m1-reference-table">

| 终端输出 | 含义与检查方法 |
| --- | --- |
| `[OK] Connected` | 握手成功。核对 `Device` 和 `Serial number` 是否对应目标设备 |
| `SDK version`、`Protocol version`、`Robot system version` | 分别是开发库、通信协议和机器人系统版本。请核对 `SDK version` 为 `1.0.1` |
| `[OK] First robot state received` | [`OnRobotStateData()`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp#L17-L23) 已收到首帧 `RobotState` |
| `[OK] Disconnected cleanly` | 主动断开成功。结合首帧提示和退出码 `0` 确认本次检查通过 |

</div>

数据回调和主线程分别打印消息，首帧提示可能出现在版本信息之前。握手成功后，示例最多等待 5 秒接收首帧状态。[查看示例的退出条件](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp#L72-L92)

### 按输出排查 {#first-run-errors}

- **`[FAILED] Connect`**　先核对运控主机地址、UDP 端口和错误码，再查[连接失败](./08-examples-and-troubleshooting.md#connect-返回失败)或[网络可达但握手失败](./08-examples-and-troubleshooting.md#ping-成功但-sdk-未连接)。
- **`[WARN] Connected, but no robot state was received in 5 seconds`**　握手已完成，首帧等待超时。即使随后正常断开，也要检查[首帧状态上报](./08-examples-and-troubleshooting.md#首次连接示例)。
- **`[WARN] Active faults`**　后面的数字是当前上报的故障数量。即使退出码为 `0`，也应先核对设备故障，再开展控制测试。
- **`[FAILED] Disconnect`**　记录断开错误码和消息，检查[连接状态](./06-01-connection-and-device-info.md#getconnectionstate)及网络变化。

## 第一个连接程序

<SessionSequence />

将下面的代码保存为独立工程中的 `m1_demo/main.cpp`。程序接收一个运控主机 IP 参数，使用 UDP `8082`，并在收到首帧或等待超时后断开。

1. **取得四足接口**。创建 [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient)，用 [`client.GetDogHandler()`](./sdk-version-compatibility.md#call-paths) 获取 `DogHandler`。
2. **注册回调**。在握手前调用 [`dog->SetDataCallback(state)`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp#L27)，准备接收首帧。
3. **连接并识别设备**。[`Connect()`](./06-01-connection-and-device-info.md#connect) 成功后，用 [`GetDeviceInfo()`](./06-01-connection-and-device-info.md#版本和设备信息) 核对机型。
4. **等待首帧并断开**。回调通过 `std::call_once` 只通知一次。主线程收到通知或等待超时后，调用 [`Disconnect(true)`](./06-01-connection-and-device-info.md#disconnect) 并检查返回值。

::: details 展开 C++ 示例源码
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

`Connect()` 的第三个参数 `true` 让主线程等待握手结束。`wait_for` 的 5 秒用于等待首帧数据，连接本身的超时由 [`ConnectionConfig`](./06-01-connection-and-device-info.md#connection-config) 设置。

## 自定义 CMake 项目

将下面的内容保存为 `m1_demo/CMakeLists.txt`，与 `main.cpp` 放在同一目录。工程使用 `CMAKE_SYSTEM_PROCESSOR` 选择架构，链接 v1.0.1 的动态库。

::: details 展开 CMake 示例源码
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

进入存放 `main.cpp` 和 `CMakeLists.txt` 的 `m1_demo/` 目录，执行以下命令。若换了终端，请先重新设置 [`SDK_ROOT`](#sdk-root) 和 [`ROBOT_IP`](#连接机器人)。

```bash
mkdir -p build
cd build
cmake .. -DSDK_ROOT="$SDK_ROOT"
cmake --build . --target m1_demo
./m1_demo "$ROBOT_IP"
```

程序打印设备类型、SDK 版本和系统版本。看到 `First robot state received` 表示已收到状态并正常断开。部署到其他主机时，将程序和对应架构的 `librobot_sdk.so.1.0.1` 一同部署，并在目标主机上用 `ldd` 复核加载路径。

## 下一步

- 查看[示例程序目录](./08-examples-and-troubleshooting.md)和 [SDK 目录中的头文件](#sdk-root)。
- 要读取设备状态，查看[版本和设备信息](./06-01-connection-and-device-info.md#版本和设备信息)及 [`RobotState` 字段](./07-callbacks-data-types-and-status-reference.md#robotstate)。
- 要开发控制程序，先了解[控制权处理流程](./05-sdk-control-flow-and-task-handling.md#控制权处理流程)，再查[接口参考](./06-sdk-api-reference.md)。
