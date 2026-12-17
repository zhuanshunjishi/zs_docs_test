# Reading Video Streams

[Documentation overview](../index.md)

For live front and rear video, open RTSP streams in VLC. For programmatic access, check the topics published by the device and choose [ROS 2 image messages](./sensor-data-reading.md#camera-data) or [M1 Ultra stereo NV12](./sensor-data-reading.md#ultra-nv12).

## Connections and Stream URLs

- **Wi-Fi:** Connect to the robot's `M1-xxxxxxx` hotspot. The factory password is `12345678`.
- **Ethernet:** Connect the development computer to the robot's Ethernet port. Set the computer's IPv4 address to the same subnet, for example `192.168.168.12/24`.

Use the G20 row when accessing video through the controller. If the IP address has changed, update the host part and keep the appropriate stream path.

| Connection | Front camera | Rear camera |
| --- | --- | --- |
| Wi-Fi | `rtsp://192.168.234.1:8554/front` | `rtsp://192.168.234.1:8554/back` |
| G20 remote controller link | `rtsp://192.168.144.144:8554/front` | `rtsp://192.168.144.144:8554/back` |
| Ethernet | `rtsp://192.168.168.168:8554/front` | `rtsp://192.168.168.168:8554/back` |

## Play with VLC

1. In VLC, choose **Media**, then **Open Network Stream**.
2. Enter the camera's RTSP URL on the **Network** tab.
3. Select **Play** and verify that the selected camera feed appears.

### Front Camera Over Wi-Fi

![Playing the front camera stream in VLC](../assets/sdk/m1-vlc-front.png){width=1269 height=420}

### Rear Camera Over Wi-Fi

![Playing the rear camera stream in VLC](../assets/sdk/m1-vlc-back.png){width=1269 height=435}

## Video and bitrate troubleshooting {#video-checks}

1. **No picture.** Check the network and URL. Open `/front` and `/back` separately to determine whether one or both streams are affected.
2. **Wrong camera.** RTSP uses `/front` and `/back`. SDK bitrate requests use `camera_front` and `camera_back`. Check the [host and stream](./03-system-components-and-hardware-interfaces.md#network-and-communication-ports).
3. **Playback still stutters.** Check `camera_name` and `camera_bps` in [`OnUpdateCameraBitrateAck()`](./06-05-peripherals-and-camera.md#updatecamerabitrate), then review playback and available bandwidth. Decode raw ROS 2 images using their own encoding and row stride.
