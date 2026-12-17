# Genisom M1 System Components, Hardware Interfaces, and Mechanical Design

[Documentation overview](../index.md) | [Operation and maintenance](./02-operation-and-maintenance.md) | [M1 SDK quickstart](./04-sdk-quickstart.md)

<script setup>
import SdkCommunication from '../../m1/.vitepress/theme/SdkCommunication.vue'
import PortGuide from '../../m1/.vitepress/theme/PortGuide.vue'
</script>

## System Components

The M1 includes a motion control host, navigation host, network switch, sensors, an expansion compartment, and external controllers.

### Hardware Architecture

The diagram shows how the main controller, compute board, sensors, power modules, and external interfaces connect.

![M1 hardware architecture](../assets/product/m1-hardware-architecture.png){width=3200 height=2120 .m1-drawing}

### Network Architecture and Components

Use the motion control host for SDK commands and device queries. The compute host provides navigation and selected ROS 2 topics. Choose the address according to the data source.

<SdkCommunication />

::: details View the internal network and Ethernet ports
![M1 SDK Network architecture](../diagrams/SDK-Network.svg)
:::

| Component | Responsibilities | Wired IP | Wireless IP |
| --- | --- | --- | --- |
| Motion control host | Motion control, system status, and SDK communication | `192.168.168.168` | `192.168.234.1` (Wi-Fi AP) |
| Navigation host | Mapping, localization, navigation, and obstacle avoidance | `192.168.168.100` | `192.168.168.100` |
| Network switch | Connects the motion control host, navigation host, and external Ethernet ports |  |  |
| External Ethernet port | Provides wired network access | Assigned by the LAN |  |
| SDK development computer | Runs your C++ program | Same network as the robot | Connects to the robot's Wi-Fi AP |

