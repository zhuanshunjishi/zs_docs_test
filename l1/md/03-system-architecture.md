# 硬件、软件与结构架构

<script setup>
import SdkTransport from '../.vitepress/theme/SdkTransport.vue'
import dimensionsImage from '../assets/images/dimensions/zsl-1-dimensions.png'
</script>

[返回首页](../index.md) | [硬件接口](./04-hardware-interfaces.md) | [SDK 软件服务接口](./06-sdk-service-interfaces.md) | [SDK 开发与运行指南](./08-sdk-development-guide.md) | [本体相机视频流](./07-onboard-camera-stream.md)

## 系统架构

钢镚L1 整机由硬件设备、硬件控制与数据预处理、应用与系统接口、Robot Interface 和云端管理等部分组成。

![钢镚L1 整机系统架构](../assets/images/system-architecture-v15.jpg)

该图展示整机功能分层，不代表 SDK 已开放的接口清单。虚线框为选配或预留接口，实际支持范围由机型、固件和交付配置决定。

## 结构与安装

<a id="dimensions"></a>

### 钢镚L1 尺寸与安装参考

<p><a :href="dimensionsImage" target="_blank" rel="noopener" aria-label="在新标签页查看钢镚L1 尺寸原图"><img class="dimension-diagram" :src="dimensionsImage" alt="钢镚L1 本体尺寸与安装孔位（单位：mm）" /></a></p>

<a id="payload-model-downloads"></a>

### 负载设计参考与模型下载

#### 钢镚L1

