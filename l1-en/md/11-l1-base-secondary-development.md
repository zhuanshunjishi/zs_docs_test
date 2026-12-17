# Genisom L1 Base Model Development Guide

![Genisom L1 point-foot quadruped](../assets/images/products/l1.png)

## Overview

This guide covers the standard point-foot Genisom L1. Use it to develop a host application, collect robot state data, or access the onboard camera. Start on an external Linux development computer. Check the network, incoming SDK reports, control handover, and video stream in that order.

### Where to start

| Task | Procedure | How to verify |
| --- | --- | --- |
| [Identify the hardware](#base-start-configuration) | Check the robot’s nameplate, expansion hardware, and remote controller. | Confirm that you have the standard point-foot L1 and identify the network for the development computer. |
| [Connect for the first time](#base-start-connection) | Check the network route and receive port. Build and run the read-only program. | Verify that the SDK receives reports and that the model, versions, and state match the robot. |
| [Verify control](#base-start-control) | Request control, stand the robot up, stop it, have it lie down, and return control. | Check the reported function mode. Confirm that the robot is stationary and the on-site operator has regained control with the remote controller. |
| [Verify onboard video](#base-start-video) | Enable streaming, check playback, then capture frames in code. | Check that the picture updates and that the program reads consecutive frames and reports their dimensions. |

Record the development computer’s network interface and IP address, the firmware versions, the SDK commit, and the time of the first anomaly in one test log. Keep the robot stationary for the first status check. Before testing motion, make sure an on-site operator can use the connected remote controller.

### Resources and downloads

| Resource | What to use it for |
| --- | --- |
| [L1 SDK repository](https://github.com/zsibot/genisom_L1_sdk) | Download the examples, headers, and Linux static libraries. This guide uses commit `f7ccbf3`. |
| [L1 documentation](../index.md) · [SDK service interfaces](./06-sdk-service-interfaces.md) · [Official examples](./09-official-examples.md) | Look up control commands, heartbeats, real-time status, faults, and keyboard shortcuts. |
| [Dimensions and mounting](./03-system-architecture.md#dimensions) · [Payload and URDF files](./03-system-architecture.md#payload-model-downloads) | Check dimensions, mounting holes, and payload limits for the point-foot robot. Choose Genisom L1 in the model downloads. |
| [Onboard camera stream](./07-onboard-camera-stream.md) | Find the default RTSP account, the video stream setting, and other playback options. |

<!-- pdf-page -->

<a id="base-start-configuration"></a>

## Base model configuration

| Specification | Standard point-foot Genisom L1 |
| --- | --- |
| Body and degrees of freedom | Point-foot quadruped with 12 degrees of freedom and 12 integrated joint modules |
| Standing dimensions (length × width × height) | Approximately 630 × 360 × 415 mm |
| Prone dimensions (length × width × height) | Approximately 670 × 425 × 145 mm |
| Robot weight | 15 kg |
| Battery | 43.2 V, nominal capacity 5 Ah, rated capacity 4.6 Ah |
| Ingress protection and operating temperature | IP54, 0–40 °C |
| Onboard computing and SDK | Eight-core CPU, L1 HighLevel SDK support, `MODEL_XG` [model identifier](./06-02-real-time-sensor-data.md#model) |
| Video and expansion | Verify onboard video over RTSP. Check the installed firmware and the remote controller app for the video stream setting. |

Connect to the standard point-foot L1 from an external development computer. The Orin NX, Mid-360, RealSense depth camera, and GNSS/RTK hardware are part of the EDU expansion kit. The RoamerX navigation software varies by EDU edition. See [L1 series specifications](./01-product-specifications.md).

<!-- pdf-page -->

## 1. Identify the hardware and choose a development setup

### 1.1 Identify the robot, development computer, and remote controller

Check the nameplate and the robot’s appearance, then inspect the installed expansion hardware. The standard point-foot L1 and the point-foot L1 EDU both report `MODEL_XG` in the SDK. See [Model](./06-02-real-time-sensor-data.md#model).

```text
Linux development computer ── HighLevel SDK / UDP ────┐
Linux development computer ←─ Onboard camera / RTSP ──┤ L1 robot
On-site remote controller ─── Operation and takeover ─┘
```

| Device | What to check | Next step |
| --- | --- | --- |
| L1 robot | Model, startup status, and available hotspot or wired IP address | Check networking and services in Section 2. |
| Linux development computer | Network interface, CPU architecture, and C++ toolchain | Build and run the SDK examples in Section 3. |
| On-site remote controller | Connection to the robot, status display, and ability to trigger an emergency stop or switch to damping mode | Verify takeover in Section 3. Enable video in Section 4 if needed. |

### 1.2 Check the expansion interfaces

Power off the robot before connecting or disconnecting expansion cables or power leads. Check the interface specifications for your unit to verify the voltage, polarity, pinout, and peripheral power requirements.

![Expansion ports on the Genisom L1](../assets/images/expansion-ports.png)

| Interface | Ratings and use |
| --- | --- |
| RJ45 and USB | One Gigabit Ethernet port and two USB-A ports |
| 12 V output | Maximum total output power of 36 W |
| BAT output | Nominal voltage of 43.2 V and maximum total output power of 100 W |
| SBUS and UART | One port each. Check the connector specifications for pin assignments, signal levels, and communication settings. |

[Hardware interfaces](./04-hardware-interfaces.md)

<!-- pdf-page -->

<a id="base-start-connection"></a>

## 2. Connect to the robot and check the environment

### 2.1 Connect the development computer to the robot’s network

Power on the robot in a flat, open area. Wait for startup to finish and keep the robot stationary. Connect the development computer to the robot’s Wi-Fi hotspot or to its configured wired network. The robot’s default hotspot IP address is `192.168.234.1`. For a wired connection or a custom address, substitute the robot’s actual IP address below.

Run these commands on the **Linux development computer that runs the SDK**.

```bash
robot_ip=192.168.234.1
ip -br -4 address
ip route get "$robot_ip"
ping -c 3 "$robot_ip"
```

The route should use the interface connected to the robot. The `src` field shows the computer’s IP address on that network. If the route uses a campus network, VPN, or another interface, correct it first. A ping reply confirms IP reachability. Verify SDK communication using the reports in Section 3. If ping fails, check the robot’s address and the hotspot or cable, then check for replies from the robot’s services.

### 2.2 Verify UDP traffic in both directions

| Direction | Default address or port | Expected result |
| --- | --- | --- |
| Development computer → L1 robot | `192.168.234.1:8081/UDP` | After the SDK starts, you can see packets going to the robot. |
| L1 robot → development computer | Local UDP port `8080` on the client | The client receives state reports. Verify the model, versions, and modes. |

Check the receive port on the development computer before starting the program. Run only one SDK example or application that uses this port at a time.

```bash
ss -lunp 'sport = :8080'
```

If the port is in use, close the previous process before starting the read-only program. If reports still fail to arrive in Section 3, open a second terminal on the development computer and enter the interface name from `ip route get`. Start the capture, then run the read-only program again. On Ubuntu, install the capture tool with `sudo apt install tcpdump`.

```bash
robot_ip=192.168.234.1
read -r -p 'Local network interface connected to the robot: ' robot_if
sudo tcpdump -ni "$robot_if" \
  "host $robot_ip and (udp port 8080 or udp port 8081)"
```

If packets go out but no replies arrive, check the robot’s services, the return route, and the firewall rules. If replies arrive but you cannot read the state, check the receive port and the SDK and firmware versions. Press `Ctrl+C` in the capture terminal to stop the capture. See [SDK service interfaces](./06-sdk-service-interfaces.md).

<!-- pdf-page -->

### 2.3 Log in to the motion control board over SSH

For maintenance, connect the development computer to the robot’s network. If the robot uses the factory settings, run the following command and enter the default password `firefly` when prompted. The terminal normally hides the password as you type.

```bash
ssh firefly@192.168.234.1
```

If the maintenance address or account has changed, use the settings for your robot. After logging in, run `hostname` to verify the host. Run `exit` when finished. If the connection is refused, check the network, account, and SSH service on the robot. You can continue the SDK quick start on the external development computer. See [Network setup and SSH access](./05-device-controller-and-app-guide.md).

### 2.4 Record the device and development environment

Run these commands on the development computer. Section 3.1 lists the build tools. Add the motion control software version to the log once you have read it in Section 3.

```bash
uname -m
cat /etc/os-release
cmake --version
c++ --version
```

| Category | Details to record |
| --- | --- |
| Robot | Model, motion control and task software versions, and test date |
| Development environment | Linux version, CPU architecture, compiler, and CMake version |
| Network | Hotspot or wired connection, interface name, source IP address, robot IP address, and UDP ports |
| SDK | Commit ID, source of headers and static libraries, and path to the examples |

<!-- pdf-page -->

## 3. Build the L1 SDK examples, read state, and verify control

### 3.1 Set up the SDK and build the official examples

On an x86_64 or aarch64 Linux development computer, install Git, a compiler with C++20 support, CMake 3.22 or later, and GNU `timeout`. On Ubuntu, use `sudo apt install git build-essential cmake file` for the build tools. The examples link against `lib/<architecture>/libzsibot.a` from the SDK. Use the same commit for the headers, static library, and examples. Start in a new development directory.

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

If you already have the SDK at this commit, open the SDK root and start with `git rev-parse`. Check that the executables appear in `build/example/` and that `file` reports the ELF architecture of the computer that will run them. If linking fails, check the target architecture, C++20 support, and which of the two SDK libraries CMake selected. See the [SDK development guide](./08-sdk-development-guide.md).

### 3.2 Choose an official example

| Program | Purpose | First run |
| --- | --- | --- |
| `build/example/remote_control` | Keyboard control and status display | Optionally run this after the read-only check in Section 3.5. Keep the robot still. With the terminal focused, press only lowercase `i` to check the status several times, then press `Ctrl+C`. |
| `build/example/sdk_control` | Request control, send motion commands, and check the robot’s response | Follow the test conditions in Section 3.7. Verify that the robot has stopped and the operator has regained control before exiting. |

Both examples use the default network address and ports. For custom settings, update the `ZsibotExecutor` [constructor arguments](./06-01-control-commands.md#create-sdk-executor) in the example source using the supplied SDK headers, then rebuild. The standalone read-only program accepts the robot’s IP address as a command-line argument. See [Official examples](./09-official-examples.md).

<!-- pdf-page -->

### 3.3 Write a read-only C++ program

Create a `status-reader/` directory alongside the SDK directory and save the code below as `status.cpp`. The program starts the SDK heartbeat and reads the cached reports. Keep the robot stationary on the first run.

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

### 3.4 Configure the read-only program with CMake

Save the following as `status-reader/CMakeLists.txt`. Set `L1_SDK_DIR` to the SDK root that contains `include/` and `lib/`.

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

### 3.5 Build and run the read-only program

Run the commands below in `status-reader/`. If you already have the SDK, supply its absolute path in `L1_SDK_DIR`. Set `robot_ip` to the robot’s IP address.

```bash
cd "$HOME/l1-base-dev/status-reader"
cmake -S . -B build -DL1_SDK_DIR="$HOME/l1-base-dev/genisom_L1_sdk"
cmake --build build --target l1_status -j2
robot_ip=192.168.234.1
timeout -k 1s 10s ./build/l1_status "$robot_ip"
printf 'Exit code: %s\n' "$?"
```

The `ZsibotExecutor` [constructor](./06-01-control-commands.md#create-sdk-executor) may wait for the first robot model report. The outer `timeout` limits the entire process. The program’s internal timer starts after construction completes. The next section explains how to interpret the output.

<!-- pdf-page -->

### 3.6 Check the reported state and exit code

| Output | What to verify |
| --- | --- |
| Model and versions | `model=0` corresponds to `MODEL_XG` ([model values](./06-02-real-time-sensor-data.md#model)). Check the actual motion control and task software versions. If either field is empty, check the robot’s services and state reports. |
| Battery and modes | Compare the battery level, control source, and posture with the controller display and the robot. `GetFunctionMode()` reports the control source. `GetControlMode()` reports the robot’s control state. See [speed and mode queries](./06-02-real-time-sensor-data.md#retrieving-speed-and-mode). |
| IMU and odometry | RPY gives roll, pitch, and yaw in radians, in that order. Position gives X, Y, and Z in the world frame in meters. |
| Faults | The program reads the latest cached report. An empty list means the cache held no faults at the time of the query. Check on-site alerts as well. |
| Exit code | `0` status printed, `1` connection timed out after initialization, `2` invalid argument, `3` SDK exception, `124` outer timeout expired, `137` process forcibly terminated after the timeout. |

Run the program several times. Check that the version fields are populated, the battery level and modes match your observations, and the required reports continue to arrive. `IsConnected()` reports the [SDK connection state](./06-03-heartbeat.md#check-the-connection-state). Each getter reads the latest cached value. If fields remain empty, the state differs from the robot, or the model report never arrives, check UDP traffic as described in Section 2.2.

[Real-time sensor data](./06-02-real-time-sensor-data.md) · [Heartbeat](./06-03-heartbeat.md) · [Fault information](./06-05-fault-information.md)

<!-- pdf-page -->

<a id="base-start-control"></a>

### 3.7 Verify control, stopping, and handover

After the read-only check passes, test standing and handover in a flat, open area. Clear the robot’s range of motion. Have an on-site operator hold the connected remote controller and agree on an emergency stop procedure. Verify that the battery level and robot state permit the test. Close other motion control programs and SDK examples, then run the following command from the SDK root. Keep the terminal focused and use English input.

```bash
./build/example/sdk_control
```

| Step | Keys | What to verify on site |
| --- | --- | --- |
| Read status | `i` | Compare the reported state with the robot and the remote controller display. |
| Request control | `k`, then `i` | Proceed when the reported mode is `FM_SDK` (`3`). See [function mode values](./06-02-real-time-sensor-data.md#functionmode). |
| Clear motion input and stand | `c`, then `2` | The robot stands steadily on all four feet. |
| Move a short distance (optional) | Press `i` to confirm low speed. Briefly press `w` once, then immediately press `c`. | The operator is ready to take over. Confirm that the robot moves a short distance and comes to a stop. |
| Stop and lie down | Press `c`, wait until the robot stops, then press `1`. | Confirm that the robot comes to a complete stop and settles into a stable prone posture. |
| Return control | `r`, then `i` | Verify `FM_REMOTE` (`1`) and confirm on site that the operator can use the remote controller again. |
| Exit the process | `Ctrl+C` | The robot is stationary and the operator has confirmed takeover. |

`ROLE_SDK` sets the [communication role](./03-system-architecture.md#type-of-control). Check `GetFunctionMode()` ([speed and mode queries](./06-02-real-time-sensor-data.md#retrieving-speed-and-mode)) to verify control ownership. A terminal message confirms that the example sent a request. Check the robot and its feedback to verify the outcome.

The low speed setting is `SL_SLOW` (`1`). See [speed levels](./06-02-real-time-sensor-data.md#speedlevel). Pressing `w` sends a normalized forward input of `0.5`. Actual speed depends on the motion controller and speed setting. After releasing the direction key, press `c` to send zero input. See [Control commands](./06-01-control-commands.md) and [Official examples](./09-official-examples.md).

### 3.8 Handle stopping, connection loss, and handover problems

| Observation | Response and conditions for resuming |
| --- | --- |
| The robot keeps moving after zero input | Stop entering direction commands. If communication is available, press `0` to request a software emergency stop. At the same time, the on-site operator follows the agreed stop and takeover procedure. Once the robot is stationary, recheck its status. |
| State reports stop arriving | Stop entering commands in the program. The on-site operator stops the robot and takes over from a safe position. After reconnecting, recheck the state, faults, and control source. |
| The robot still reports SDK mode after the handover request | Keep the robot stationary. Check whether state reports are updating and have the operator follow the remote takeover procedure. Confirm that the remote controller has regained control before exiting the example. |
| The terminal stops echoing input after the program exits | Check the robot and confirm takeover. Run `stty sane` in the original terminal, then `reset` if needed. |

[Robot and remote controller operation](./05-device-controller-and-app-guide.md)

<!-- pdf-page -->

<a id="base-start-video"></a>

## 4. Verify onboard video and record test results

### 4.1 Enable the onboard camera stream

Check that the installed firmware and remote controller app support onboard video. Power on the robot and keep it stationary. In the settings of the connected remote controller app, enable the video stream and save the change. Connect the development computer to the network verified in Section 2.

| Parameter | Default or verification method |
| --- | --- |
| Stream URL | `rtsp://192.168.234.1:8554/test`. Substitute the address, port, or path configured on the robot. |
| Encoding and transport | H.264. The OpenCV example in Section 4.3 uses RTSP over TCP. |
| Authentication | Use the robot’s current RTSP username and password. See the onboard camera reference for defaults and encoding rules. |

### 4.2 Verify continuous playback in VLC

On the development computer, open **VLC → Media → Open Network Stream** and enter `rtsp://192.168.234.1:8554/test`. When prompted, enter the RTSP username and the original password. Move an object in front of the camera and check that the picture keeps updating.

| Symptom | First checks |
| --- | --- |
| Connection timed out or refused | Verify the robot’s address, TCP port `8554`, the video stream setting, and network policies. |
| `401 Unauthorized` | Check the RTSP account and password. Encode credentials in URLs and use the original values in separate sign-in fields. |
| Connected, but the picture is black or frozen | Check the stream path `/test` and the client’s decoder. Enable the stream again, save the setting, and reopen the player. |

Verify the SDK state reports and the RTSP video stream separately. See [Onboard camera stream](./07-onboard-camera-stream.md).

<!-- pdf-page -->

### 4.3 Read video frames with OpenCV

After verifying VLC playback, install an OpenCV build with FFmpeg support in a Python virtual environment on the development computer. On Ubuntu, install virtual environment support with `sudo apt install python3-venv`. Save the Python code below as `read_camera.py` and run it from the terminal. Enter the RTSP username and password when prompted. For a custom port or stream path, edit `PORT` and `PATH` near the top of the script.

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
            print("Cannot open the stream. Check the network, stream setting, authentication, and FFmpeg backend.")
            return 2

        for index in range(1, FRAME_COUNT + 1):
            ok, frame = capture.read()
            if not ok:
                print(f"Read interrupted after {index - 1} frames.")
                return 3
            height, width = frame.shape[:2]
            print(f"Frame {index}: {width} × {height}")
        return 0
    except cv2.error:
        print("OpenCV could not capture frames. Check the FFmpeg backend and timeout parameter support.")
        return 3
    finally:
        capture.release()


def main():
    try:
        host = IPv4Address(input("Robot IPv4 [192.168.234.1]: ").strip()
                           or "192.168.234.1")
    except ValueError:
        print("Enter the robot’s current IPv4 address.")
        return 1

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", GetPassWarning)
            user = quote(getpass("RTSP username: "), safe="")
            password = quote(getpass("RTSP password: "), safe="")
    except GetPassWarning:
        print("Run this script in an interactive terminal that supports hidden input.")
        return 1

    return read_frames(f"rtsp://{user}:{password}@{host}:{PORT}{PATH}")


if __name__ == "__main__":
    raise SystemExit(main())
```

The program should read multiple frames and print each frame’s actual width and height. If VLC works but the script fails, check OpenCV’s FFmpeg backend, TCP settings, the device address, and authentication. Use the player to verify that the camera image keeps changing.

<!-- pdf-page -->

### 4.4 Record SDK state, faults, and video results

Choose fields that match the purpose of the test. Use the development computer’s clock for sample timestamps. Check the SDK connection and confirm that the required fields update before continuous sampling and after every reconnection.

| Data | What to record |
| --- | --- |
| IMU and orientation | `GetQuaternion()` returns `[w, x, y, z]`. `GetRPY()` returns roll, pitch, and yaw in radians. See [IMU and attitude queries](./06-02-real-time-sensor-data.md#accessing-imu-and-attitude-data). |
| Odometry | `GetPosition()` and `GetWorldVelocity()` use the world frame. `GetBodyVelocity()` uses the robot body frame. Record position in meters and velocity in m/s. See [odometry queries](./06-02-real-time-sensor-data.md#retrieving-mileage-data). |
| Point-foot joints | Record hip abduction/adduction, hip, and knee readings. Each HighLevel array lists the front left, front right, rear left, and rear right legs in order. Use rad for angle, rad/s for angular velocity, and N·m for torque. |
| Cached faults | Record the severity, module, error code, description of the observed problem, and time. Keep device alerts alongside the cached results. |

Use this table for the first test or when submitting a fault report.

| Check | Evidence to record | Observed result |
| --- | --- | --- |
| Robot and environment | Date, actual IP addresses, motion control and task software versions, SDK commit | To be filled in |
| SDK status | Valid replies, model, battery level, modes, time of the first anomaly | To be filled in |
| Control and takeover | Control request feedback, confirmation that the robot stopped, takeover result | To be filled in |
| RTSP and frame capture | Video stream setting, redacted URL, consecutive frames, resolution | To be filled in |

The two official examples and the read-only program were compiled and linked on Linux x86_64. Offline checks covered the read-only program’s timeout and H.264 decoding in the OpenCV example. Verify UDP reports, stopping, remote takeover, and onboard video on the target robot. See [Real-time sensor data](./06-02-real-time-sensor-data.md) and [Fault information](./06-05-fault-information.md).