For the default IP addresses of the front and rear LiDAR units, see [Reading Sensor Data](./sensor-data-reading.md#lidar-imu-and-ultrasonic-sensors).

## Sensor Mounting Positions {#sensor-mounting-positions}

The coordinates below are in millimeters relative to the `BASE_LINK` origin. Positive X points forward, positive Y points left, and positive Z points up.

| Component | X (mm) | Y (mm) | Z (mm) | Notes |
| --- | ---: | ---: | ---: | --- |
| Body geometric center | 0 | 0 | -7.15 | |
| ICM42688 IMU (motion control) | 0 | 0 | 36.2 / 44.2 | 36.2 mm on V4, 44.2 mm on V5 and later |
| LUA300C IMU (automotive grade) | 0 | 0 | 56.9 | |
| Front Airy LiDAR | 404.3 | 0 | -37.7 | |
| Front IMX415 camera | 412.3 | 0 | 37.8 | |
| Front right fill light | 420.3 | -30.9 | 28.3 | 120° illumination angle |
| Front left fill light | 420.3 | 30.9 | 28.3 | 120° illumination angle |
| Rear Airy LiDAR | -404.3 | 0 | -37.7 | |
| Rear IMX415 camera | -412.3 | 0 | 37.8 | |
| Rear right fill light | -420.3 | -30.9 | 28.3 | 120° illumination angle |
| Rear left fill light | -420.3 | 30.9 | 28.3 | 120° illumination angle |
| Front right A22 ultrasonic sensor | 179.2 | -100.2 | 50 | |
| Front left A22 ultrasonic sensor | 179.2 | 100.2 | 50 | |

The body geometric center is 539.5 mm above the ground in the standing posture and 277.5 mm above the ground in the prone posture.

## Network and Communication Ports

The robot's Wi-Fi hotspot is named `M1-xxxxxxx`. The factory password is `12345678`.

Connect the development computer through the robot's Wi-Fi AP or external Ethernet port. The motion control host uses `192.168.234.1` over Wi-Fi and `192.168.168.168` over Ethernet. The navigation host uses `192.168.168.100` for both wired and wireless access. For connection and test steps, see the [M1 SDK quickstart](./04-sdk-quickstart.md#connect-to-the-robot).

| Direction | Port | Data and purpose |
| --- | ---: | --- |
| Development host ↔ motion host | WebSocket `8081` | Main channel when WebSocket is selected |
| Development host ↔ motion host | UDP `8082` | Default main channel for handshakes, commands, acknowledgments, robot state, and session management |
| Development host → robot | UDP `8083` | [Joint targets](./09-lowlevel.md#targets), typically 1 kHz |
| Robot → development host | UDP `8084` | [Joint and IMU feedback](./07-callbacks-data-types-and-status-reference.md#lowlevel-feedback), typically 500 Hz |
| Player connects to robot | RTSP `8554` | [Front and rear video streams](./video-stream-reading.md#connections-and-stream-urls) |

The SDK constructor defaults to `TransportProtocol::Udp`. For WebSocket, specify the protocol when constructing `SDKClient` and connect to port `8081`. After recovery, recheck session state and feedback. Actual frame rates depend on the device and network. [M1 network reference](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_network_zh.md#L18-L35)

### SSH Access to the Compute Host

| Model | Compute board | Login IP | Username | Password |
| --- | --- | --- | --- | --- |
| Genisom M1 | NX/S100 | `192.168.168.100` | `robot` | `1` |

## Expansion Compartment

The expansion compartment on the robot's back provides mounting, power, and communication connections for payloads. Its power button independently controls the expansion interfaces.

![M1 expansion compartment interfaces](../assets/product/m1-expansion-interface-diagram.png){width=687 height=290 .m1-drawing}

| Number | Interface | Quantity or capacity |
| --- | --- | --- |
| ① | 48 V power | 10 A × 1 |
| ② | 24 V power | 20 A × 1 |
| ③ | 24 V + Ethernet | 24 V / 3 A + 1 Gigabit Ethernet port |
| ④ | 12 V + Ethernet | 12 V / 5 A + 1 Gigabit Ethernet port |
| ⑤ | Serial | RS232 × 1, RS485 × 1, SBUS × 2, PPS × 1 |
| ⑥, ⑦ | USB 3.0 | 5 V / 1 A, 2 ports |
| ⑧ | RTK antenna connector | 1 |
| ⑨ | Expansion compartment power button | Controls power to the expansion interfaces |

### Aviation Connector Pinouts {#aviation-connector-pinouts}

The connector numbers match the expansion compartment diagram above. Before wiring, check the board-side connector model and pin diagram against the connector on the robot.

<PortGuide />

<a id="_1-48-v-power-and-2-24-v-power"></a>

#### ① 48 V Power and ② 24 V Power {#power-pins}

Both ports use the `STA思大-M12-S4S-GPFM16-135-CS24044` board-side connector.

![Board-side pin diagram for the four-pin power connector](../assets/product/connector-pinouts/power-connector.png){width=314 height=249 .m1-drawing}

| Pin | ① 48 V / 10 A | ② 24 V / 20 A |
| --- | --- | --- |
| 1 | `GND` | `GND` |
| 2 | 48 V | 24 V |
| 3 | 48 V | 24 V |
| 4 | `GND` (see drawing note below) | `GND` (see drawing note below) |

The drawing labels pin 4 as `PIN 4/PE`, while the pinout table lists `GND`. Verify this pin against the drawings for the delivered hardware revision before wiring.

<a id="_3-24-v-ethernet-and-4-12-v-ethernet"></a>

#### ③ 24 V + Ethernet and ④ 12 V + Ethernet {#ethernet-pins}

Both ports use the `STA思大-M12- P12A-GPFM12` board-side connector.

![Board-side pin diagram for the 12-pin power and Ethernet connector](../assets/product/connector-pinouts/ethernet-connector.png){width=268 height=214 .m1-drawing}

| Pin | ③ 24 V + Ethernet | ④ 12 V + Ethernet |
| --- | --- | --- |
| 1 | `GND` | `GND` |
| 2 | 24 V | 12 V |
| 3 | 24 V | 12 V |
| 4 | Ethernet `A+` | Ethernet `A+` |
| 5 | Ethernet `A-` | Ethernet `A-` |
| 6 | Ethernet `B+` | Ethernet `B+` |
| 7 | Ethernet `B-` | Ethernet `B-` |
| 8 | Ethernet `C+` | Ethernet `C+` |
| 9 | Ethernet `C-` | Ethernet `C-` |
| 10 | `GND` | `GND` |
| 11 | Ethernet `D+` | Ethernet `D+` |
| 12 | Ethernet `D-` | Ethernet `D-` |

<a id="_5-serial"></a>

#### ⑤ Serial {#serial-pins}

The board-side connector model is `STA思大-M12- P8A-GPFM12`.

![Board-side pin diagram for the eight-pin serial connector](../assets/product/connector-pinouts/serial-connector.png){width=254 height=212 .m1-drawing}

| Pin | Signal |
| --- | --- |
| 1 | `PPS` |
| 2 | `SBUS1` |
| 3 | `SBUS2` |
| 4 | `RS485A` |
| 5 | `RS485B` |
| 6 | `RS232_TX` |
| 7 | `RS232_RX` |
| 8 | `GND` |

<a id="_6-and-7-usb-3-0"></a>

#### ⑥ and ⑦ USB 3.0 {#usb-pins}

Both ports use the `STA思大-E10B- FT3-PPF` board-side connector. The source pinout table leaves the individual USB 3.0 pin assignments unspecified.

![Board-side USB 3.0 connector drawing](../assets/product/connector-pinouts/usb-connector.png){width=195 height=176 .m1-drawing}

<a id="device-paths-for-the-aviation-expansion-connector"></a>

### Device Paths for the Aviation Expansion Connector {#serial-paths}

Device paths for the expansion compartment's serial interface (⑤) vary by hardware revision. Use the path for your robot's revision when connecting a peripheral.

| Interface | V3 Device Path | V4 Device Path |
| --- | --- | --- |
| RS232 | `/dev/ttyTHS3` | `/dev/ttyCH9344USB4` |
| RS485 | `/dev/ttyTHS1` | `/dev/ttyCH9344USB5` |
| SBUS1 | `/dev/ttyACM2` | `/dev/ttyCH9344USB2` |
| SBUS2 | `/dev/ttyACM3` | `/dev/ttyCH9344USB3` |

<a id="power-and-protection"></a>

### Power and Protection {#power-limits}

Check current per port, total simultaneous load, and startup peaks. The SDK [power enums and protocol IDs](./06-05-peripherals-and-camera.md#external-power-supply) identify logical channels. Verify physical pins against the board drawing and the wiring diagram for the supplied hardware.

- The combined output of all expansion power connectors must stay at or below 480 W.
- Fit the protective caps to unused aviation connectors to maintain IP67 protection.
- When performing the platform-climbing stunt, remove all payloads and make sure the battery indicator shows at least two bars.

## Payload Design and Model Downloads {#payload-model-downloads}

Use the payload capacity reference and mounting space drawing when designing a payload. Check assembly clearance with the STP exterior model. For simulation or kinematic modeling, keep the M1 model’s `urdf/` and `meshes/` folders side by side so the mesh paths resolve. See [Downloads](./downloads.md#models) for drawing and STP archive sizes.

| Resource | Use | Access |
| --- | --- | --- |
| Genisom M1 payload capacity reference | Check payload design values | [Download PDF](../assets/downloads/m1-payload-design-reference.pdf) |
| Genisom M1 recommended mounting space | Check the recommended space for payload installation | [Download PDF](../assets/downloads/m1-mounting-space-reference.pdf) |
| Genisom M1 exterior model | Check external dimensions and assembly clearance | <a href="../assets/downloads/m1-exterior-model.zip" download>Download STP model (ZIP)</a> |
| Genisom M1 URDF model | Inspect links, joints, and collision geometry | [View URDF on GitHub](https://github.com/zsibot/genisom_model/tree/main/genisom_m1) |

The [`genisom_m1.urdf` model](https://github.com/zsibot/genisom_model/blob/main/genisom_m1/urdf/genisom_m1.urdf) contains 12 revolute joints, four continuous wheel joints, and fixed connections. Check [the session-to-model mapping](./09-lowlevel.md#joint-map) before using it with hardware.

## Video Streams

The M1 streams front and rear camera video over RTSP. Find the [stream URL and port](./video-stream-reading.md#connections-and-stream-urls) for your connection, then use [`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) to adjust the selected camera’s bitrate.
