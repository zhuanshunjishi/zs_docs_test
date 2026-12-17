# Genisom M1 SDK Documentation

![Genisom M1 moving through shallow water](./assets/product/m1-desert-terrain-test.jpg){width=1920 height=1080}

## About This Documentation

This guide covers the Genisom M1 series. Read [Operation and Maintenance](./md/02-operation-and-maintenance.md) before first use. For mounting drawings, models, and example code, see [Downloads](./md/downloads.md).

This guide uses [Robot SDK v1.0.1](./md/sdk-version-compatibility.md#sdk-migration). [`SDKClient`](./md/06-01-connection-and-device-info.md#sdkclient) handles connections and version queries. Obtain the [quadruped handler](./md/06-sdk-api-reference.md#sdk-versions) with `client.GetDogHandler()`. Register the data callback on that handler before connecting to receive the first state report.

## Start Here

- **Connect for the first time.** Run `quick_start` on a Linux development computer to verify the handshake and the first robot state report.

  <details>
  <summary>First steps with the M1 SDK</summary>

  1. Check the RK3588 version on the controller. Use the [version matrix](./md/sdk-version-compatibility.md#version-matrix) to select a compatible [Robot SDK](./md/downloads.md#repositories).
  2. [Get the SDK and build the example](./md/04-sdk-quickstart.md#sdk-contents), then [connect to the robot network](./md/04-sdk-quickstart.md#connect-to-the-robot).
  3. Run `quick_start` and [check the handshake, model, first state report, and exit code](./md/04-sdk-quickstart.md#first-run).

  </details>

- **Read data.** View camera feeds over [RTSP](./md/video-stream-reading.md) or read sensor data from [ROS 2 topics](./md/sensor-data-reading.md). C++ applications can receive robot state through [SDK callbacks](./md/06-03-data-reporting.md#callback-settings).
- **Develop a control application.** Check [model support](./md/06-sdk-api-reference.md#capabilities), then verify [control ownership](./md/05-sdk-control-flow-and-task-handling.md#acquiring-and-releasing-control) and [command results](./md/05-sdk-control-flow-and-task-handling.md#three-levels-of-call-results).

## Documentation Contents

| Chapter | Topics | When to read |
| --- | --- | --- |
| [1. Product introduction and specifications](./md/01-product-introduction-and-specifications.md) | Design, specifications, sensors, and software capabilities by model | When choosing a model or learning about the product |
| [2. Operation and maintenance](./md/02-operation-and-maintenance.md) | Preparation, power, remote control, motion modes, safety, battery replacement, charging, and maintenance | Before first use |
| [3. System components, hardware interfaces, and mechanical design](./md/03-system-components-and-hardware-interfaces.md) | System components, networking, the expansion compartment, video interfaces, [aviation connector pinouts](./md/03-system-components-and-hardware-interfaces.md#aviation-connector-pinouts), [mounting drawings, payload references, and the exterior model](./md/03-system-components-and-hardware-interfaces.md#payload-model-downloads), and the [M1 URDF model](https://github.com/zsibot/genisom_model/tree/main/genisom_m1) | Before connecting to the network or installing a payload |
| [Downloads](./md/downloads.md) | SDK archives, examples, headers, URDF, dimensions, and exterior models | When setting up a project or locating design files |
| [Genisom M1 System and SDK Version Compatibility](./md/sdk-version-compatibility.md) | RK3588, app, SDK, S100, and Orin NX compatibility, plus [migration from v0.2.3 to v1.0.1](./md/sdk-version-compatibility.md#sdk-migration) | When checking component versions or choosing an SDK |
| [4. M1 SDK quickstart](./md/04-sdk-quickstart.md) | Development environment, SDK layout, connection, building and running examples, and custom projects | Before running the SDK for the first time |
| [5. Genisom M1 SDK Control Workflow](./md/05-sdk-control-flow-and-task-handling.md) | Call results, synchronous and asynchronous calls, control ownership, and switching between remote and idle states | Before writing a control application |
| [6. M1 SDK API reference](./md/06-sdk-api-reference.md) | `SDKClient` and `DogHandler` responsibilities, model support, parameters, and acknowledgments, plus [charging dock pairing, recharge, and undocking](./md/06-04-dock-and-tasks.md) | While implementing SDK calls |
| Data Access | [Reading Video Streams](./md/video-stream-reading.md), [Reading Sensor Data](./md/sensor-data-reading.md) | To view camera feeds or look up ROS 2 topics and RTK fields |
| [7. Callbacks, data types, and status reference](./md/07-callbacks-data-types-and-status-reference.md) | Callback interfaces, structs, enums, sensor data, and robot states | While processing data and command acknowledgments |
| [8. Examples and troubleshooting](./md/08-examples-and-troubleshooting.md) | Official examples, usage, common issues, and shutdown procedures | During integration, verification, and troubleshooting |
| [9. Lowlevel joint control](./md/09-lowlevel.md) | Session admission, joint names, targets, feedback, and migration from the standalone package | For joint-level applications |

## Development Environment and Communication

| Item | Version or configuration |
| --- | --- |
| Programming language | C++17 |
| Build environment | Ubuntu 22.04, a C++17 compiler, and CMake 3.8+ |
| Dependency | Boost 1.74 |
| Default transport | UDP |
| Default UDP port | `8082` |
| WebSocket port | `8081` |
| Lowlevel channels | Targets go to robot UDP `8083`. Feedback arrives at host UDP `8084` |

## Prerequisites

- Check [SDK compatibility](./md/sdk-version-compatibility.md) against the robot’s system version.
- Test in a clear, safe area with no people near the robot.
- Before commanding motion, establish the connection, complete the handshake, and confirm control ownership.
- Use state data and callbacks to verify that a command's action completed.
- Copy and validate data in [callbacks](./md/07-callbacks-data-types-and-status-reference.md#callback-threading-rules). Run time-consuming work on a separate application thread.
- Keep the [physical emergency stop](./md/02-operation-and-maintenance.md#physical-emergency-stop) accessible to the operator, even when the application supports [software emergency stop](./md/06-02-robot-control.md#softemergencystop).
