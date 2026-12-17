# L2 相机节点与 Topic 配置

[返回文档总览](../index.md) | [外设与相机接口](./07-05-peripherals-and-camera.md)

以下配置适用于 L2-W Ultra。表中标注“环视特有”的 Topic 仅适用于配备环视相机的设备。

| 开发目的 | 选择的标识 | 如何验证 |
| --- | --- | --- |
| 读取图像 | 按相机、格式和分辨率选择下表中的 Topic | 在发布环境核对消息类型、图像编码和尺寸，再检查是否持续收到图像 |
| 调整编码码率 | [`UpdateCameraBitrate(cmd)`](./07-05-peripherals-and-camera.md#updatecamerabitrate) 使用 `camera_name`，可取 `camera_front` 或 `camera_back` | 从 `OnUpdateCameraBitrateAck()` 读取设备返回的码率 |

`camera_name` 是编码服务的参数。图像 Topic 由发布节点定义。名称中同样含有 `front` 的多个 Topic 可以对应不同的图像格式。

| 图像 | 图像格式 | 分辨率（像素） | Topic | 备注 |
| --- | --- | --- | --- | --- |
| 前双目 · 左目 | NV12 | 1920 × 1080 | `/front_stereo_camera/left/nv12` |  |
| 前双目 · 拼接 | NV12 | 3840 × 1080 | `/front_stereo_camera/nv12` |  |
| 前双目 · 左目 | RGB | 1920 × 1080 | `/front_stereo_camera/left/rgb` |  |
| 全景图 | NV12 | 1920 × 1080 | `/surround_camera/stitched/nv12` | 环视特有 |
| 环视 · 前目 | JPEG | 1920 × 1536 | `/surround_camera/front/compressed` | 环视特有 |
| 环视 · 后目 | JPEG | 1920 × 1536 | `/surround_camera/rear/compressed` | 环视特有 |
| 环视 · 左目 | JPEG | 1920 × 1536 | `/surround_camera/left/compressed` | 环视特有 |
| 环视 · 右目 | JPEG | 1920 × 1536 | `/surround_camera/right/compressed` | 环视特有 |
| 前双目 · 拼接 | JPEG | 3840 × 1080 | `/front_stereo_camera/compressed` |  |
| 前双目 · 左目 | JPEG | 1920 × 1080 | `/front_stereo_camera/left/compressed` |  |
