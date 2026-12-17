# Genisom M1 Operation and Maintenance

[Back to the documentation overview](../index.md) | [Product introduction and specifications](./01-product-introduction-and-specifications.md) | [System components, hardware interfaces, and mechanical design](./03-system-components-and-hardware-interfaces.md)

## Before Use

### Standard Package Contents

![Standard M1 package contents](../assets/product/m1-package-contents.png){width=1091 height=545 .m1-drawing}

After unpacking, verify that the package contains the robot, G20 remote controller, two batteries, power cable, dual-battery charger, aviation connector cable kit, flight case, operating manual, packing list, certificate of conformity, and maintenance tools and accessories. If you find visible damage, missing items, or bent connectors, leave the equipment powered off and do not charge it.

### Operating Environment

- Complete operator training and read the operating manual and warnings before use.
- Operating temperature: −20 °C to 55 °C.
- Charge at 0 °C to 50 °C in a dry, ventilated area away from flammable materials.
- Clear people, cables, and obstacles before operating the robot.
- When operating on stairs, slopes, or raised platforms, stay clear of the route and avoid standing directly above or below the robot.
- Keep the robot in sight during operation. Maintain at least 2 m of clearance when it is stationary and at least 3 m when it moves or performs a task.
- Do not power on or operate the robot in explosive, corrosive, or dusty environments.
- Avoid prolonged submersion even with the IP67 rating. Keep the connector covers, battery compartments, and housing intact and dry.

### Pre-Start Checks

1. Inspect the body, bumpers, leg links, and wheel assemblies for cracks, deformation, loose parts, or excessive wear.
2. Inspect the battery housing, terminals, and latches for swelling, leaks, damage, excessive heat, or debris.
3. Remove protective films and obstructions from the LiDAR, cameras, and ultrasonic sensors.
4. Check that each battery housing is flush with the robot and that its pull strap does not swing freely.
5. Make sure the physical emergency stop is released.
6. Lay the robot flat with its belly on the ground and its legs resting naturally on either side.
7. Verify that the remote controller is charged and near the robot.

## Startup and Basic Operation

### Battery Installation and Startup

The M1 has two removable batteries. It can run on one or both batteries and supports hot-swapping.

#### Install the Batteries

1. Make sure the battery connector and compartment are free of dust, moisture, and debris.
2. Align the connector and slide the battery in along the guides.
3. Push the battery all the way in, release the pull strap, and listen for the latch to click.
4. Verify that the battery housing is flush with the body and that the pull strap does not swing freely.

#### Power on the Robot

1. Briefly press the battery button to wake the battery and check its charge.
2. Hold the button for about 3 seconds to power on the battery and start the robot.
3. The status light flashes white during startup and stays solid white when startup is complete.
4. The robot enters general motion mode after startup.

Either battery can wake the other. Do not use a battery that is deformed, leaking, overheating, or has damaged terminals. Do not disassemble, strike, crush, puncture, or short-circuit the batteries.

### G20 Remote Controller

![G20 remote controller layout](../assets/product/m1-remote-controller-diagram.png){width=700 height=460 .m1-drawing}

#### Connect and Start

1. Place the controller near the robot and clear people and obstacles from the surrounding area.
2. Power on the robot and wait for it to finish starting up.
3. Hold the controller's power button for about 3 seconds. The controller and robot are paired at the factory and connect automatically after startup.
4. Open the `GenisDog` app, go to the control screen, and check the robot’s connection and health status.

#### Keys and Interfaces

| Number | Keys or Interfaces | Number | Keys or Interfaces |
| ---: | --- | ---: | --- |
| ① | 2.4 GHz / 5.8 GHz antenna | ⑬ | Software emergency stop button |
| ② | Undefined | ⑭ | Controller battery indicator |
| ③ | Back button | ⑮ | Pairing indicator |
| ④ | Left joystick | ⑯ | B2 button |
| ⑤ | H button | ⑰ | SIM card slot |
| ⑥ | L1 button | ⑱ | B1 button |
| ⑦ | L2 button | ⑲ | Scroll wheel |
| ⑧ | Microphone | ⑳ | Fill light button |
| ⑨ | R2 button | ㉑ | Lanyard attachment |
| ⑩ | R1 button | ㉒ | USB Type-C port |
| ⑪ | Power button | ㉓ | USB port |
| ⑫ | Right joystick | ㉔ | Photo/video button |

