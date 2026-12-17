# System Architecture

<script setup>
import SdkTransport from '../../l1/.vitepress/theme/SdkTransport.vue'
import dimensionsImage from '../assets/images/dimensions/zsl-1-dimensions.png'
</script>

[Back to Home](../index.md) | [Hardware interface](./04-hardware-interfaces.md) | [SDK service interfaces](./06-sdk-service-interfaces.md) | [SDK Development Guide](./08-sdk-development-guide.md) | [Onboard Camera Stream](./07-onboard-camera-stream.md)

## System Architecture

The Genisom L1 system includes hardware, hardware control and data preprocessing, application and system interfaces, the robot interface, and cloud management.

![ L1 Full system architecture](../assets/images/system-architecture-v15.jpg)

The diagram shows the robot’s functional layers. Dashed boxes indicate optional or reserved interfaces. Availability depends on the robot model, firmware version, and delivered configuration. See the SDK reference for the interfaces available to applications.

## Structure and Installation

<a id="dimensions"></a>

### Genisom L1 Size and Installation Reference

<p><a :href="dimensionsImage" target="_blank" rel="noopener" aria-label="Open the original L1 dimensions in a new tab"><img class="dimension-diagram" :src="dimensionsImage" alt="L1 body dimensions and mounting holes (mm)" /></a></p>

<a id="payload-model-downloads"></a>

### Load Design Reference and Model Download

#### Genisom L1

| Information | Use | Download |
| --- | --- | --- |
| L1 payload capacity reference | View load reference values, coordinates and test conditions for different load core positions | [Download PDF](../assets/downloads/zsl-1-payload-design-reference.pdf) |
| L1 exterior model | Check the external dimensions, payload layout, and mounting space | <a href="../assets/downloads/zsl-1-exterior-model.stp" download> Download STP Model </a> |
| L1 URDF Model | Inspect robot links, joints, and collision geometry. | [View URDF on GitHub](https://github.com/zsibot/genisom_model/tree/main/genisom_l1) |

#### Genisom L1-W

| Information | Use | Download |
| --- | --- | --- |
| L1-W exterior model | Check the external dimensions, payload layout, and mounting space | <a href="../assets/downloads/l1-w-exterior-model.zip" download> Download STP Model </a> |
| L1-W URDF Model | Inspect robot links, joints, and collision geometry. | [View URDF on GitHub](https://github.com/zsibot/genisom_model/tree/main/genisom_l1_w) |

#### Genisom L1 EDU

| Information | Use | Download |
| --- | --- | --- |
| L1 EDU exterior model | Check the external dimensions, payload layout, and mounting space | <a href="../assets/downloads/l1-edu-exterior-model.step" download> Download STEP Model </a> |
| L1 EDU URDF Model | Inspect robot links, joints, and collision geometry. | [View URDF on GitHub](https://github.com/zsibot/genisom_model/tree/main/genisom_l1_edu) |

#### Genisom L1-W EDU

| Information | Use | Download |
| --- | --- | --- |
| L1-W EDU URDF Model | Inspect robot links, joints, and collision geometry. | [View URDF on GitHub](https://github.com/zsibot/genisom_model/tree/main/genisom_l1_w_edu) |

## SDK and Control

### SDK Capacity

The Genisom L1 SDK exposes a unified HighLevel C++ interface through `zsibot::ZsibotExecutor` ([executor setup](./06-01-control-commands.md#create-sdk-executor)).

The SDK supports these operations.

- Send discrete commands and continuous motion input
- Request different types of control ownership
- Read battery, device, mode, IMU, odometry, joint, and fault data
- HighLevel communication with robots via JSON over UDP
- Use dedicated threads for sending, receiving, and maintaining the heartbeat
- Run on `x86_64` and `aarch64` Linux

### Type of Control

| Control ownership | Meaning | Apply scene |
| --- | --- | --- |
| Remote | Control of remote controls | Remote operation |
| SDK | Secondary development of navigation control | Responds to lower speed commands, such as 0.05 m/s during return-to-dock maneuvers |
| General SDK | Universal secondary development navigation control | Respond to larger speed commands (e.g. 3 m/s, climbing stairs etc.) |

`Role` identifies how the program connects to the SDK. Control ownership indicates which control source the robot currently accepts. After constructing the executor with `ROLE_SDK`, send the appropriate control request and confirm the switch with `GetFunctionMode()` ([speed and mode queries](./06-02-real-time-sensor-data.md#retrieving-speed-and-mode)).

![L1 SDK Scheduling of requests for control](../diagrams/sdk-control-sequence.svg)

## Communications and Connectivity

<SdkTransport />

HighLevel uses UDP between a development computer and the robot. LowLevel exchanges motor commands and state through shared memory on the robot. See [the same joint in both interfaces](./sdk-overview.md#same-joint).

### HighLevel Communications Structure

![L1 HighLevel communications structure](../diagrams/highlevel-communication.svg)

Constructing `ZsibotExecutor` ([executor setup](./06-01-control-commands.md#create-sdk-executor)) starts the communication threads. Public getters return the latest cached state. The destructor stops communication and waits for the threads to exit.

### JSON Over UDP

HighLevel uses JSON over UDP by default.

| Direction | Default Target |
| --- | --- |
| SDK to robot | `192.168.234.1:8081/UDP` |
| Robot state reports to SDK | Development computer `8080/UDP` |

The onboard camera uses a separate RTSP channel. The default stream URL is `rtsp://user:Abcd%232027%21@192.168.234.1:8554/test`, which includes the username and URL-encoded password. See [Onboard Camera Stream](./07-onboard-camera-stream.md) for playback and frame capture.

JSON structures commands, communication roles, remote control inputs, and state fields. UDP provides low-latency transport, and packets can be lost. Use state feedback, timeouts, and connection checks to handle packet loss and disconnections.

![L1 UDP Communication direction and port](../diagrams/udp-communication.svg)

### Heartbeat and Connection Status

The SDK sends periodic heartbeats to maintain its communication role and check whether the connection is still valid.

`IsConnected()` ([connection check](./06-03-heartbeat.md#check-the-connection-state)) returns `true` when both conditions are met.

1. The SDK has received at least one packet from the robot.
2. The SDK’s heartbeat timer is within the connection timeout.

A successful `ping` confirms IP reachability only. Check `IsConnected()` for the SDK connection.

## Project Directory and Static Library

[Trace the SDK build and source files](./sdk-overview.md#files) · [Trace a LowLevel joint field](./lowlevel-files.md#trace)

The [Genisom L1 SDK repository](https://github.com/zsibot/genisom_L1_sdk/tree/main) provides public headers, API documentation, prebuilt static libraries and two HighLevel examples. The tree below shows the files used in this guide.

```text
genisom_L1_sdk/
├── CMakeLists.txt
├── docs/
│   ├── en/api_lowlevel.md
│   └── zh/api_lowlevel.md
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

`libzsibot.a` is the pre-compiled static library. The API versions are the same, but contain x86-64 and ARM64 machine commands, respectively, and cannot be used in combination.
