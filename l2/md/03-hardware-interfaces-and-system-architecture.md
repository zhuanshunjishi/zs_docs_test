# L2 硬件接口与系统架构

[返回文档总览](../index.md) | [产品介绍与规格](./01-product-introduction-and-specifications.md) | [SDK 快速开始](./06-sdk-quickstart.md)

## 系统组成

开发主机可直连机器人热点，也可和机器人接入同一局域网。有线连接可选扩展仓的 [M14 网口 1](#m14-18pin) 或 [M12 网口 2](#m12-17pin)，两者均支持千兆以太网。连接时使用[机器人当前的 IP 地址](./06-sdk-quickstart.md#连接机器人)。

<SdkCommunication />

### 通信通道与数据方向 {#sdk-network}

应用在开发主机上创建 [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient)，通过 `client.GetDogHandler()` 取得 [`DogHandler`](./07-sdk-api-reference.md#sdk-versions)，在连接前注册[数据回调和控制应答回调](./08-callbacks-data-types-and-status-reference.md#回调模型)。

| 通信通道 | 发送端、接收端与用途 |
| --- | --- |
| UDP `8082` 或 WebSocket `8081` | 机器人监听所选端口。开发主机与机器人经[主通道](./07-01-connection-and-device-info.md#connect)交换握手、命令、应答、状态和会话信息。 |
| UDP `8084` | 机器人向开发主机上报关节与 IMU 复合状态，典型频率 500 Hz。 |
| UDP `8083` | 开发主机通过 [`JointControl()`](./07-02-robot-control.md#lowlevel) 向机器人发送关节目标，典型频率 1 kHz。 |
| ROS 2 图像话题 | L2-W Ultra 的相机节点发布图像，应用按[相机、格式和分辨率](./camera-topic-configuration.md)订阅。采用 DDS 时，端口取决于[域 ID 和参与者配置](https://github.com/ros2/ros2_documentation/blob/humble/source/Concepts/Intermediate/About-Domain-ID.rst)。 |

- **确认起立。** `OnStandUp()` 确认机器人收到请求。查看新上报的 [`motion_status`](./08-callbacks-data-types-and-status-reference.md#运动状态) 判断姿态是否已切换。
- **核对关节反馈。** 收到 `granted` 后，SDK 在主机端监听 `8084`。先对照[本次会话的名称列表](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback)核对首帧，再向机器人端 `8083` 发送目标。运行中持续核对反馈，断连后按[恢复流程](./07-01-connection-and-device-info.md#recovery)重新确认会话。
- **调整码率。** 主通道上的 [`UpdateCameraBitrate()`](./07-05-peripherals-and-camera.md#updatecamerabitrate) 用 `camera_name` 指定 `camera_front` 或 `camera_back`，通过 `OnUpdateCameraBitrateAck()` 核对生效值。读取图像时，使用发布节点提供的 Topic。

端口和频率依据 SDK v1.0.1 的[客户端接口](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md)、[机型能力表](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_api_capability_zh.md#lowlevel-低层控制接口)和 [Lowlevel V2 数据通道](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_network_zh.md#lowlevel-数据通道端口-80838084)。可按帧序号和接收时间核对实际到达频率。

## 上装安装范围

上装安装在机背导轨范围内，可用空间为 210 × 192 × 300 mm，建议上装重量不超过 16 kg。导轨安装孔为 M4 螺纹孔，螺纹有效深度为 6 mm。

![上装安装范围与接口位置](../assets/product/l2-payload-diagram.png)

规划上装的重心、安装位置、供电、接口和走线后，正式安装前请咨询售后。接入外设前核对工作电压、电流和启动峰值。未使用的航插应安装防护盖。

<a id="exterior-model-downloads"></a>

## 外观模型下载

按设备型号下载对应的 STP 外观模型，在支持 STEP 格式的 CAD 软件中查看外观尺寸、布置上装和核对装配空间。也可在[下载汇总](./downloads.md#models)按机型筛选。

| 资料 | 用途 | 下载 |
| --- | --- | --- |
| 智身钢镚 L2 外观模型 | 文件显示轮足结构，设计点足版上装前请核对机型和安装孔位 | <a href="../assets/downloads/l2-exterior-model.stp" download>下载 STP 模型</a> |
| 智身钢镚 L2-W Ultra 外观模型 | 查看 L2-W Ultra 外观尺寸和核对上装空间 | <a href="../assets/downloads/l2-w-ultra-exterior-model.stp" download>下载 STP 模型</a> |

## URDF 机器人模型 {#urdf-models}

查看连杆、关节和碰撞几何时，点击对应的 URDF 文件。用于可视化或仿真时，请获取**完整机型目录**。描述文件通过 `../meshes/BASE_LINK.STL` 等相对路径引用网格，`urdf/` 与 `meshes/` 需保持同级。

| 机型 | 足端形态 | URDF 描述文件 | 描述文件与网格 |
| --- | --- | --- | --- |
| L2 | 点足 | [`genisom_l2.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_l2/urdf/genisom_l2.urdf) | [查看机型目录](https://github.com/zsibot/genisom_model/tree/main/genisom_l2) |
| L2-W | 轮足 | [`genisom_l2_w.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_l2_w/urdf/genisom_l2_w.urdf) | [查看机型目录](https://github.com/zsibot/genisom_model/tree/main/genisom_l2_w) |
| L2-W Ultra | 轮足 | [`genisom_l2_w_ultra.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_l2_w_ultra/urdf/genisom_l2_w_ultra.urdf) | [查看机型目录](https://github.com/zsibot/genisom_model/tree/main/genisom_l2_w_ultra) |

URDF 中的关节名用于描述模型。进行 Lowlevel 控制时，请使用[当前会话协商的关节名称](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback)。[模型与预览图许可](../assets/downloads/genisom-model-LICENSE.txt)

## 扩展仓与接口位置

扩展仓位于机身侧面。使用配套的 3 mm 内六角螺丝刀依次拆下两颗 M4 螺丝，再取下盖板。接线完成后复位盖板，依次拧紧螺丝。

![扩展仓在机身侧面的位置](../assets/product/l2-expansion-location.png)

## 接口功能与参数

![扩展仓接口布局](../assets/product/l2-expansion-ports.png)

| 序号 | 连接器 | 子接口 | 数量 | 说明 |
| ---: | --- | --- | ---: | --- |
| 1、4 | USB 接口 | Type-C | 2 | 输出 5 V、1 A，可连接外部存储设备、摄像头和传感器等 USB 设备 |
| 2 | M14 18PIN | PPS 接口 | 1 | 用于 GNSS 同步、基站同步、多设备协同、上装同步触发、SLAM 地图时间校准和日志同步分析 |
| 2 | M14 18PIN | 以太网口 | 1 | 支持 1000 Mbps 传输，可用于高速数据传输、网络连接、远程监控和上装通信 |
| 2 | M14 18PIN | 电源接口 | 1 | `VBAT` 输出，本路总功率不高于 100 W。见[供电限制](#power-limits) |
| 2 | M14 18PIN | RS485 接口 | 1 | 差分串行总线，可连接工业 PLC、外置传感器和执行机构。说明书标注的传输距离不超过 1200 m |
| 2 | M14 18PIN | UART1_TX | 1 | [针脚 5](#m14-18pin) 标为 `UART1_TX`。使用前按硬件版本确认开放用途与逻辑电平 |
| 3 | M12 17PIN | SBUS 接口 | 1 | 用于连接遥控接收器或其他支持 SBUS 协议的设备 |
| 3 | M12 17PIN | UART2 | 1 | [针脚 4](#m12-17pin) 为 `UART2_TX`，针脚 9 为 `UART2_RX`。接入外设前核对逻辑电平和串口参数 |
| 3 | M12 17PIN | 以太网口 | 1 | 支持 1000 Mbps 传输，可用于高速数据传输、网络连接、远程监控和上装通信 |
| 3 | M12 17PIN | 电源接口 | 1 | 24 V 输出，总功率不高于 100 W |
| 5 | SIM 卡槽 | 4G/5G 卡槽 | 1 | 用于蜂窝通信，仅支持中国移动、中国联通和中国电信的 SIM 卡 |
| 顶部 | RTK 接口 | RTK | 2 | L2-W Ultra 使用，用于连接 RTK 天线或定位模块 |

### 供电限制 {#power-limits}

M14 的电源引脚标为 `VBAT`。早期手册标注的 50.4 V 不能作为恒定输出电压的保证。选用外设前，请按交付硬件的电气规格核对输出电压范围和稳压方式。

M14 的 `VBAT` 和 M12 的 24 V 各自标注的功率上限为 100 W。两路同时带载时，需另行核实整机可用的总功率和启动峰值限制。软件控制见 [SDK 外设供电通道](./07-05-peripherals-and-camera.md#外设供电控制)。

## 接线要求

- 接入上装前，先测量实际电压并核对极性。设备启动电流、持续功耗和峰值功耗均应计入供电预算。
- 禁止带电插拔航空插头，禁止将 M12 的 24 V 和 M14 的 `VBAT` 输出并联。
- 两路千兆以太网接入上装设备时，应避免与机器人现有地址冲突。
- UART 的逻辑电平、串口参数和报文格式应与外接设备保持一致。
- 外接 SBUS 控制设备前，应明确控制权优先级和急停路径，防止多个控制端同时下发运动命令。
- RS485 布线宜使用双绞线，并确认总线端接、电平和设备地址。

## 航插线序

::: warning 端面方向与通电检查
下图均为机器人**板端对接面（VIEW A）**。从线端插头的对接面观察时，应按定位键方向核对镜像关系，并对照配套线束图确认针号。关机后接线，完成线束后逐针检查短路、反接和绝缘，再进行空载通电测试。
:::

### M14 18PIN

| 项目 | 内容 |
| --- | --- |
| 名称 | 18PIN 航插 |
| 板端航插型号 | `STA思大 M14A-18PFM-GP17-CS24044` |
| 板端航插端面 | ![M14 18PIN 航插端面](../assets/product/l2-m14-connector.png) |

| 针脚 | 定义 | 针脚 | 定义 |
| ---: | --- | ---: | --- |
| 1 | Vbat | 10 | RS485_B |
| 2 | Vbat | 11 | RS485_A |
| 3 | GND | 12 | GND |
| 4 | PPS | 13 | GND |
| 5 | UART1_TX | 14 | GND |
| 6 | 网口 1 A+ | 15 | 网口 1 C+ |
| 7 | 网口 1 A- | 16 | 网口 1 C- |
| 8 | 网口 1 B+ | 17 | 网口 1 D+ |
| 9 | 网口 1 B- | 18 | 网口 1 D- |

### M12 17PIN

| 项目 | 内容 |
| --- | --- |
| 名称 | 17PIN 航插 |
| 板端航插型号 | `STA思大 3CS24-M12-P17A-GPFM12-CS24044` |
| 板端航插端面 | ![M12 17PIN 航插端面](../assets/product/l2-m12-connector.png) |

| 针脚 | 定义 | 针脚 | 定义 |
| ---: | --- | ---: | --- |
| 1 | 网口 2 B+ | 10 | 网口 2 B- |
| 2 | 网口 2 A+ | 11 | 网口 2 D+ |
| 3 | 网口 2 A- | 12 | 网口 2 C+ |
| 4 | UART2_TX | 13 | 网口 2 C- |
| 5 | 24 V | 14 | 24 V |
| 6 | 24 V | 15 | GND |
| 7 | GND | 16 | 网口 2 D- |
| 8 | GND | 17 | `SBUS` |
| 9 | UART2_RX |  |  |

### 航插调试线

M14 和 M12 调试线各一条。A 端连接机器人。B 端的编号 ①、②、③ 分别表示以太网、电源和信号分支。板端针脚编号见上方两张线序表。

**核对线束版本**　先按交付资料确认线束图号和适用批次。图中 VIEW A 表示板端对接面，线端针号按配套线束图核对。下列线色用于辅助识别。

<CableReference />

## 上装集成流程

1. 根据尺寸、重量和重心确定安装位置。
2. 核对外设电压、持续功耗和启动峰值，再选择 M12 的 24 V、M14 的 `VBAT` 或 USB 供电。
3. 确认通信接口、电平、线序和带宽。
4. 关机并拆除电池后制作和连接线束。
5. 先不安装运动负载，进行绝缘、短路和空载通电检查。
6. 固定线缆，避开关节运动范围和传感器视野。
7. 低速测试站立、转向、上下坡和急停。

## 硬件安全要求

- 上装高度不超过 300 mm，建议负载不超过 16 kg。
- 扩展接口盖、航空插头防护盖和线缆密封件应安装到位。
- 不得在机器人运动时拆装电池、上装或线束。
- 电源地与信号地的连接方式应在系统设计阶段确认，避免环流和通信干扰。
- 高功率上装需要单独评估热量、保险和故障断电方式。
- 每次改线后先完成静态测试，再开放运动命令。
