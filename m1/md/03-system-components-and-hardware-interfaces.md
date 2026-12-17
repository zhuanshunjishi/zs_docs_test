# M1 系统组成、硬件接口与结构设计资料

[返回文档总览](../index.md) | [设备使用与维护](./02-operation-and-maintenance.md) | [M1 SDK 快速开始](./04-sdk-quickstart.md)

<script setup>
import SdkCommunication from '../.vitepress/theme/SdkCommunication.vue'
import PortGuide from '../.vitepress/theme/PortGuide.vue'
</script>

## 系统组成

M1 的系统主要由运控主机、导航主机、交换机、传感器、扩展仓和外部控制端组成：

### 硬件架构

下图展示主控、算力板、传感器、供电模块和对外接口之间的连接关系。

![M1 硬件架构简图](../assets/product/m1-hardware-architecture.png){width=3200 height=2120 .m1-drawing}

### 网络架构与组件

从开发主机访问 M1 时，运动控制与设备查询使用运控主机，导航及部分 ROS 2 话题由算力主机提供。先确定数据来源，再选择接入地址。

<SdkCommunication />

::: details 查看 M1 内部网络与网口连接
![M1 SDK 网络架构](../assets/sdk/SDK-Network_zh.svg)
:::

| 组件 | 主要职责 | 有线 IP | 无线 IP |
| --- | --- | --- | --- |
| 运控主机 | 运动控制、系统状态和 SDK 通信 | `192.168.168.168` | `192.168.234.1`（WiFi-AP） |
| 导航主机 | 建图、定位、导航和避障 | `192.168.168.100` | `192.168.168.100` |
| 交换机 | 连接运控主机、导航主机和外部网口 |  |  |
| 机器人外部网口 | 提供有线网络接入 | 由局域网分配 |  |
| SDK 开发主机 | 运行用户自己的 C++ 程序 | 与机器人处于同一网络 | 连接机器人 WiFi-AP |