#### Common Operations

| Action | Function |
| --- | --- |
| Back button | Return to the previous screen |
| Left joystick | Move the robot forward, backward, left, or right. |
| Right joystick | Turn the robot in place, look left or right, or adjust pitch. |
| `H` + move the right joystick up or down | Adjust body height. |
| `H` + move the right joystick left or right | Turn horizontally in place. |
| `L1` + `R1` | Reverse the robot’s front and rear directions. |
| `L2` + `R2` | Switch knee posture. |
| Software emergency stop button | Stop the current movement. |
| Fill light button | Cycle through fill light combinations. |
| Press the photo/video button | Take a picture. |
| Hold the photo/video button for 3 seconds | Start recording |
| Press the photo/video button again while recording | Stop recording |

### Motion Mode

**Stationary mode:** The robot stays in place while you adjust body rotation, pitch, and height.

**Motion mode:** The robot can travel over complex terrain and perform stunts supported by its configuration.

**Cruise mode:** After mapping the area, the robot can follow waypoints and perform tasks on the map.

Motion mode typically provides low, medium, and high speed settings. At higher speeds, combinations such as sideways movement and turning in place may be limited.

Developers can read posture (`motion_status`), operating mode (`machine_status`), and control source (`control_source`) in [`RobotState`](./07-callbacks-data-types-and-status-reference.md#robotstate). To troubleshoot an app handover, check the [ownership acknowledgment](./05-sdk-control-flow-and-task-handling.md#acquiring-and-releasing-control) for this client.

### Status Lights

![Locations of the M1 status lights](../assets/product/m1-status-light-locations.png){width=687 height=350 .m1-drawing}

| Color | Pattern | Robot state |
| --- | --- | --- |
| White | Slow flash | Starting up |
| White | Solid | Manual control or operating |
| White | Pulsing | Standby |
| Green | Slow flash | Localizing or returning automatically |
| Green | Solid | Running an autonomous task |
| Yellow | Fast flash | Warning |
| Yellow | Solid | Low battery |
| Red | Fast flash | Fault |
| Red | Solid | Software emergency stop |
| Blue | Solid | Updating |
| Any color | Pulsing | Charging |

If the status light shows red or yellow, stop movement and check the app for emergency stop, faults, and battery level. After clearing the emergency stop or resolving the fault, confirm that the status light returns to normal.

### Safe Operation

- Medium and high speed settings limit combined actions such as sideways movement and turning in place. Do not bypass these restrictions.
- The robot can reach 6 m/s. Keep it well away from people when operating at high speed.
- When climbing onto a raised platform, operate without a payload, verify that the battery indicator shows at least two bars, and maintain more than 2 m of clearance from nearby people.

## Safety and Protection

### Physical Emergency Stop

Press the red physical emergency stop button on the robot's back if it goes out of control, develops a serious fault, or someone enters the danger area. The red light stays on and the robot slowly lies down and remains still. Once you have identified the cause and verified that the area is safe, turn the button clockwise to release it.

### Software Emergency Stop

**G20 controller.** The software emergency stop button stops the current action. GenisDog displays a notification. After checking site safety and following the operating instructions, use the app to clear the software stop.

**SDK application.** [`dog->SoftEmergencyStop(true)`](./06-02-robot-control.md#softemergencystop) requests a software stop. `OnSoftEmergencyStop()` acknowledges the request. Read `software_emergency_status` for the reported state and `hardware_emergency_status` for the physical button. Keep the [physical emergency stop](#physical-emergency-stop) accessible to the operator.

### Overheating Protection

If a joint, the main controller, or the battery overheats, the robot stops moving, lies down automatically, and remains still. Check the affected component and temperature in the app. Once the temperature returns to normal, check the robot state and fault notifications.

### Low-Battery Protection

A low-battery warning appears when both batteries fall below 20%. When both fall below 10%, the robot automatically lies down and stops responding to motion commands. Replace or recharge the batteries before using it again.

### Fall Protection

After a fall, the robot may try to stand up. Keep at least 2 m clear for recovery. Trigger the physical emergency stop before attempting to drag a fallen robot.

## Battery Replacement, Shutdown, and Charging

### Hot-Swapping a Battery

1. Confirm that the robot is stable and nobody is within reach of the legs.
2. With both batteries supplying power, remove the one you want to replace.
3. Insert a charged battery into the empty compartment and confirm the latch is locked.
4. Check both battery statuses and the charge readings in the app.

When monitoring a battery exchange, check [`battery.present1` and `battery.present2`](./07-callbacks-data-types-and-status-reference.md#battery-data) before interpreting each pack’s charge level and supply status.

### Shutdown

1. Use the controller app to make the robot lie flat.
2. Confirm that the legs are resting on the ground and the robot is stable.
3. Hold the power button on the side of the battery for 3 seconds until its indicator turns off.
4. Before removing the batteries, verify that the robot is fully powered off.

Do not disconnect the only powered battery while the robot is standing.

### Dual-Battery Charging Dock

The supplied charger has two bays for batteries removed from the robot. To recharge the robot automatically, use the optional charging dock and follow the [dock pairing procedure](./06-04-dock-and-tasks.md#dock-pairing).

| Parameter | Value |
| --- | --- |
| Input voltage | AC 220 V |
| Output voltage | DC 63 V |
| Maximum charge current | 10 A |
| Charging bays | 2 |
| Charging environment | 0 °C to 50 °C, dry, ventilated, flat, hard surface |

1. Stop and power off the robot before removing the batteries.
2. Place the batteries and charging equipment on a flat, hard surface in a dry, ventilated area at 0 °C to 50 °C. Keep them off flammable surfaces such as carpets and sofas.
3. Keep flammable materials such as paper, cloth, and alcohol at least 1 m away. Keep the batteries and charging equipment away from open flames and heat sources.
4. Connect the dock to 220 V AC power and turn on its power switch.
5. Align the battery with the connector in the charging bay, insert it, and verify that the charging indicators work normally.
6. Charge one or both batteries for no more than 2 hours. Never exceed 6 hours of charging under any circumstances.
7. When all charger indicators are solid, disconnect the charger from the batteries within 30 minutes and switch off the dock.

Use only the original charger and dock. Do not use third-party chargers or nonstandard power supplies, and avoid leaving batteries plugged in to overcharge.

### Responding to Faults

- If water enters the robot, turn it off immediately, remove the batteries, and dry the equipment.
- If the equipment smokes or catches fire, use a carbon dioxide or dry powder extinguisher. Do not use a foam extinguisher.
- If a leg swings unexpectedly or movement becomes uncontrolled, trigger the software emergency stop first. Use the physical emergency stop if the software stop is ineffective. Once the robot is still, turn it off, remove the batteries, and leave it powered off until the fault is resolved.

## Daily Maintenance

Power off the robot before maintenance. After use, wipe the body, cameras, and LiDAR with a clean, dry, soft cloth. Do not use alcohol, disinfectant, or other corrosive liquids.

| Frequency | Inspection and maintenance |
| --- | --- |
| Before each use, about 5 minutes | Check the body and leg links for deformation and cracks, the joint and foot screws for tightness, and the tires for detachment or severe wear. Inspect the batteries for swelling, leaks, terminal debris, and proper seating. Recharge below 20%. Test joint motion, video transmission, sensors, and the remote control signal within 10 m. |
| Weekly, about 20 minutes | Clean the body, cameras, LiDAR, sensor gaps, and joints. Remove anything tangled around the tires. After water exposure, dry the bearings with cool airflow. Check for sticking joints, unusual noise, loose screws, and cable wear. |
| Monthly, about 30 minutes | Check for firmware updates and follow the prompts. Keep the battery at or above 50% and maintain power throughout the update. Remove dust from gaps in the body and check the fasteners on the tires, legs, and torso. Discharge the batteries to 30%, recharge them to 60%, and inspect their housings and terminals. |

Use original parts when replacing tires, batteries, or other components. If a joint jams, a sensor fails, a battery behaves abnormally, or wiring is damaged, stop using the robot and contact technical support. Leave disassembly to service personnel.
