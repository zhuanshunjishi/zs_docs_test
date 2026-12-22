# L2 SDK 快速开始

[返回文档总览](../index.md) | [硬件接口与系统架构](./03-hardware-interfaces-and-system-architecture.md) | [SDK 接口参考](./07-sdk-api-reference.md)

::: tip 开始前
核对[版本对应表](./sdk-version-compatibility.md#版本对应表)，再[下载 SDK v1.0.1](./downloads.md#sdk)。已有 v0.2.3 工程请先看[版本迁移说明](./sdk-version-compatibility.md#migration)。
:::

## 开发环境

[SDK 环境说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/README_zh.md#L9-L14)列出的验证环境是 Ubuntu 22.04。下表以该环境下的 GCC 11.4 为编译器示例。

| 项目 | 要求或参考配置 |
| --- | --- |
| 操作系统 | Ubuntu 22.04（已验证环境） |
| 编译器 | 支持 C++17，例如 GCC 11.4 |
| CMake | 3.8 及以上 |
| Boost | 1.74 |
| 目标架构 | x86_64 或 aarch64，使用对应架构的动态库 |

## SDK 目录

解压或克隆后，进入同时包含 `include/`、`lib/` 和 `example/` 的 SDK 根目录。下文用 `SDK_ROOT` 表示该目录的绝对路径。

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

| 文件或目录 | 作用 |
| --- | --- |
| [`sdk_client.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_client.hpp) | [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient)、连接、设备查询与获取机型处理器 |
| [`dog_handler.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) | [`DogHandler`](./07-sdk-api-reference.md#sdk-versions)、四足业务与回调注册 |
| [`dog_callback.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_callback.hpp) | [`IDogDataCallback` 和 `IDogControlCallback`](./08-callbacks-data-types-and-status-reference.md#回调模型) |
| [`sdk_connection.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_connection.hpp) | 连接状态和自动重连配置 |
| [`sdk_error.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_error.hpp) | SDK 专用错误码 |
| [`sdk_type.hpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp) | 枚举、状态和数据结构 |
| `lib/x86_64` | x86_64 Linux 动态库 |
| `lib/aarch64` | ARM64 Linux 动态库 |
| `example` | 可编译的 C++ 示例 |

## 开发主机选择

SDK 可以在以下 Linux 环境运行：

- x86_64 Ubuntu 22.04 电脑，使用 `lib/x86_64`。
- ARM64 Ubuntu 22.04 主机，使用 `lib/aarch64`。
- 机器人内部 ARM64 Linux 环境，前提是系统允许安装编译工具并运行用户程序。

开发阶段建议使用独立 Ubuntu 主机，便于调试、保存日志和恢复程序。部署到机器人本机前，先在独立主机完成只读状态、急停、控制权和断连测试。

## 安装编译工具

```bash
sudo apt update
sudo apt install -y build-essential cmake libboost-all-dev
```

确认版本和架构：

```bash
g++ --version
cmake --version
uname -m
```

在运行示例的主机上执行 `uname -m`。输出 `x86_64` 时使用 `lib/x86_64/`，输出 `aarch64` 时使用 `lib/aarch64/`。

## 连接机器人

可以通过机器人 Wi-Fi 或扩展仓千兆以太网连接。先让开发主机和机器人处于同一网络，再确认机器人当前 IP。

连接超时和自动重连的默认值及配置条件见 [`ConnectionConfig`](./07-01-connection-and-device-info.md#connection-config)。

| 项目 | 配置 |
| --- | --- |
| SDK 客户端 | [`robot_sdk::SDKClient`](./07-01-connection-and-device-info.md#sdkclient) |
| 默认传输协议 | UDP |
| UDP 端口 | `8082` |
| WebSocket 端口 | `8081` |

```bash
ip addr
read -r -p '机器人 IP 地址：' ROBOT_IP
ping -c 4 "$ROBOT_IP"
```

示例默认连接机器人侧的 UDP 端口 `8082`。使用 WebSocket 时，构造客户端时选择 [`TransportProtocol::WebSocket`](./07-01-connection-and-device-info.md#sdkclient)，并向 [`Connect()`](./07-01-connection-and-device-info.md#connect) 传入端口 `8081`。`ping` 用于检查 IP 可达性。SDK 是否完成握手，请查看[连接状态](./07-01-connection-and-device-info.md#连接状态)。

## 编译示例

```bash
cd "$SDK_ROOT/example"
mkdir -p build
cd build
cmake ..
cmake --build . -- -j6
```

v1.0.1 构建结果中与四足机器人相关的示例如下。各程序的用途和前提见[示例程序列表](./10-examples-and-troubleshooting.md#示例程序)。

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

`dock_pairing` 的使用步骤见[充电桩配对示例](./10-examples-and-troubleshooting.md#充电桩配对示例)。

## 配置运行库

若首次启动 `quick_start` 时提示找不到动态库，在同一个终端设置搜索路径，并检查该程序实际加载的库。自建程序报错时，把 `ldd` 后面的路径换成报错的可执行文件。

```bash
export LD_LIBRARY_PATH="$SDK_ROOT/lib/$(uname -m)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
ldd "$SDK_ROOT/example/build/quick_start" | grep librobot_sdk
```

确认 `ldd` 输出中的 `librobot_sdk.so.1.0.1` 指向所选 SDK 的 `lib/x86_64/` 或 `lib/aarch64/` 目录。若仍显示 `not found`，请核对[动态库路径](./10-examples-and-troubleshooting.md#找不到-librobot-sdk-so)。

## 第一次运行

首次联调先检查连接和状态上报。以下命令在前面设置了 `SDK_ROOT` 和 `ROBOT_IP` 的开发主机终端中执行。

首次运行使用只读示例 [`quick_start`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp)。它先在 `DogHandler` 上注册数据回调，再通过 `SDKClient` 连接设备。连接成功后，程序最多等待 5 秒接收首条机器人状态。查看连续上报时参阅 [data.cpp](./10-examples-and-troubleshooting.md#data-cpp)。

```bash
cd "$SDK_ROOT/example/build"
./quick_start "$ROBOT_IP" 8082
printf 'Exit code = %s\n' "$?"
```

| 终端输出 | 如何核对 |
| --- | --- |
| `[OK] Connected` | 握手成功。按[终端打印的设备类型](./07-sdk-api-reference.md#l2-系列设备类型)和序列号核对目标机器人。 |
| `SDK version`、`Protocol version`、`Robot system version` | 依次为开发库、通信协议和机器人系统版本。对照[版本和设备信息](./07-01-connection-and-device-info.md#版本和设备信息)查询来源。 |
| `[OK] First robot state received` | [`OnRobotStateData()`](./08-callbacks-data-types-and-status-reference.md#data-events) 已收到首帧状态。 |
| `[WARN] Connected, but no robot state was received in 5 seconds` | 已建立连接，等待 5 秒仍未收到状态。见[首帧排查](./10-examples-and-troubleshooting.md#first-state)。 |
| `[FAILED] Disconnect` | 断开调用返回错误，记录错误码和消息。 |
| `[OK] Disconnected cleanly` | 已正常断开。还要核对首帧提示和程序退出码。 |

[quick_start.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp#L72-L92) 在连接成功、收到状态且正常断开后返回 `0`。`[WARN] Active faults` 后面的数字是当前上报的故障数量，进行控制前要另行查看[故障详情](./08-callbacks-data-types-and-status-reference.md#故障信息)。

## 最小连接程序

把以下代码保存为 `l2_demo/main.cpp`，再按[自建 CMake 工程](#自建-cmake-工程)编译。程序在握手后调用 [`GetDeviceInfo()`](./07-01-connection-and-device-info.md#版本和设备信息) 读取设备类型和序列号，调用 [`SystemVersion()`](./07-01-connection-and-device-info.md#版本和设备信息) 读取机器人系统版本，最后主动断开连接。
::: details 展开 C++ 示例源码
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

## 自建 CMake 工程

在 SDK 目录之外新建 `l2_demo/`。把上一节的代码保存为 `main.cpp`，再在同一目录创建 `CMakeLists.txt`。

```text
l2_demo/
├── CMakeLists.txt
└── main.cpp
```

`CMakeLists.txt`：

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

在 `l2_demo/` 目录执行以下命令。沿用前面设置的 `SDK_ROOT` 和 `ROBOT_IP`。

```bash
mkdir -p build
cd build
cmake ..
cmake --build . -- -j6
./l2_demo "$ROBOT_IP"
```

## 同步与异步调用

::: warning 回调线程
不要在 SDK 回调线程中调用同步接口。回调中只复制数据或更新轻量状态，文件写入、数据库操作和复杂计算放到应用工作线程。
:::

以下两段代码任选一种。示例假定 `client` 已连接，已通过 `auto dog = client.GetDogHandler();` 取得四足处理器并确认控制权。以 [`StandUp()`](./07-02-robot-control.md#姿态控制) 为例，`timeout_ms` 决定应用如何获取[命令发送结果](./07-sdk-api-reference.md#通用参数和返回值)。

- `timeout_ms == 0` 时，先检查函数返回值，确认请求已提交。随后由 [`WriteHandler`](./07-sdk-api-reference.md#通用参数和返回值) 报告发送结果。
- [`timeout_ms > 0`](./07-sdk-api-reference.md#通用参数和返回值) 时，函数等待发送完成或超时，返回 [`std::error_code`](./07-sdk-api-reference.md#通用参数和返回值)。示例中的 `2000` 表示最多等待 2 秒。

[`OnStandUp()`](./08-callbacks-data-types-and-status-reference.md#idogcontrolcallback) 确认机器人收到了请求。起立过程中，`RobotState::motion_status` 可能为 `MOTION_STATUS_STAND_UP`。如需继续移动，应等后续新收到的[运动状态](./08-callbacks-data-types-and-status-reference.md#运动状态)变为 `MOTION_STATUS_WALK`。

```cpp
// 异步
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
// 同步，最多等待 2 秒
auto ec = dog->StandUp(2000);
if (ec) {
    std::cerr << ec.message() << '\n';
}
```

## 推荐控制顺序

1. 创建 [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient)，通过 `client.GetDogHandler()` 取得四足处理器。
2. 在 `DogHandler` 上[注册](./07-03-data-reporting.md#回调注册) `IDogDataCallback` 和 `IDogControlCallback`。
3. 调用 [`Connect()`](./07-01-connection-and-device-info.md#connect) 并确认握手成功。
4. 核对设备类型、系统版本、急停状态、故障和电量。通过 [`RobotState::control_source`](./08-callbacks-data-types-and-status-reference.md#控制来源与急停) 查看当前控制来源。需要申请控制权时，按[控制权流程](./09-control-ownership-tasks-and-peripherals.md#推荐控制流程)检查本次申请的应答。
5. 调用 `StandUp()` 后，等待新的 `RobotState` 报告 `MOTION_STATUS_WALK`。等待超时、失去控制权、发生急停或故障时，中止本次流程并[检查状态和控制权](./09-control-ownership-tasks-and-peripherals.md#退出和异常处理)。
6. 确认姿态就绪后，再选择速度档位并核对档位上报。移动期间周期发送运动命令，正常停止时明确发送零速度。
7. 退出时，根据当前模式和连接状态执行[相应的退出流程](./09-control-ownership-tasks-and-peripherals.md#退出和异常处理)。

## 下一步

- 全部函数和能力范围：[L2 SDK 接口参考](./07-sdk-api-reference.md)
- 数据和回调：[L2 回调、数据类型与状态](./08-callbacks-data-types-and-status-reference.md)
- 控制流程：[L2 SDK 控制流程](./09-control-ownership-tasks-and-peripherals.md)
- 充电桩配对、回充和离桩：[L2 充电桩与任务](./07-04-dock-and-tasks.md)
- 外设供电、LED 与相机：[L2 外设与相机](./07-05-peripherals-and-camera.md)
- 示例与排障：[L2 示例程序与故障排查](./10-examples-and-troubleshooting.md)
