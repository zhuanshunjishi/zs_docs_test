# 视频流读取

[返回文档总览](../index.md)

需要实时查看前后相机时，可用 VLC 打开 RTSP 视频。需要在程序中读取图像时，按实际发布的话题选择 [ROS 2 图像消息](./sensor-data-reading.md#相机数据)或 [M1 Ultra 双目 NV12](./sensor-data-reading.md#ultra-nv12)。

## 连接与流地址

- **Wi-Fi**：连接机器人的 `M1-xxxxxxx` 热点，出厂密码为 `12345678`。
- **网线**：将开发电脑接到机器人网口，并将电脑的 IPv4 地址配置在同一网段，例如 `192.168.168.12/24`。

通过 G20 的网络通道查看视频时，使用 G20 行的地址。现场更改过 IP 时，替换地址中的主机部分，保留对应的流路径。

| 接入方式 | 前置摄像头 | 后置摄像头 |
| --- | --- | --- |
| Wi-Fi | `rtsp://192.168.234.1:8554/front` | `rtsp://192.168.234.1:8554/back` |
| G20 遥控器通道 | `rtsp://192.168.144.144:8554/front` | `rtsp://192.168.144.144:8554/back` |
| 网线 | `rtsp://192.168.168.168:8554/front` | `rtsp://192.168.168.168:8554/back` |

## 使用 VLC 播放

1. 打开 VLC，选择“媒体” → “打开网络串流”。
2. 在“网络”选项卡输入对应摄像头的 RTSP 地址。
3. 点击“播放”，确认显示的是所选摄像头的画面。

### Wi-Fi 前置摄像头示例

![VLC 输入前置摄像头 RTSP 地址并播放](../assets/sdk/m1-vlc-front.png){width=1269 height=420}

### Wi-Fi 后置摄像头示例

![VLC 输入后置摄像头 RTSP 地址并播放](../assets/sdk/m1-vlc-back.png){width=1269 height=435}

## 画面与码率排查 {#video-checks}

1. **没有画面**。核对开发机当前网络和流地址。分别打开 `/front` 与 `/back`，记录两路是否都能播放。
2. **前后画面不符**。RTSP 使用 `/front`、`/back`，SDK 请求使用 `camera_front`、`camera_back`。核对[对应设备和流](./03-system-components-and-hardware-interfaces.md#网络结构与通信端口)。
3. **码率修改后仍卡顿**。先看 [`OnUpdateCameraBitrateAck()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) 的 `camera_name` 和 `camera_bps`，再观察实际画面及带宽。ROS 2 原始图像按本身的编码和行跨度解析。