前、后激光雷达的默认 IP 地址见[传感器数据读取](./sensor-data-reading.md#激光雷达、imu-和超声波)。

## 传感器安装位置 {#sensor-mounting-positions}

下表坐标以机身 `BASE_LINK` 为原点，单位为 mm。X、Y 和 Z 的正方向分别为机身前方、左侧和上方。

| 部件 | X (mm) | Y (mm) | Z (mm) | 备注 |
| --- | ---: | ---: | ---: | --- |
| 机身几何中心 | 0 | 0 | -7.15 | |
| ICM42688 IMU（运控用） | 0 | 0 | 36.2 / 44.2 | V4 为 36.2 mm，V5 及后续版本为 44.2 mm |
| LUA300C IMU（车规级） | 0 | 0 | 56.9 | |
| 前置 Airy 激光雷达 | 404.3 | 0 | -37.7 | |
| 前置 IMX415 相机 | 412.3 | 0 | 37.8 | |
| 右前补光灯 | 420.3 | -30.9 | 28.3 | 照射范围 120° |
| 左前补光灯 | 420.3 | 30.9 | 28.3 | 照射范围 120° |
| 后置 Airy 激光雷达 | -404.3 | 0 | -37.7 | |
| 后置 IMX415 相机 | -412.3 | 0 | 37.8 | |
| 右后补光灯 | -420.3 | -30.9 | 28.3 | 照射范围 120° |
| 左后补光灯 | -420.3 | 30.9 | 28.3 | 照射范围 120° |
| 右前 A22 超声波传感器 | 179.2 | -100.2 | 50 | |
| 左前 A22 超声波传感器 | 179.2 | 100.2 | 50 | |

机身几何中心的离地高度在站姿下为 539.5 mm，在匍匐姿态下为 277.5 mm。

## 网络结构与通信端口

机器人 Wi-Fi 热点名称为 `M1-xxxxxxx`，出厂密码为 `12345678`。

开发主机可以通过机器人 WiFi-AP 或外部网口接入系统。运控主机的 WiFi-AP 地址为 `192.168.234.1`，有线地址为 `192.168.168.168`；导航主机的有线 IP 和无线 IP 均为 `192.168.168.100`。本节用于说明网络结构和端口用途，实际连接和测试步骤见 [M1 SDK 快速开始](./04-sdk-quickstart.md#连接机器人)。

| 方向 | 端口 | 数据与用途 |
| --- | ---: | --- |
| 开发主机 ↔ 运控主机 | WebSocket `8081` | 显式选择 WebSocket 时使用的主通道 |
| 开发主机 ↔ 运控主机 | UDP `8082` | 默认主通道，传递握手、命令、应答、机器人状态及低层会话管理信息 |
| 开发主机 → 机器人 | UDP `8083` | [关节目标](./09-lowlevel.md#targets)，典型下发频率 1 kHz |
| 机器人 → 开发主机 | UDP `8084` | [关节和 IMU 复合反馈](./07-callbacks-data-types-and-status-reference.md#lowlevel-feedback)，典型反馈频率 500 Hz |
| 播放器访问机器人 | RTSP `8554` | [前、后相机视频](./video-stream-reading.md#连接与流地址) |

SDK 构造函数默认使用 `TransportProtocol::Udp`。如果使用 WebSocket，需要在构造 `SDKClient` 时指定协议，并连接 `8081` 端口。 主通道恢复后重新检查会话和反馈。表中频率为协议典型值，实际到达率取决于设备和网络。[官方 M1 网络说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_network_zh.md#L18-L35)

### 算力主机 SSH 登录

| 机型 | 算力板 | 登录 IP | 用户名 | 密码 |
| --- | --- | --- | --- | --- |
| M1 | NX/S100 | `192.168.168.100` | `robot` | `1` |

## 扩展仓

扩展仓位于机器狗背部，用于安装载荷、连接供电和通信线缆。扩展仓电源按键可以单独控制扩展接口的供电。

![M1 扩展仓接口示意](../assets/product/m1-expansion-interface-diagram.png){width=687 height=290 .m1-drawing}

| 序号 | 接口名称 | 数量或能力 |
| --- | --- | --- |
| ① | 48 V 电源 | 10 A × 1 |
| ② | 24 V 电源 | 20 A × 1 |
| ③ | 24 V + 网口 | 24 V / 3 A + 千兆网口 × 1 |
| ④ | 12 V + 网口 | 12 V / 5 A + 千兆网口 × 1 |
| ⑤ | 串口 | RS232 × 1、RS485 × 1、SBUS × 2、PPS × 1 |
| ⑥、⑦ | USB 3.0 | 5 V / 1 A，2 个 |
| ⑧ | RTK 天线接口 | 1 个 |
| ⑨ | 扩展仓电源按键 | 控制扩展接口供电 |

### 航空插头线序 {#aviation-connector-pinouts}

下列接口编号与上方扩展仓示意图一致。接线前，请对照板端航插型号和针脚图核对实物。

<PortGuide />

<a id="_1-48-v-电源与-2-24-v-电源"></a>

#### ① 48 V 电源与 ② 24 V 电源 {#power-pins}

板端航插型号均为 `STA思大-M12-S4S-GPFM16-135-CS24044`。

![四针电源接口的板端针脚图](../assets/product/connector-pinouts/power-connector.png){width=314 height=249 .m1-drawing}

| 针脚 | ① 48 V / 10 A | ② 24 V / 20 A |
| --- | --- | --- |
| 1 | `GND` | `GND` |
| 2 | 48 V | 24 V |
| 3 | 48 V | 24 V |
| 4 | `GND`（图纸标识见下） | `GND`（图纸标识见下） |

板端图将 4 号针脚标为 `PIN 4/PE`，线序表标为 `GND`。接线前请根据交付硬件版本和配套图纸核实该针脚定义。

<a id="_3-24-v-网口与-4-12-v-网口"></a>

#### ③ 24 V + 网口与 ④ 12 V + 网口 {#ethernet-pins}

板端航插型号均为 `STA思大-M12- P12A-GPFM12`。

![十二针电源和网口组合接口的板端针脚图](../assets/product/connector-pinouts/ethernet-connector.png){width=268 height=214 .m1-drawing}

| 针脚 | ③ 24 V + 网口 | ④ 12 V + 网口 |
| --- | --- | --- |
| 1 | `GND` | `GND` |
| 2 | 24 V | 12 V |
| 3 | 24 V | 12 V |
| 4 | 网口 `A+` | 网口 `A+` |
| 5 | 网口 `A-` | 网口 `A-` |
| 6 | 网口 `B+` | 网口 `B+` |
| 7 | 网口 `B-` | 网口 `B-` |
| 8 | 网口 `C+` | 网口 `C+` |
| 9 | 网口 `C-` | 网口 `C-` |
| 10 | `GND` | `GND` |
| 11 | 网口 `D+` | 网口 `D+` |
| 12 | 网口 `D-` | 网口 `D-` |

<a id="_5-串口"></a>

#### ⑤ 串口 {#serial-pins}

板端航插型号为 `STA思大-M12- P8A-GPFM12`。

![八针串口的板端针脚图](../assets/product/connector-pinouts/serial-connector.png){width=254 height=212 .m1-drawing}

| 针脚 | 信号 |
| --- | --- |
| 1 | `PPS` |
| 2 | `SBUS1` |
| 3 | `SBUS2` |
| 4 | `RS485A` |
| 5 | `RS485B` |
| 6 | `RS232_TX` |
| 7 | `RS232_RX` |
| 8 | `GND` |

<a id="_6、7-usb-3-0"></a>

#### ⑥、⑦ USB 3.0 {#usb-pins}

两个接口的板端航插型号均为 `STA思大-E10B- FT3-PPF`。原线序表未列出 USB 3.0 的逐针定义。

![USB 3.0 板端接口图](../assets/product/connector-pinouts/usb-connector.png){width=195 height=176 .m1-drawing}

<a id="航插扩展接口的设备路径"></a>

### 航插扩展接口的设备路径 {#serial-paths}

扩展仓串口（⑤）的设备路径随硬件版本而异。连接外设时，按机器人的硬件版本查找对应路径。

| 接口 | V3 设备路径 | V4 设备路径 |
| --- | --- | --- |
| RS232 | `/dev/ttyTHS3` | `/dev/ttyCH9344USB4` |
| RS485 | `/dev/ttyTHS1` | `/dev/ttyCH9344USB5` |
| SBUS1 | `/dev/ttyACM2` | `/dev/ttyCH9344USB2` |
| SBUS2 | `/dev/ttyACM3` | `/dev/ttyCH9344USB3` |

<a id="供电与防护"></a>

### 供电与防护 {#power-limits}

核对单口电流、所有负载同时运行时的总功率和启动峰值。SDK 的[外设电源枚举与协议编号](./06-05-peripherals-and-camera.md#外设电源)标识逻辑通道，实际引脚按上方板端图和交付接线图确认。

- 所有扩展供电接口的总功率不超过 480 W。
- 为保持 IP67，未使用的航空插头必须盖好防护盖。
- 执行爬高台特技时，机器人必须空载且电池电量不少于两格。

## 负载设计参考与模型下载 {#payload-model-downloads}

设计上装时，先查阅负载能力设计参考和上装空间示意图，再用 STP 外观模型核对装配间隙。仿真或运动学建模时，请将 M1 模型目录中的 `urdf/` 和 `meshes/` 保存在同一父目录下，以便加载网格。图纸和 STP 压缩包的大小见[下载汇总](./downloads.md#models)。

| 资料 | 用途 | 获取方式 |
| --- | --- | --- |
| 智身铜锤 M1 负载能力设计参考 | 查阅负载设计参考值 | [下载 PDF](../assets/downloads/m1-payload-design-reference.pdf) |
| 智身铜锤 M1 上装空间推荐示意图 | 查看推荐的上装布置空间 | [下载 PDF](../assets/downloads/m1-mounting-space-reference.pdf) |
| 智身铜锤 M1 外观模型 | 用于查看外观尺寸和核对装配空间 | <a href="../assets/downloads/m1-exterior-model.zip" download>下载 STP 模型（ZIP）</a> |
| 智身铜锤 M1 URDF 模型 | 查看机器人连杆、关节和碰撞几何 | [在 GitHub 查看 URDF](https://github.com/zsibot/genisom_model/tree/main/genisom_m1) |

查看 [`genisom_m1.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_m1/urdf/genisom_m1.urdf) 时，区分 12 个旋转关节、4 个连续旋转的轮端关节和固定连接。用于实机时，先核对[会话名称与模型映射](./09-lowlevel.md#joint-map)。

## 视频流

M1 的前后相机通过 RTSP 提供视频流。按接入方式查找[相机地址与端口](./video-stream-reading.md#连接与流地址)。应用程序可调用 [`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) 调整指定相机的码率。