| 资料 | 用途 | 下载 |
| --- | --- | --- |
| 钢镚L1 负载能力设计参考 | 查看不同负载质心位置对应的负载参考值、坐标定义和实验条件 | [下载 PDF](../assets/downloads/zsl-1-payload-design-reference.pdf) |
| 钢镚L1 外观模型 | 用于外观尺寸查看、上装布局和空间配合参考 | <a href="../assets/downloads/zsl-1-exterior-model.stp" download>下载 STP 模型</a> |
| 钢镚L1 URDF 模型 | 用于查看机器人连杆、关节及碰撞几何 | [在 GitHub 查看 URDF](https://github.com/zsibot/genisom_model/tree/main/genisom_l1) |

#### 钢镚L1-W

| 资料 | 用途 | 下载 |
| --- | --- | --- |
| L1-W 外观模型 | 用于外观尺寸查看、上装布局和空间配合参考 | <a href="../assets/downloads/l1-w-exterior-model.zip" download>下载 STP 模型</a> |
| L1-W URDF 模型 | 用于查看机器人连杆、关节及碰撞几何 | [在 GitHub 查看 URDF](https://github.com/zsibot/genisom_model/tree/main/genisom_l1_w) |

#### 钢镚L1 EDU

| 资料 | 用途 | 下载 |
| --- | --- | --- |
| L1 EDU 外观模型 | 用于外观尺寸查看、上装布局和空间配合参考 | <a href="../assets/downloads/l1-edu-exterior-model.step" download>下载 STEP 模型</a> |
| L1 EDU URDF 模型 | 用于查看机器人连杆、关节及碰撞几何 | [在 GitHub 查看 URDF](https://github.com/zsibot/genisom_model/tree/main/genisom_l1_edu) |

#### 钢镚L1-W EDU

| 资料 | 用途 | 下载 |
| --- | --- | --- |
| L1-W EDU URDF 模型 | 用于查看机器人连杆、关节及碰撞几何 | [在 GitHub 查看 URDF](https://github.com/zsibot/genisom_model/tree/main/genisom_l1_w_edu) |

## SDK 与控制权

### SDK 能力

钢镚L1 SDK 通过 `zsibot::ZsibotExecutor`（[执行器构造](./06-01-control-commands.md#创建-sdk-执行器)） 提供统一的 HighLevel C++ 接口。

主要能力包括：

- 发送离散命令和连续遥控量
- 申请不同类型的控制权
- 读取电池、设备、模式、IMU、里程计、关节和故障状态
- 通过 JSON over UDP 与机器狗进行 HighLevel 通信
- 通过独立线程处理发送、接收和心跳
- 支持 `x86_64` 和 `aarch64` Linux 平台

### 控制权类型

| 控制权 | 含义 | 适用场景 |
| --- | --- | --- |
| Remote | 遥控器控制权 | 遥控操作 |
| SDK | 二次开发导航控制权 | 响应较小的速度指令（如 0.05 m/s）、回充等场景 |
| General SDK | 通用二次开发导航控制权 | 响应较大的速度指令（如 3 m/s）、爬楼梯等场景 |

`Role` 表示程序连接 SDK 时使用的通信身份，控制权表示机器人当前接受哪一类控制源，两者不是同一个概念。构造 `ROLE_SDK` 不等于已经获得 SDK 控制权；程序仍需发送相应的控制权命令，并根据 `GetFunctionMode()`（[速度与模式查询](./06-02-real-time-sensor-data.md#获取速度和模式)） 的反馈确认切换结果。

![L1 SDK 控制权申请时序图](../assets/images/diagrams/sdk-control-sequence.svg)

## 通信与连接

<SdkTransport />

HighLevel 通过 UDP 在开发机和机器人之间传送消息。LowLevel 在机器人本机通过共享内存交换电机命令和状态。查看[同一个关节在两套接口中的读法](./sdk-overview.md#same-joint)。

### HighLevel 通信结构

![L1 HighLevel 通信结构](../assets/images/diagrams/highlevel-communication.svg)

构造 `ZsibotExecutor`（[执行器构造](./06-01-control-commands.md#创建-sdk-执行器)） 时启动通信线程，公开的 getter 从内部状态缓存读取最近一次状态。析构对象时停止通信并等待线程结束。

### JSON over UDP

HighLevel 默认使用 JSON over UDP：

| 方向 | 默认目标 |
| --- | --- |
| SDK 向机器人发送 | `192.168.234.1:8081/UDP` |
| 机器人向 SDK 返回状态 | 开发电脑 `8080/UDP` |

本体相机使用独立的 RTSP 通道，默认拉流地址为 `rtsp://user:Abcd%232027%21@192.168.234.1:8554/test`，其中包含用户名和经过 URL 编码的密码。播放和程序取帧方法见[本体相机视频流](./07-onboard-camera-stream.md)。

JSON 负责组织命令、角色、遥控量和状态字段，UDP 负责低延迟网络传输。UDP 不保证每个数据包都到达，因此应用应使用状态反馈、超时和连接检查处理丢包或失联。

![L1 UDP 通信方向和端口](../assets/images/diagrams/udp-communication.svg)

### 心跳与连接

心跳是 SDK 周期性发送的在线信号，用于维持通信身份并判断连接是否仍然有效。

`IsConnected()`（[连接状态检测](./06-03-heartbeat.md#检查连接状态)） 返回 `true` 需要：

1. SDK 至少收到过一个机器人数据包
2. SDK 内部心跳计时没有超过连接超时阈值

因此 `ping` 成功与 SDK 已建立双向通信不是同一件事。

## 工程目录与静态库

[查看 SDK 核心文件与代码联动图](./sdk-overview.md#files) · [追踪 LowLevel 关节字段](./lowlevel-files.md#trace)

[Genisom L1 SDK 仓库](https://github.com/zsibot/genisom_L1_sdk/tree/main)提供接口头文件、API 文档、预编译静态库和两个 HighLevel 示例。下图列出开发时常用的文件。

```text
genisom_L1_sdk/
├── CMakeLists.txt
├── docs/
│   ├── zh/api_lowlevel.md
│   └── en/api_lowlevel.md
├── example/
│   ├── CMakeLists.txt
│   ├── remote_control.cpp
│   └── sdk_control.cpp
├── include/zsibot_sdk/
│   ├── zsibot_api.h
│   ├── zsibot_define.h
│   ├── zsibot_exception.h
│   └── lowlevel/
│       └── lowlevel.h
└── lib/
    ├── x86_64/libzsibot.a
    └── aarch64/libzsibot.a
```

`libzsibot.a` 是预编译静态库。两个版本的 API 相同，但分别包含 x86-64 和 ARM64 机器指令，不能混用。
