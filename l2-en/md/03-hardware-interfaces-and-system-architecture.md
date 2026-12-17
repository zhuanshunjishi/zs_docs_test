# Genisom L2 Hardware Interfaces and System Architecture

[Documentation Overview](../index.md) | [Product Introduction and Specifications](./01-product-introduction-and-specifications.md) | [SDK Quickstart](./06-sdk-quickstart.md)

## System Components

The development host can connect to the robot's Wi-Fi access point or use the same LAN as the robot. For Gigabit Ethernet, use [LAN 1 on M14](#m14-18pin) or [LAN 2 on M12](#m12-17pin) in the expansion compartment. Connect to the [robot's current IP address](./06-sdk-quickstart.md#connecting-to-the-robot).

<SdkCommunication />

### Communication paths {#sdk-network}

On the host, create an [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient), obtain the [`DogHandler`](./07-sdk-api-reference.md#sdk-versions) through `client.GetDogHandler()`, and register [data and control callbacks](./08-callbacks-data-types-and-status-reference.md#callback-model) before connecting.

| Channel | Endpoints and purpose |
| --- | --- |
| UDP `8082` or WebSocket `8081` | The robot listens on the chosen port. The [main channel](./07-01-connection-and-device-info.md#connect) carries the handshake, commands, acknowledgments, state reports and session messages in both directions. |
| UDP `8084` | The robot sends combined joint and IMU feedback to the development host, typically at 500 Hz. |
| UDP `8083` | The host sends joint targets to the robot through [`JointControl()`](./07-02-robot-control.md#lowlevel), typically at 1 kHz. |
| ROS 2 image topics | On the L2-W Ultra, camera nodes publish images. Subscribe by [camera, format and resolution](./camera-topic-configuration.md). DDS ports depend on [domain ID and participant settings](https://github.com/ros2/ros2_documentation/blob/humble/source/Concepts/Intermediate/About-Domain-ID.rst). |

- **Confirm the posture change.** `OnStandUp()` confirms receipt. Check [`motion_status`](./08-callbacks-data-types-and-status-reference.md#motion-status) in a fresh state report to verify that the robot has stood up.
- **Check joint feedback.** After `granted`, the SDK listens on host port `8084`. Check the first frame against the [names negotiated for this session](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback) before sending targets to robot port `8083`. Monitor feedback during control and recheck the session after [connection recovery](./07-01-connection-and-device-info.md#recovery).
- **Set the bitrate.** On the main channel, pass `camera_front` or `camera_back` as `camera_name` to [`UpdateCameraBitrate()`](./07-05-peripherals-and-camera.md#updatecamerabitrate). Check the applied value in `OnUpdateCameraBitrateAck()`. To read images, subscribe to the topic exposed by the publisher.

For SDK ports and typical rates, see the v1.0.1 [client API](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_client_api_en.md), [model capabilities](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_api_capability_en.md#lowlevel-control-apis) and [Lowlevel V2 channels](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/en/sdk_network_en.md#lowlevel-data-channels-ports-80838084). Use frame sequence numbers and arrival times to measure the actual rate.

## Payload Mounting Space

The payload mounts within the rails on the robot's back. The available space is 210 × 192 × 300 mm, and the recommended maximum payload weight is 16 kg. The rail mounting holes have M4 threads with an effective thread depth of 6 mm.

![Payload mounting space and connector locations](../assets/product/l2-payload-diagram.png)

Plan the payload's center of gravity, mounting position, power supply, connections, and cable routing, then consult after-sales support before installation. Check the operating voltage, current, and startup peaks before connecting a peripheral. Fit protective caps to unused aviation connectors.

## Exterior Model Downloads {#exterior-model-downloads}

Download the STP exterior model for your robot. Open it in CAD software that supports STEP to view the exterior dimensions, lay out the payload, and check assembly clearance. You can also [filter downloads by model](./downloads.md#models).

| Resource | Use | Download |
| --- | --- | --- |
| Genisom L2 exterior model | The model has wheels. Verify the model and mounting holes before designing a payload for the point-foot L2. | <a href="../assets/downloads/l2-exterior-model.stp" download>Download STP Model</a> |
| Genisom L2-W Ultra exterior model | Check exterior dimensions and payload clearance for Genisom L2-W Ultra | <a href="../assets/downloads/l2-w-ultra-exterior-model.stp" download>Download STP Model</a> |

## URDF robot models {#urdf-models}

Open a URDF file to inspect links, joints and collision geometry. For visualization or simulation, use the **complete model directory**. Mesh paths such as `../meshes/BASE_LINK.STL` require the `urdf/` and `meshes/` folders to remain side by side.

| Model | Foot type | URDF file | URDF and meshes |
| --- | --- | --- | --- |
| L2 | Point-foot | [`genisom_l2.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_l2/urdf/genisom_l2.urdf) | [View model directory](https://github.com/zsibot/genisom_model/tree/main/genisom_l2) |
| L2-W | Wheeled | [`genisom_l2_w.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_l2_w/urdf/genisom_l2_w.urdf) | [View model directory](https://github.com/zsibot/genisom_model/tree/main/genisom_l2_w) |
| L2-W Ultra | Wheeled | [`genisom_l2_w_ultra.urdf`](https://github.com/zsibot/genisom_model/blob/main/genisom_l2_w_ultra/urdf/genisom_l2_w_ultra.urdf) | [View model directory](https://github.com/zsibot/genisom_model/tree/main/genisom_l2_w_ultra) |

URDF joint names describe the model. For Lowlevel control, use the [joint names negotiated for the current session](./08-callbacks-data-types-and-status-reference.md#lowlevel-feedback). [Model and preview license](../assets/downloads/genisom-model-LICENSE.txt)

## Expansion Compartment and Connector Locations

The expansion compartment is on the side of the robot. Use the supplied 3 mm hex driver to remove the two M4 screws in sequence, then remove the cover. After wiring, refit the cover and tighten both screws in sequence.

![Expansion compartment on the side of the robot](../assets/product/l2-expansion-location.png)

## Interface Functions and Specifications

![Connector layout in the expansion compartment](../assets/product/l2-expansion-ports.png)

| No. | Connector | Interface | Quantity | Description |
| ---: | --- | --- | ---: | --- |
| 1, 4 | USB port | Type-C | 2 | Supplies 5 V, 1 A. Connects USB devices such as external storage, cameras, and sensors. |
| 2 | M14 18PIN | PPS | 1 | For GNSS and base station synchronization, multi-device coordination, synchronized payload triggering, SLAM map time alignment, and time-aligned log analysis. |
| 2 | M14 18PIN | Ethernet | 1 | Supports 1000 Mbps for high-speed data transfer, network access, remote monitoring, and payload communication. |
| 2 | M14 18PIN | Power | 1 | `VBAT` output, up to 100 W in total on this connector. See [power limits](#power-limits). |
| 2 | M14 18PIN | RS485 | 1 | Differential serial bus for industrial PLCs, external sensors, and actuators. The user manual specifies a transmission distance of up to 1,200 m. |
| 2 | M14 18PIN | UART1_TX | 1 | [Pin 5](#m14-18pin) is labeled `UART1_TX`. Confirm availability and logic levels for your hardware revision. |
| 3 | M12 17PIN | SBUS | 1 | Connects a remote control receiver or another device that supports SBUS. |
| 3 | M12 17PIN | UART2 | 1 | [Pin 4](#m12-17pin) carries `UART2_TX` and pin 9 carries `UART2_RX`. Check the peripheral’s logic level and serial settings. |
| 3 | M12 17PIN | Ethernet | 1 | Supports 1000 Mbps for high-speed data transfer, network access, remote monitoring, and payload communication. |
| 3 | M12 17PIN | Power | 1 | 24 V output, with a total power limit of 100 W. |
| 5 | SIM card slot | 4G/5G | 1 | For cellular communication. Supports SIM cards from China Mobile, China Unicom, and China Telecom only. |
| Top | RTK connector | RTK | 2 | The Genisom L2-W Ultra uses these connectors for RTK antennas or positioning modules. |

### Power limits {#power-limits}

The M14 pinout labels the power output `VBAT`. An earlier manual lists 50.4 V. Use the electrical specifications for the delivered hardware to check the output range and regulation. The 50.4 V figure alone cannot establish a constant output voltage.

The 100 W ratings apply to the M14 `VBAT` and M12 24 V outputs individually. Confirm the combined power budget and startup limits before using both outputs. See [SDK peripheral power channels](./07-05-peripherals-and-camera.md#peripheral-power-control).

## Wiring Requirements

- Measure the actual voltage and check the polarity before connecting a payload. Include the device's startup current, continuous power draw, and peak power draw in the power budget.
- Do not connect or disconnect aviation connectors while powered. Do not wire the M12 24 V output and the M14 `VBAT` output in parallel.
- When connecting payload equipment to the two Gigabit Ethernet interfaces, avoid conflicts with the robot's existing network addresses.
- Match the UART logic levels, serial settings, and message format to the external device.
- Before connecting an external SBUS controller, establish control ownership priorities and how to trigger an emergency stop. Prevent multiple controllers from sending motion commands at the same time.
- Use twisted-pair wiring for RS485 where possible. Verify bus termination, signal levels, and device addresses.

## Aviation Connector Pinouts

::: warning Connector Orientation and Power-On Checks
Both drawings show the **board-side mating face (VIEW A)**. When viewing the cable plug from its mating face, align the keyway and check the mirrored pin positions against the cable drawing. Power off the robot before wiring. Check the harness for shorts, reversed polarity and insulation faults before a no-load power-on test.
:::

### M14 18PIN

| Item | Details |
| --- | --- |
| Name | 18PIN aviation connector |
| Board-side connector model | `STA思大 M14A-18PFM-GP17-CS24044` |
| Board-side mating face | ![M14 18PIN aviation connector mating face](../assets/product/l2-m14-connector.png) |

| Pin | Assignment | Pin | Assignment |
| ---: | --- | ---: | --- |
| 1 | Vbat | 10 | RS485_B |
| 2 | Vbat | 11 | RS485_A |
| 3 | GND | 12 | GND |
| 4 | PPS | 13 | GND |
| 5 | UART1_TX | 14 | GND |
| 6 | Ethernet port 1 A+ | 15 | Ethernet port 1 C+ |
| 7 | Ethernet port 1 A- | 16 | Ethernet port 1 C- |
| 8 | Ethernet port 1 B+ | 17 | Ethernet port 1 D+ |
| 9 | Ethernet port 1 B- | 18 | Ethernet port 1 D- |

### M12 17PIN

| Item | Details |
| --- | --- |
| Name | 17PIN aviation connector |
| Board-side connector model | `STA思大 3CS24-M12-P17A-GPFM12-CS24044` |
| Board-side mating face | ![M12 17PIN aviation connector mating face](../assets/product/l2-m12-connector.png) |

| Pin | Assignment | Pin | Assignment |
| ---: | --- | ---: | --- |
| 1 | Ethernet port 2 B+ | 10 | Ethernet port 2 B- |
| 2 | Ethernet port 2 A+ | 11 | Ethernet port 2 D+ |
| 3 | Ethernet port 2 A- | 12 | Ethernet port 2 C+ |
| 4 | UART2_TX | 13 | Ethernet port 2 C- |
| 5 | 24 V | 14 | 24 V |
| 6 | 24 V | 15 | GND |
| 7 | GND | 16 | Ethernet port 2 D- |
| 8 | GND | 17 | `SBUS` |
| 9 | UART2_RX |  |  |

### Aviation Connector Breakout Cables

The kit includes one M14 and one M12 breakout cable. End A mates with the robot. The numbers on end B identify branches ① Ethernet, ② power and ③ signal. Use the pinout tables for board-side pin numbers.

**Check the harness revision.** Match the drawing number and production batch to the delivered harness. The face views show the board side. Use the matching cable-side drawing for pin orientation. The colors below are identification aids.

<CableReference />

## Payload Integration Procedure

1. Choose a mounting position based on the payload's dimensions, weight, and center of gravity.
2. Check the peripheral's voltage, continuous power draw, and startup peak. Then choose the M12 24 V, M14 `VBAT`, or USB power supply.
3. Verify the communication interface, signal levels, pinout, and bandwidth.
4. Power off the robot and remove the battery before making and connecting the harness.
5. Check for proper insulation and shorts, then test power-up with no load before attaching the payload for motion testing.
6. Secure cables away from the joints' range of motion and the sensors' fields of view.
7. At low speed, test standing, turning, climbing and descending slopes, and emergency stop.

## Hardware Safety Requirements

- Keep the payload at or below 300 mm in height. The recommended maximum payload weight is 16 kg.
- Fit the expansion interface cover, aviation connector caps, and cable seals securely.
- Do not remove or install the battery, payload, or wiring harness while the robot is moving.
- Determine how to connect power ground and signal ground during system design to prevent circulating currents and communication interference.
- For high-power payloads, evaluate heat dissipation, fusing, and power isolation during a fault separately.
- After each wiring change, complete static tests before enabling motion commands.
