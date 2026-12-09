# 钢镚 L1 基础版二次开发指南

![点足钢镚 L1](../assets/images/products/l1.png)

## 概述

本指南面向使用标准点足钢镚 L1 开发上位机程序、采集本体状态或接入本体相机的开发者。首次调试从外置 Linux 开发电脑开始，依次验证网络、SDK 回包、控制权交接和视频链路。

### 从哪里开始

| 开发任务 | 操作顺序 | 通过标志 |
| --- | --- | --- |
| [确认设备](#base-start-configuration) | 核对本体铭牌、上装和遥控器 | 确认是标准点足钢镚 L1，知道开发电脑接入哪个网络 |
| [首次联机](#base-start-connection) | 查看选路和接收端口，构建并运行只读程序 | SDK 收到回包，机型、版本和状态能与目标设备核对 |
| [验证控制](#base-start-control) | 申请控制权、站立、停止、趴下并交还控制权 | 功能模式有可核对的反馈，本体停稳，现场遥控器恢复控制 |
| [验证本体视频](#base-start-video) | 启用视频流，先用播放器确认，再用程序取帧 | 画面持续更新，程序能读到连续帧和实际分辨率 |

把开发电脑的网口和地址、固件版本、SDK 提交和首个异常时间记在同一张联调表。首次读取状态时保持机器人静止。进入运动测试前，确认现场有人能操作已连接的遥控器。

### 公开资源与下载

| 资源 | 用途 |
| --- | --- |
| [L1 SDK 仓库](https://github.com/zsibot/genisom_L1_sdk) | 获取示例、头文件和 Linux 静态库。本文使用提交 `f7ccbf3` |
| [L1 文档首页](../index.md) · [SDK 服务接口](./06-sdk-service-interfaces.md) · [官方示例](./09-official-examples.md) | 查控制、心跳、实时状态、故障和示例按键 |
| [尺寸与安装](./03-system-architecture.md#dimensions) · [负载与 URDF](./03-system-architecture.md#payload-model-downloads) | 核对点足本体尺寸、安装孔位和负载。模型入口选择钢镚 L1 |
| [本体相机视频流](./07-onboard-camera-stream.md) | 查默认 RTSP 账号、视频开关和其他播放方式 |

<!-- pdf-page -->

<a id="base-start-configuration"></a>

## 基础版配置

| 配置项 | 标准点足钢镚 L1 |
| --- | --- |
| 本体形态与自由度 | 点足四足，12 个自由度，12 个一体化关节模组 |
| 站立尺寸（长 × 宽 × 高） | 约 630 × 360 × 415 mm |
| 趴地尺寸（长 × 宽 × 高） | 约 670 × 425 × 145 mm |
| 整机重量 | 15 kg |
| 电池 | 43.2 V，标称 5 Ah，额定 4.6 Ah |
| 本体防护与工作温度 | IP54，0–40 ℃ |
| 本体算力与开发 | 八核 CPU，支持 L1 HighLevel SDK，点足枚举为 `MODEL_XG`（[机型枚举](./06-02-real-time-sensor-data.md#model)） |
| 视频与扩展 | 本体相机通过 RTSP 验证，视频开关按当前固件和遥控器应用核对 |

标准点足 L1 从外部开发机接入本体。Orin NX、Mid-360、RealSense 深度相机与 GNSS/RTK 属于 EDU 上装配置，智航导航软件按 EDU 版本区分。 [L1 系列规格](./01-product-specifications.md)

<!-- pdf-page -->

## 1. 确认设备和开发路径

### 1.1 识别本体、开发电脑和遥控器

对照设备铭牌和外观识别标准点足 L1，再检查实际安装的上装。点足 L1 与点足 L1 EDU 的 SDK 机型均返回 `MODEL_XG`（[机型枚举](./06-02-real-time-sensor-data.md#model)）。

```text
Linux 开发电脑 ── HighLevel SDK / UDP ──┐
Linux 开发电脑 ←── 本体相机 / RTSP ──────┤ L1 本体
现场遥控器 ─────── 操作与接管 ───────────┘
```

| 设备 | 先确认什么 | 下一步 |
| --- | --- | --- |
| L1 本体 | 机型、开机状态、可用热点或有线地址 | 第 2 章核对网络和服务 |
| Linux 开发电脑 | 网卡、CPU 架构和 C++ 工具链 | 第 3 章编译并运行 SDK |
| 现场遥控器 | 能连接本体，能查看状态并执行紧急停止或阻尼切换 | 第 3 章验证接管，第 4 章按需启用视频 |

### 1.2 核对拓展接口

插拔拓展线缆和电源之前先关机，对照当前设备的接口定义核对电压、极性、针脚和外设功耗。

![钢镚 L1 机身拓展接口](../assets/images/expansion-ports.png)

| 接口 | 额定值和用途 |
| --- | --- |
| RJ45 与 USB | 1 个千兆 RJ45，2 个 USB-A |
| 12 V 输出 | 总功率上限 36 W |
| BAT 输出 | 标称 43.2 V，总功率上限 100 W |
| SBUS 与 UART | 各 1 个。按配套接口定义核对针脚、电平和通信参数 |

[二次开发硬件接口](./04-hardware-interfaces.md)

<!-- pdf-page -->

<a id="base-start-connection"></a>

## 2. 首次联网与环境检查

### 2.1 将开发电脑接入本体网络

在平整开阔处开机，等待机器人启动完成并保持静止。开发电脑连接机器人热点，或接入已经配置好地址的本体有线网络。本体默认热点地址为 `192.168.234.1`。使用有线网络或自定义地址时，把下方地址换成本体实际 IP。

在 **运行 SDK 的 Linux 开发电脑** 执行以下命令。

```bash
robot_ip=192.168.234.1
ip -br -4 address
ip route get "$robot_ip"
ping -c 3 "$robot_ip"
```

预期选路指向机器人所在的网口，`src` 为本机在该网络上的地址。若选到校园网、VPN 或另一块网卡，先修正选路。Ping 有回复时可记录 IP 联通，SDK 是否可用继续以第 3 章回包结果判定。Ping 无回复时先检查设备地址、热点或网线，再结合服务回包判断。

### 2.2 核对 SDK 双向 UDP

| 方向 | 默认地址或端口 | 验收方式 |
| --- | --- | --- |
| 开发电脑 → L1 本体 | `192.168.234.1:8081/UDP` | SDK 启动后能观察到发往本体的报文 |
| L1 本体 → 开发电脑 | 客户端本地 `8080/UDP` | 客户端收到状态回包，机型、版本和模式可核对 |

启动程序前在开发电脑检查端口。同一台开发机一次运行一个使用该接收端口的 SDK 示例或应用。

```bash
ss -lunp 'sport = :8080'
```

若端口已被占用，退出对应的旧进程后再启动只读程序。第 3 章仍等不到回包时，在开发电脑另开一个终端，填入 `ip route get` 输出的网口，启动抓包后重跑只读程序。Ubuntu 可用 `sudo apt install tcpdump` 安装抓包工具。

```bash
robot_ip=192.168.234.1
read -r -p '机器人网络对应的本机网口: ' robot_if
sudo tcpdump -ni "$robot_if" \
  "host $robot_ip and (udp port 8080 or udp port 8081)"
```

有发包、无回包时，检查本体服务是否就绪、回程网络和防火墙策略。有回包但读不到状态时，复核接收端口、所用 SDK 与固件版本。用 `Ctrl+C` 结束抓包。 [SDK 软件服务接口](./06-sdk-service-interfaces.md)

<!-- pdf-page -->

### 2.3 通过 SSH 登录运控板

需要维护本体时，先将开发电脑连入机器人网络。使用默认配置的设备时，执行以下命令，并在密码提示中输入 `firefly`。终端输入密码时通常不显示字符。

```bash
ssh firefly@192.168.234.1
```

设备改过维护地址或账号时，使用当前设备配置。登录后运行 `hostname` 核对目标，完成后运行 `exit` 退出。SSH 拒绝连接时检查所用网络、账号和目标维护服务。SDK 快速入门可直接在外置开发电脑继续。 [设备联网与 SSH 操作](./05-device-controller-and-app-guide.md)

### 2.4 记录设备与开发环境

在开发电脑执行以下命令。构建所需工具见 3.1 节，运控版本在第 3 章成功读取后补录。

```bash
uname -m
cat /etc/os-release
cmake --version
c++ --version
```

| 记录项 | 记录内容 |
| --- | --- |
| 设备 | 机型、运控版本、任务版本、联调日期 |
| 开发环境 | Linux 版本、CPU 架构、编译器和 CMake 版本 |
| 通信 | 热点或有线、实际网口、源 IP、本体 IP、UDP 端口 |
| SDK | 提交号、头文件和静态库来源、示例路径 |

<!-- pdf-page -->

## 3. L1 SDK 构建、状态读取与控制

### 3.1 准备 SDK 并构建官方示例

在 Linux x86_64 或 aarch64 开发电脑准备 Git、支持 C++20 的编译器、CMake 3.22 或更新版本和 GNU `timeout`。在 Ubuntu 上可用 `sudo apt install git build-essential cmake file` 安装构建工具。示例链接 SDK 自带的 `lib/<架构>/libzsibot.a`。头文件、静态库和示例使用同一份提交。以下命令从新建的开发目录运行。

```bash
mkdir -p "$HOME/l1-base-dev"
cd "$HOME/l1-base-dev"
git clone https://github.com/zsibot/genisom_L1_sdk.git
cd genisom_L1_sdk
git switch --detach f7ccbf393e96f1205af8cce8070c5886f9641428
git rev-parse --short HEAD
cmake -S . -B build
cmake --build build --target remote_control sdk_control -j2
file build/example/remote_control build/example/sdk_control
```

已有同一提交的 SDK 时，从该 SDK 根目录执行 `git rev-parse` 和后续构建命令。预期产物位于 `build/example/`，`file` 显示的 ELF 架构应与执行主机相符。链接报错时优先核对编译目标、C++20 支持和两份 SDK 库的选择。 [SDK 开发与运行指南](./08-sdk-development-guide.md)

### 3.2 认识两个官方示例

| 程序 | 用途 | 初次操作 |
| --- | --- | --- |
| `build/example/remote_control` | 遥控键盘操作与状态查看 | 完成 3.5 节只读验收后可选运行。保持本体静止，终端前台只按小写 `i`，多次核对状态后按 `Ctrl+C` |
| `build/example/sdk_control` | 请求切换控制权、操作运动并查看反馈 | 按 3.7 节现场条件运行，退出前确认本体停稳和遥控接管 |

两个官方示例预置默认地址和端口。使用自定义地址或端口时，按当前 SDK 头文件修改示例中的 `ZsibotExecutor`（[执行器构造](./06-01-control-commands.md#创建-sdk-执行器)） 构造参数并重新编译。独立只读程序可从运行参数传入设备 IP。 [官方示例使用说明](./09-official-examples.md)

<!-- pdf-page -->

### 3.3 编写第一个只读 C++ 程序

在 SDK 同级目录创建 `status-reader/`，把本节代码保存为 `status.cpp`。程序启动 SDK 心跳，随后读取缓存。首次运行保持机器人静止。

```cpp
#include "zsibot_sdk/zsibot_api.h"
#include <arpa/inet.h>
#include <chrono>
#include <exception>
#include <iostream>
#include <thread>

int main(int argc, char** argv) try
{
    using namespace std::chrono_literals;
    const char* ip = argc == 2 ? argv[1] : "192.168.234.1";
    in_addr address{};
    if (argc > 2 || inet_pton(AF_INET, ip, &address) != 1) {
        std::cerr << "Usage: l1_status [robot_ipv4]\n";
        return 2;
    }

    std::cerr << "Waiting for SDK status from " << ip << '\n';
    zsibot::ZsibotExecutor robot(zsibot::Role::ROLE_SDK, ip);
    const auto deadline = std::chrono::steady_clock::now() + 5s;
    while (!robot.IsConnected()) {
        if (std::chrono::steady_clock::now() >= deadline) {
            std::cerr << "No SDK status from " << ip << " within 5 s\n";
            return 1;
        }
        std::this_thread::sleep_for(100ms);
    }

    const auto version = robot.GetVersion();
    const auto [roll, pitch, yaw] = robot.GetRPY();
    const auto [x, y, z] = robot.GetPosition();
    const auto faults = robot.GetFaultInfo();

    std::cout << "Latest cached status from " << ip << '\n'
              << "model=" << static_cast<int>(robot.GetModel()) << '\n'
              << "motion_fw=" << version.mc_version
              << " task_fw=" << version.dog_task_version << '\n'
              << "battery=" << robot.GetPower() << "%\n"
              << "function=" << static_cast<int>(robot.GetFunctionMode())
              << " control=" << static_cast<int>(robot.GetControlMode())
              << '\n'
              << "rpy(rad)=" << roll << ' ' << pitch << ' ' << yaw << '\n'
              << "odom(m)=" << x << ' ' << y << ' ' << z << '\n'
              << "faults=" << faults.size() << '\n';
    for (const auto& fault : faults) {
        std::cout << fault.level << ' ' << fault.module << '/'
                  << fault.submodule << " code=" << fault.error_code << '\n';
    }
    return 0;
}
catch (const std::exception& error)
{
    std::cerr << "SDK error: " << error.what() << '\n';
    return 3;
}
```

<!-- pdf-page -->

### 3.4 配置只读程序的 CMake 工程

把以下内容保存为 `status-reader/CMakeLists.txt`。`L1_SDK_DIR` 指向包含 `include/` 和 `lib/` 的 SDK 根目录。

```cmake
cmake_minimum_required(VERSION 3.22)
project(l1_status LANGUAGES CXX)

set(L1_SDK_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../genisom_L1_sdk"
    CACHE PATH "Directory containing the L1 SDK CMakeLists.txt")
find_package(Threads REQUIRED)
add_subdirectory("${L1_SDK_DIR}" sdk EXCLUDE_FROM_ALL)

add_executable(l1_status status.cpp)
target_compile_features(l1_status PRIVATE cxx_std_20)
target_link_libraries(l1_status PRIVATE zsibot_sdk)
```

### 3.5 构建并运行只读程序

在 `status-reader/` 中执行以下命令。已有 SDK 时填入实际绝对路径，最后一个参数填入本体 IP。

```bash
cd "$HOME/l1-base-dev/status-reader"
cmake -S . -B build -DL1_SDK_DIR="$HOME/l1-base-dev/genisom_L1_sdk"
cmake --build build --target l1_status -j2
robot_ip=192.168.234.1
timeout -k 1s 10s ./build/l1_status "$robot_ip"
printf 'Exit code: %s\n' "$?"
```

`ZsibotExecutor`（[执行器构造](./06-01-control-commands.md#创建-sdk-执行器)） 构造过程可能等待首个机型消息。外层 `timeout` 限制整个进程的运行时间，程序内部的等待上限从构造完成后计算。下一节说明如何核对输出。

<!-- pdf-page -->

### 3.6 核对状态和退出结果

| 输出项 | 判断方法 |
| --- | --- |
| 机型与版本 | `model=0` 对应 `MODEL_XG`（[机型枚举](./06-02-real-time-sensor-data.md#model)）。核对实际运控和任务版本。版本字段为空时复查本体服务和状态上报 |
| 电量和模式 | 对照遥控端实际电量、控制来源与本体姿态。`GetFunctionMode()` 表示当前控制来源，`GetControlMode()`（[速度与模式查询](./06-02-real-time-sensor-data.md#获取速度和模式)） 表示本体控制状态 |
| IMU 与里程计 | RPY 依次为滚转、俯仰、偏航，单位 rad。位置为世界坐标系 XYZ，单位 m |
| 故障信息 | 输出来自最近缓存。空列表只说明这次读取的缓存为空。现场告警仍需核对 |
| 退出码 | `0` 已打印状态。`1` 初始化后等待连接超时。`2` 参数错误。`3` SDK 异常。`124` 为外层 `timeout` 到时，`137` 为到时后强制终止 |

用同一程序重复读取，检查版本有值、现场电量和模式一致、需要的状态持续到达。`IsConnected()`（[连接状态检测](./06-03-heartbeat.md#检查连接状态)） 表示 SDK 的连接判断，各 Getter 提供最近缓存。字段持续为空、状态与本体不符或一直等不到机型时，先按 2.2 节检查 UDP 回包。

[实时状态接口](./06-02-real-time-sensor-data.md) · [心跳检测](./06-03-heartbeat.md) · [故障信息查询](./06-05-fault-information.md)

<!-- pdf-page -->

<a id="base-start-control"></a>

### 3.7 验证控制权、停止与交还

完成只读验收后，在平整开阔处做站立与接管测试。清空运动范围，安排现场人员手持已连接的遥控器，约定紧急停止方式。确认本体电量和状态适合试动，结束其他运动程序和 SDK 示例，再从 SDK 根目录启动下方程序。保持终端焦点和英文输入法。

```bash
./build/example/sdk_control
```

| 步骤 | 按键 | 现场通过标志 |
| --- | --- | --- |
| 查看状态 | `i` | 当前状态能与设备及遥控器核对 |
| 请求控制权 | `k`，再按 `i` | 反馈 `FM_SDK`（`3`，[功能模式枚举](./06-02-real-time-sensor-data.md#functionmode)）后进入下一步 |
| 确认输入归零并站立 | `c`，再按 `2` | 本体站稳，四足支撑正常 |
| 短距离移动（可选） | `i` 确认慢速，短按一次 `w`，随即按 `c` | 现场人员准备接管，确认设备短移后实际停住 |
| 停止并趴下 | `c`，观察停稳后按 `1` | 现场观察到本体停稳，再进入稳定趴下状态 |
| 交还遥控 | `r`，再按 `i` | 反馈 `FM_REMOTE`（`1`），现场确认遥控器恢复操作 |
| 结束进程 | `Ctrl+C` | 本体已停稳，遥控接管已确认 |

`ROLE_SDK`（[通信身份与控制权](./03-system-architecture.md#控制权类型)） 是通信身份。控制权以 `GetFunctionMode()`（[速度与模式查询](./06-02-real-time-sensor-data.md#获取速度和模式)） 的反馈为准。按键触发的终端提示表示发出了请求，动作结果由本体和反馈确认。

慢速对应“速度等级” `SL_SLOW`（`1`，[速度等级](./06-02-real-time-sensor-data.md#speedlevel)）。`w` 发送 `0.5` 归一化前进输入，实际速度随运控与档位变化。松开方向键后仍需主动按 `c` 发零。 [控制指令接口](./06-01-control-commands.md) · [官方示例](./09-official-examples.md)

### 3.8 处理停止、失联和接管异常

| 现场现象 | 处置与恢复条件 |
| --- | --- |
| 发零后仍移动 | 停止输入方向指令。链路可用时按 `0` 请求软件急停，同时由现场人员执行约定的停止和接管。确认停稳后重新核对设备状态 |
| 状态回包中断 | 停止程序侧输入，由现场人员在安全位置执行停止和接管。网络恢复后重新读取状态、故障和控制来源 |
| 交还请求后仍显示 SDK 模式 | 保持本体停止，核对状态是否更新，由现场人员按遥控接管流程处置。确认遥控恢复后结束示例 |
| 程序结束后终端无回显 | 确认本体与接管状态后，在原终端运行 `stty sane`，需要时运行 `reset` |

[设备操作与遥控器](./05-device-controller-and-app-guide.md)

<!-- pdf-page -->

<a id="base-start-video"></a>

## 4. 本体视频与联调数据记录

### 4.1 启用本体相机

确认当前固件和遥控器应用支持本体视频。让机器人开机并保持静止。在已连接的带屏遥控器应用设置中，打开“视频流开关”并保存。开发电脑接入第 2 章确认的本体网络。

| 参数 | 默认值或确认方式 |
| --- | --- |
| 服务地址 | `rtsp://192.168.234.1:8554/test`，按目标设备替换地址、端口或路径 |
| 编码与传输 | H.264。4.3 节的 OpenCV 示例使用 RTSP over TCP |
| 认证 | 使用本体当前的 RTSP 账号和密码。默认值及编码规则见本体相机参考 |

### 4.2 用 VLC 确认视频能持续更新

在开发电脑打开 **VLC → 媒体 → 打开网络串流**，输入 `rtsp://192.168.234.1:8554/test`，按播放器提示填写 RTSP 账号和原始密码。对着相机前方移动目标，观察画面是否持续更新。

| 现象 | 第一项检查 |
| --- | --- |
| 连接超时或拒绝 | 核对实际地址、TCP `8554`、视频开关及网络策略 |
| `401 Unauthorized` | 核对 RTSP 账号和密码。URL 内凭据按 URL 编码，独立认证框使用原始值 |
| 已连接但黑屏或画面停住 | 核对流路径 `/test` 和客户端解码，重新开启并保存视频流开关，再打开播放器 |

SDK 状态回包和 RTSP 视频分别验收。 [本体相机视频流](./07-onboard-camera-stream.md)

<!-- pdf-page -->

### 4.3 用 OpenCV 读取视频帧

VLC 播放通过后，在开发电脑的 Python 虚拟环境安装支持 FFmpeg 后端的 OpenCV。Ubuntu 上可用 `sudo apt install python3-venv` 安装虚拟环境支持。把程序保存为 `read_camera.py`，从开发电脑终端运行，按提示输入 RTSP 账号和密码。使用自定义端口或流路径时，修改代码开头的 `PORT` 和 `PATH`。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install opencv-python-headless
python read_camera.py
```

<!-- pdf-page -->

```python
import os
import warnings
from getpass import GetPassWarning, getpass
from ipaddress import IPv4Address
from urllib.parse import quote

os.environ["OPENCV_FFMPEG_CAPTURE_OPTIONS"] = "rtsp_transport;tcp"
os.environ["OPENCV_FFMPEG_LOGLEVEL"] = "-8"
os.environ["OPENCV_LOG_LEVEL"] = "SILENT"

import cv2

PORT = 8554
PATH = "/test"
FRAME_COUNT = 5


def read_frames(source):
    parameters = []
    for prop in ("CAP_PROP_OPEN_TIMEOUT_MSEC", "CAP_PROP_READ_TIMEOUT_MSEC"):
        prop_id = getattr(cv2, prop, None)
        if prop_id is not None:
            parameters.extend((prop_id, 5000))

    capture = cv2.VideoCapture()
    try:
        if not capture.open(source, cv2.CAP_FFMPEG, parameters):
            print("无法打开流。检查网络、视频流开关、认证和 FFmpeg 后端。")
            return 2

        for index in range(1, FRAME_COUNT + 1):
            ok, frame = capture.read()
            if not ok:
                print(f"读取中断。已收到 {index - 1} 帧。")
                return 3
            height, width = frame.shape[:2]
            print(f"第 {index} 帧：{width} × {height}")
        return 0
    except cv2.error:
        print("OpenCV 取帧失败。请核对 FFmpeg 后端及超时参数支持。")
        return 3
    finally:
        capture.release()


def main():
    try:
        host = IPv4Address(input("机器人 IPv4 [192.168.234.1]：").strip()
                           or "192.168.234.1")
    except ValueError:
        print("请输入机器人当前的 IPv4 地址。")
        return 1

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", GetPassWarning)
            user = quote(getpass("RTSP 用户名："), safe="")
            password = quote(getpass("RTSP 密码："), safe="")
    except GetPassWarning:
        print("请在支持隐藏输入的交互式终端运行。")
        return 1

    return read_frames(f"rtsp://{user}:{password}@{host}:{PORT}{PATH}")


if __name__ == "__main__":
    raise SystemExit(main())
```

预期能读到多帧并输出真实帧宽、帧高。若 VLC 可播放而程序无法读取，核对 OpenCV 的 FFmpeg 后端、TCP 设置、设备地址和认证。设备侧画面是否持续变化以播放器观察为准。

<!-- pdf-page -->

### 4.4 记录 SDK 状态、故障与视频结果

按联调目的选择需要记录的字段。采样时间使用开发电脑时间。开始连续采样前核对 SDK 连接和数据更新，每次重连后再次核对使用的字段。

| 数据 | 记录方式 |
| --- | --- |
| IMU 与姿态 | `GetQuaternion()` 顺序 `[w, x, y, z]`，`GetRPY()`（[IMU 与姿态接口](./06-02-real-time-sensor-data.md#获取-imu-和姿态数据)） 顺序滚转、俯仰、偏航，单位 rad |
| 里程计 | `GetPosition()` 和 `GetWorldVelocity()` 对应世界坐标系，`GetBodyVelocity()`（[里程计接口](./06-02-real-time-sensor-data.md#获取里程计数据)） 对应机体坐标系，位置用 m，速度用 m/s |
| 点足关节 | 按髋外展、髋、膝取值。HighLevel 每项四腿顺序为左前、右前、左后、右后。角度用 rad、角速度用 rad/s、力矩用 N·m |
| 故障缓存 | 记录级别、模块、错误码、现场现象和时间。把设备实际告警与缓存结果一起保留 |

首次联调或提交故障记录时，可直接填写下表。

| 验收项 | 应记录的证据 | 实测结果 |
| --- | --- | --- |
| 设备与环境 | 日期、实际地址、运控与任务版本、SDK 提交 | 待填写 |
| SDK 状态 | 有效回包、机型、电量、模式、首个异常时间 | 待填写 |
| 控制与接管 | 控制权申请反馈、本体停稳、接管结果 | 待填写 |
| RTSP 与取帧 | 视频开关、脱敏地址、连续取帧结果、分辨率 | 待填写 |

两个官方示例和只读程序已在 Linux x86_64 编译链接通过。只读程序的超时和 OpenCV 示例的 H.264 解码已离线验证。UDP 实机回包、现场停止、遥控接管和本体视频由目标设备联调确认。 [实时状态接口](./06-02-real-time-sensor-data.md) · [故障信息查询](./06-05-fault-information.md)
