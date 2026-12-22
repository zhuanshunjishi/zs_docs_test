# Official Examples

[Back to Home](../index.md) | [SDK Guidance for development and operation](./08-sdk-development-guide.md) | [Control command interface](./06-01-control-commands.md)

## Example Source and Selection

This chapter covers the two HighLevel examples in the official [Genisom L1 SDK repository](https://github.com/zsibot/genisom_L1_sdk/tree/main).

| Example | Source file | Communication role | Purpose |
| --- | --- | --- | --- |
| Remote | [remote_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/remote_control.cpp) | `ROLE_REMOTE` by default ([communication roles and control](./03-system-architecture.md#type-of-control)) | Practice keyboard control, change posture, and read robot status |
| SDK | [sdk_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp) | `ROLE_SDK` | Request SDK control, test movement, and return control to the remote controller |

Both examples wait for keyboard input, including the SDK example. Start with the Remote example, then try the SDK example.

## Run Preparation

Use a Linux computer with an x86_64 or ARM64 (aarch64) processor, a compiler that supports C++20, and CMake 3.10 or later. See the [SDK build requirements](./08-sdk-development-guide.md#build-requirements).

After the robot starts up, connect the development computer to its network. Place the robot on a flat, open test surface. Make sure the on-site operator can stop the robot and take control. Run only one control example at a time to avoid conflicts over control ownership or the local UDP receive port.

### Download and Compile

Run these commands on a Linux distribution that uses `apt`.

```bash
sudo apt update
sudo apt install -y git build-essential cmake

git clone https://github.com/zsibot/genisom_L1_sdk.git
cd genisom_L1_sdk
uname -m

cmake -S . -B build
cmake --build build --target remote_control sdk_control -j2

ls -l build/example/remote_control build/example/sdk_control
```

If you already have the SDK, open its root directory and start at `uname -m`. The directory should contain `CMakeLists.txt`, `example/`, `include/`, and `lib/`. All example paths below are relative to the SDK root. You can run the examples directly from the build directory without a system-wide installation.

CMake selects `libzsibot.a` for the target architecture. If configuration fails, check that the library exists in `lib/x86_64/` or `lib/aarch64/` as appropriate. Changing the architecture setting alone cannot convert a library built for another CPU.

The [top-level CMake file](https://github.com/zsibot/genisom_L1_sdk/blob/main/CMakeLists.txt) and the [example CMake file](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/CMakeLists.txt) define the build paths.

### Confirm Network

Both examples connect to the robot at `192.168.234.1` by default. They send to the robot’s `8081/UDP` port and listen for status on local port `8080/UDP`.

```bash
ip addr
ping -c 4 192.168.234.1
```

Confirm network reachability before running an example. A successful `ping` confirms IP reachability. Verify that UDP status data keeps updating even if you can log in over SSH. If the robot IP or port changes, update the source using the supplied SDK constructor and rebuild the example. The current examples do not parse command-line arguments.

## Run the Remote example {#remote-example-usage-process}

### Start and Read Status

Start the Remote example from the SDK root directory.

```bash
./build/example/remote_control
```

Keep the terminal focused and switch to English input. Press lowercase `i` to read the robot’s status without pressing Enter. The example may start without displaying a menu. The terminal hides the characters you type.

Check battery level, temperature, function mode, control mode, and fault reports. Press `i` repeatedly and compare the readings with the robot. If values are all zero, stale, or abnormal, diagnose the connection before trying to move. A message such as “Moving forward” confirms that the send branch ran. Verify whether the robot executed the motion separately.

### Stand, Move and Stop

For the first test, follow the steps below in order. Check the robot’s response at each step before continuing.

1. If not currently in remote mode, press `r` for remote control and then press `i` to check the functional mode. See [Control command interface](./06-01-control-commands.md) for the meaning of the mode.
2. Press `2` to request standing and check that the robot stands steadily.
3. Briefly press `w` to test forward motion, then press `c` immediately to send zero motion. Verify that the robot stops.
4. Test any other directions one at a time. Press `c` after each test to stop.
5. Once the robot has stopped moving, press `1` to request the prone posture. When the robot is stable in that posture, press `Ctrl+C` in the example’s terminal to exit.

**Press `c` to send zero on all axes immediately and verify that the robot has stopped.** The [200 ms timeout](./06-01-control-commands.md#set-continuous-movement-input) applies only to the keyboard example supplied with the V0.1 reference version. If something goes wrong, press `0` to request a software emergency stop and use a separate means of taking control if needed.

## Run the SDK example {#sdk-example-uses-process}

Stop the robot and exit the Remote example. From the SDK root directory, run the following command.

```bash
./build/example/sdk_control
```

The SDK example creates an executor with the `ROLE_SDK` communication role ([communication roles and control](./03-system-architecture.md#type-of-control)). After startup, press `k` to request SDK control, then press `i` to verify the reported function mode.

| Step | Action | What to Verify |
| --- | --- | --- |
| 1 | Press `i` | Verify that the status data is valid and that the battery level, temperature, and fault status allow you to continue testing. |
| 2 | Press `k` | Send the request for SDK control ownership. |
| 3 | Press `i` again | Verify that the reported function mode is the SDK mode. |
| 4 | Press `2` | Verify that the robot stands steadily. |
| 5 | Briefly press a movement key once, then immediately press `c` | Verify that the robot moves in the intended direction and then stops. |
| 6 | Press `1` | Verify that the robot lies down and stays still. |
| 7 | Press `r`, then press `i` | Request that control return to the remote controller and verify the reported function mode. |
| 8 | Press `Ctrl+C` in the example’s terminal | Exit once the robot is stable in the prone posture and remote control has been restored. |

Confirm control ownership before sending motion commands. After you press `k`, the terminal message indicates that the command was sent. Check the function-mode enum and its values in the supplied SDK headers and the [control command interface](./06-01-control-commands.md).

If remote control is still unavailable after pressing `r`, stop the robot, check the connection, and use the local remote controller to take over.

## Common Keys

Both examples use the same main control keys. Whether a motion command takes effect depends on control ownership, the robot state, and model support.

| Button | Role |
| --- | --- |
| `i` | Print Device Status |
| `2` | Request the standing posture |
| `1` | Request the prone posture |
| `w` | Forward! |
| `s` | Back |
| `a` | Shift left |
| `d` | Shift right |
| `q` | Turn left. |
| `e` | Turn right. |
| `c` | Send zero motion input |
| `0` | Request a software emergency stop |
| `k` | Request SDK control ownership |
| `r` | Request remote control ownership |
| `Ctrl+C` | Exit the running example process |

Press `q` to turn left and `0` to request a software emergency stop. Both keys leave the program running.

### Other Function Keys

| Button | Role |
| --- | --- |
| `g` | Request General SDK mode |
| `b` | Balance Standing Mode |
| `p` | Lock Mode |
| `7` | Access to laboratory mode |
| `8` | Exit Laboratory Mode |
| `3` | Jump. |
| `4` | Jump forward |
| `5` | Say hello. |
| `6` | Backflip |
| `9` | Stand on two legs. Press again to cancel. |
| `u` | Crouch to unload |

> **Choosing an SDK mode:** SDK mode (`k`) and General SDK mode (`g`) use different gaits. SDK mode accepts lower speeds for mapping and returning to charge. General SDK mode supports higher speeds for running and climbing stairs. Choose the mode for the task and verify the mode feedback before testing motion.

For the first test, verify only basic postures, single-direction movement, and stopping. The source requires laboratory mode for a jump, forward jump, greeting, backflip, two-legged stand, or unloading crouch. Wheeled models do not support the first five actions. Confirm that the model and firmware support the unloading crouch. Test these actions separately after confirming the model and preparing the test site.

In both examples, pressing `o` only prints a Wi-Fi configuration message. The `SetWifi()` call is commented out in [remote_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/remote_control.cpp#L331-L337) and [sdk_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp#L310-L316).

## How to Read and Modify Examples

Read the source in this order: executor construction, keyboard loop, `SetRemote()` ([continuous motion input](./06-01-control-commands.md#set-continuous-movement-input)), `SetCmd()` ([discrete commands](./06-01-control-commands.md#send-a-discrete-command)), and the status-reading branches.

| Code location | What to look for |
| --- | --- |
| Executor constructor | The Remote example uses the default role. The SDK example explicitly selects `ROLE_SDK` ([communication roles and control](./03-system-architecture.md#type-of-control)). |
| `switch (ch)` | Operations corresponding to each input character |
| `SetRemote()` | Sends motion input. Pressing `c` sets all four joystick values to zero. |
| `SetCmd()` | Requests changes to posture, function mode, or control ownership. |
| `case 'i'` | Reads the battery level, modes, speed, faults, and joint states. |

After editing the source, rebuild the examples from the SDK root directory and run the updated executable. See the [control command interface](./06-01-control-commands.md#set-continuous-movement-input) for the order and range of the motion inputs. The input value `0.5` in the source does not correspond to a fixed physical speed in every direction.

Use the printed state for debugging. The examples repeat or mislabel some joint names and print only the first four entries in the motor temperature array. To identify a specific joint, check the getter and array index against the [real-time sensor data interface](./06-02-real-time-sensor-data.md#access-to-electrical-and-joint-data).

For an automated task, replace the keyboard input branches with task logic. Check the connection, confirm control ownership from feedback, reset motion inputs to zero on timeout, and handle unexpected exits. The examples lack a complete automated task and safe shutdown workflow. Implement explicit motion stop and control release before exiting instead of relying on `Ctrl+C`.

### Trace the front right abduction angle {#read-abad}

In [sdk_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp#L246) and [remote_control.cpp](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/remote_control.cpp#L267), `GetLegAbadJoint()` returns all four abduction angles. This example names the leg explicitly.

```cpp
const auto abad_joint = zsibot_exec.GetLegAbadJoint();
const auto front_right_abad = abad_joint[1];
```

If the example prints `hip_joint` next to `abad_joint[1]`, the variable still holds the front right abduction angle. Read `GetLegHipJoint()[1]` for hip pitch. See [leg indices](./joint-map.md#legs) and [build dependencies](./08-sdk-development-guide.md#dependencies).

## Exit and Common Problems

To end a test normally, press `c` to send zero motion input. Once the on-site operator confirms that the robot has stopped, press `1` to request the prone posture. When using the SDK example, verify that the robot is stable in the prone posture and that remote control has been restored before pressing `Ctrl+C` in the example’s terminal.

Both examples change how the terminal handles input. If typed characters are invisible after the example exits, type the following command in the same terminal and press Enter.

```bash
stty sane
```

If the terminal still does not display your input, run `reset`.

| Symptom | What to check |
| --- | --- |
| Executable not found | Run the build from the SDK root directory. Check that you are in that directory and that `build/example/` contains the executable. |
| Compilation or linking fails | Check C++20 support, the target architecture, and the corresponding static library. See [Chapter 8](./08-sdk-development-guide.md#build-requirements). |
| The example does not respond to keystrokes | Use an interactive terminal, give it focus, switch to English input, and use lowercase letters. |
| The terminal prints a motion command but the robot stays still | Check UDP connectivity, control ownership, the current mode, reported faults, and model support. |
| The SDK example cannot move the robot | Press `k` to request control, then press `i` to verify the reported function mode. `ROLE_SDK` specifies the [communication role](./03-system-architecture.md#type-of-control). |
| Status values are all zero or stop updating | Pause motion tests. Check the IP address, UDP ports, firewall rules, and robot services. |
| The robot keeps moving after you release a direction key | Press `c` immediately to send zero on all axes. Verify that the robot has stopped, then check how your example handles input timeouts. |
| The example cannot bind the receive port | Close any other SDK example or process using local UDP port `8080`, then try again. |
| The terminal stops echoing input after exit | Run `stty sane`. If necessary, run `reset` in the same terminal. |

[Back to Home](../index.md) | [Previous chapter · SDK Development Guide](./08-sdk-development-guide.md)
