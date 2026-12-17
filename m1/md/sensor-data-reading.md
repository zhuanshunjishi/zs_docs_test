# 传感器数据读取

<script setup>
import SensorPaths from '../.vitepress/theme/SensorPaths.vue'
</script>

[返回文档总览](../index.md)

下文列出参考配置的 ROS 2 话题，实际可用话题以设备的硬件配置和运行中的服务为准。

传感器相对机身原点的坐标见[传感器安装位置](./03-system-components-and-hardware-interfaces.md#sensor-mounting-positions)。

<SensorPaths />

## 连接机器人并查看话题

1. 通过 Wi-Fi 或网线连接机器人，设置见[连接与流地址](./video-stream-reading.md#连接与流地址)。

   通过机器人 Wi-Fi 热点接入时，先在 Linux 开发电脑上添加以下路由。热点和 Orin NX 位于不同网段，这条路由将热点网关 `192.168.234.1` 设为发往 `192.168.168.0/24` 的下一跳，使开发电脑能访问 Orin NX（`192.168.168.100`）。

   ```bash
   sudo ip route add 192.168.168.0/24 via 192.168.234.1
   ```

2. 登录 Orin NX。登录信息见[算力主机 SSH 登录](./03-system-components-and-hardware-interfaces.md#算力主机-ssh-登录)。

   ```bash
   ssh robot@192.168.168.100
   ```

3. 登录后列出可用的 ROS 2 话题及其消息类型。

   ```bash
   ros2 topic list -t
   ```

### 从开发电脑查看 ROS 2 话题

在开发电脑上安装 ROS 2 Humble 和 `rmw_zenoh_cpp`，再通过网线或 Wi-Fi 接入机器人网络。通过机器人 Wi-Fi 热点接入时，先按[连接机器人并查看话题](#连接机器人并查看话题)中的步骤添加路由。

1. **终端 1：连接机器人的 Zenoh 路由器**

   `robot_router` 填写 Orin NX 上的 Zenoh 路由地址，参考地址为 `tcp/192.168.168.100:7447`。按设备的路由配置调整，启动后保持此终端运行。

   ```bash
   source /opt/ros/humble/setup.bash
   robot_router='tcp/192.168.168.100:7447'
   export ZENOH_CONFIG_OVERRIDE="connect/endpoints=[\"${robot_router}\"]"
   ros2 run rmw_zenoh_cpp rmw_zenohd
   ```

2. **终端 2：列出话题和消息类型**

   `ROS_DOMAIN_ID` 需与机器人 `/opt/runtime/env.bash` 中的设置一致。参考配置使用 `24`。

   ```bash
   source /opt/ros/humble/setup.bash
   export RMW_IMPLEMENTATION=rmw_zenoh_cpp
   export ROS_DOMAIN_ID=24
   ros2 topic list -t
   ```

在终端 2 使用 `ros2 topic echo <话题名>` 读取数据。读取 RTK 等自定义消息前，先在开发电脑上加载对应的消息包。[Zenoh 多机配置参考](https://github.com/ros2/rmw_zenoh/tree/humble#connecting-multiple-hosts)

## 激光雷达、IMU 和超声波

| 激光雷达 | 默认设备 IP 地址 |
| --- | --- |
| 前置激光雷达 | `192.168.1.200` |
| 后置激光雷达 | `192.168.2.200` |

::: tip 读取激光雷达数据
在 M1 参考配置中，Orin NX 上运行的 RoboSense `rslidar_sdk` 已将前后雷达的点云和内置 IMU 数据发布到 ROS 2。订阅下表中的对应话题即可读取数据。[RoboSense ROS 2 SDK](https://github.com/RoboSense-LiDAR/rslidar_sdk)
:::

| 数据 | ROS 2 话题 | 消息类型 |
| --- | --- | --- |
| 前置 Airy 96 线激光雷达点云 | `/front_lidar` | `sensor_msgs/msg/PointCloud2` |
| 后置 Airy 96 线激光雷达点云 | `/rear_lidar` | `sensor_msgs/msg/PointCloud2` |
| 前置激光雷达内置 IMU | `/front_lidar/imu` | `sensor_msgs/msg/Imu` |
| 后置激光雷达内置 IMU | `/rear_lidar/imu` | `sensor_msgs/msg/Imu` |
| Orin NX 侧独立 IMU | `/imu_driver/imu_central` | `sensor_msgs/msg/Imu` |
| RK3588 运控板 IMU | `/imu_shm_publisher/imu_central` | `sensor_msgs/msg/Imu` |
| 左侧超声波测距（DYP-A22） | `/uss_driver/uss_left/range` | `sensor_msgs/msg/Range` |
| 右侧超声波测距（DYP-A22） | `/uss_driver/uss_right/range` | `sensor_msgs/msg/Range` |

ROS 2 话题中的前后雷达点云包含 `x`、`y`、`z`、`intensity`、`ring`、`timestamp`。解析点云时，以收到的消息中的 `fields`、`point_step` 和 `row_step` 为准。

独立 IMU 话题是否可用取决于设备的硬件版本。可用 `ros2 topic echo` 查看话题数据，例如 `ros2 topic echo /front_lidar/imu`。 融合多路 IMU 数据前，读取 `header.frame_id` 和 `header.stamp`，并对照[安装位置](./03-system-components-and-hardware-interfaces.md#sensor-mounting-positions)核对方向和时间基准。SDK 的 `OnImuData()` 与雷达内置 IMU 分属不同数据入口。

读取超声波测距结果时，查看消息的 `range` 字段。以下命令读取一条左侧测距值。

```bash
ros2 topic echo --once /uss_driver/uss_left/range --field range
```

## RTK 定位与航向

在 Orin NX 上读取 LK1220D 的定位与航向数据。订阅前，先加载包含 `robots_dog_msgs` 消息包的 ROS 2 环境。

| ROS 2 话题 | 消息类型 | 数据内容 |
| --- | --- | --- |
| `/rtk_pvh` | `robots_dog_msgs/msg/UniRtkPvh` | `heading` 和 `bestnav` |
| `/uni_heading` | `robots_dog_msgs/msg/UniHeading` | 对应 `heading` 的旧版兼容话题 |
| `/uni_best_nav` | `robots_dog_msgs/msg/UniBestNav` | 对应 `bestnav` 的旧版兼容话题 |

```bash
ros2 interface show robots_dog_msgs/msg/UniRtkPvh
ros2 topic echo --once /rtk_pvh
```

如果第一条命令提示 `Unknown package 'robots_dog_msgs'`，请检查当前终端是否已加载该消息包所在的 ROS 2 工作区。

读取 `/rtk_pvh` 时先看 `heading.sol_status` 和 `bestnav.p_sol_status`，再结合解算类型、标准差与数据时间判断航向和坐标是否可用。保留兼容话题的系统中，同一观测应只计入一次。

### 解算状态与类型

**解算状态（`status`）**

对应字段为 `heading.sol_status`、`bestnav.p_sol_status` 和 `bestnav.v_sol_status`。

| 状态码 | 含义 |
| --- | --- |
| `0` | 已解出 |
| `1` | 观测量不足 |
| `2` | 未收敛 |
| `4` | 协方差矩阵的迹超过上限 |

**解算类型（`type`）**

对应字段为 `heading.heading_type`、`bestnav.pos_type` 和 `bestnav.vel_type`。

| 类型码 | 含义 |
| --- | --- |
| `0` | 不进行解算 |
| `16` | 单点定位 |
| `17` | 伪距差分定位 |
| `34` | 浮点解 |
| `50` | 整数解 |

### `heading` 字段

| 字段 | 说明 |
| --- | --- |
| `utc_time_s` | 航向数据的 UTC 时间，单位为秒 |
| `sol_status` | 航向解算状态 |
| `heading_type` | 航向解算类型 |
| `base_line` | 基线长度，范围 0 至 3000 m |
| `heading_deg` | 航向角，范围 0° 至 360° |
| `pitch_deg` | 俯仰角，范围 −90° 至 90° |
| `heading_std`、`pitch_std` | 航向角和俯仰角标准差，单位为度 |
| `svs_num`、`soln_svs_num` | 跟踪的卫星数和参与解算的卫星数 |

### `bestnav` 字段

| 字段 | 说明 |
| --- | --- |
| `utc_time_s` | 定位数据的 UTC 时间，单位为秒 |
| `p_sol_status`、`pos_type` | 位置解算状态和定位类型 |
| `latitude_deg`、`longitude_deg` | 纬度和经度，单位为度 |
| `altitude_m` | 海拔高度，单位为米 |
| `undulation` | 大地水准面与 WGS84 参考椭球面的差值，单位为米 |
| `lat_std`、`lon_std`、`hgt_std` | 纬度、经度和高度标准差，单位为米 |
| `diff_age_s`、`sol_age_s` | 差分龄期和解的龄期，单位为秒 |
| `svs_num`、`soln_svs_num` | 跟踪的卫星数和参与解算的卫星数 |
| `v_sol_status`、`vel_type` | 速度解算状态和速度解算类型 |
| `hor_spd` | 水平对地速度，单位为米每秒 |
| `trk_gnd` | 相对于真北的实际对地运动方向，单位为度 |
| `ver_spd` | 垂直速度，单位为米每秒。正值表示向上，负值表示向下 |
| `ver_spd_std`、`hor_spd_std` | 垂直和水平速度标准差，参考配置未填充这两个字段 |

## 相机数据

参考配置的 IMX415 前后相机数据由 RK3588 提供。

| 数据 | ROS 2 话题 | 消息类型 |
| --- | --- | --- |
| 前置相机原始图像 | `/front_camera/image` | `sensor_msgs/msg/Image` |
| 后置相机原始图像 | `/rear_camera/image` | `sensor_msgs/msg/Image` |
| 前置相机压缩图像 | `/front_camera/image_compressed` | `sensor_msgs/msg/CompressedImage` |
| 后置相机压缩图像 | `/rear_camera/image_compressed` | `sensor_msgs/msg/CompressedImage` |

在能发现这些话题的 ROS 2 环境中，可用 `ros2 topic type /front_camera/image_compressed` 查看实际消息类型。通过 Wi-Fi、G20 遥控器通道或网线播放 RTSP 视频，见[视频流读取](./video-stream-reading.md)。

## M1 Ultra 双目 NV12 图像 {#ultra-nv12}

适用于已启用双目输出的 **M1 Ultra**（`ZSM-1-Ultra`）。图像由 ROS 2 发布，前后两路均为 `sensor_msgs/msg/Image`。接入前核对机型、系统版本和相机节点。[官方双目输出说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_m1_ultra_camera_output_zh.md)

| 相机 | ROS 2 话题 |
| --- | --- |
| 前双目 | `/front_stereo_camera/nv12` |
| 后双目 | `/rear_stereo_camera/nv12` |

在可发现机器人话题的终端执行下列命令。检查另一侧时，换成对应的话题名。`ros2 topic hz` 持续采样，按 `Ctrl+C` 结束。

```bash
TOPIC=/front_stereo_camera/nv12
ros2 topic info -v "$TOPIC"
ros2 topic echo --once "$TOPIC" --field encoding
ros2 topic echo --once "$TOPIC" --field width
ros2 topic echo --once "$TOPIC" --field height
ros2 topic echo --once "$TOPIC" --field step
ros2 topic hz "$TOPIC"
```

`encoding` 应为 `nv12`。前 `height` 行是亮度 Y，后 `height / 2` 行交错存放 U、V。`step` 是 Y 平面每行的字节跨度。仅在紧凑排列时使用 `width × height × 3 / 2` 计算总字节数。若行有填充，须先核实两平面的偏移和跨度，按行去除填充再转换。

::: details Python 示例：紧凑 NV12 转 RGB
下面的函数接收订阅回调中的 `msg`，使用 NumPy 与 OpenCV。输入尺寸、行跨度或长度异常时会报告具体原因。

```python
import cv2
import numpy as np

def nv12_to_rgb(msg):
    w, h = msg.width, msg.height
    if msg.encoding.lower() != "nv12":
        raise ValueError("Expected NV12")
    if w <= 0 or h <= 0 or w % 2 or h % 2:
        raise ValueError("Expected positive, even dimensions")
    if msg.step != w:
        raise ValueError("Expected tightly packed rows")
    data = np.frombuffer(msg.data, dtype=np.uint8)
    if data.size != w * h * 3 // 2:
        raise ValueError("Unexpected NV12 byte count")
    pixels = data.reshape(h * 3 // 2, w)
    return cv2.cvtColor(pixels, cv2.COLOR_YUV2RGB_NV12)
```
:::

发现不到话题时先核对设备上的发布节点和本机 ROS 2 环境。能看到话题却收不到帧时，核对发布者、订阅者的 QoS 和网络路径。颜色异常时检查 NV12 的 UV 顺序与显示程序的 RGB/BGR 通道顺序。
