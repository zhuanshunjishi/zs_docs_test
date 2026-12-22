# L2 系统与 SDK 版本兼容性

[返回文档总览](../index.md) | [L2 SDK 快速开始](./06-sdk-quickstart.md)

<script setup>
import RobotSdkFlow from '../../.vitepress/theme/RobotSdkFlow.vue'
</script>

## 版本对应表

先在首列找到机器人的 RK3588 版本，再核对同组的 App、SDK 和 S100 版本。以 App `v1.3.8` 为例，RK3588 `v0.2.1` 对应 SDK `v0.2.3` 和 `v1.0.0`，而 RK3588 **`v0.2.2`** 这一组还包括 **`v1.0.1`**。

[下载 SDK](./downloads.md#sdk) · [从 v0.2.3 迁移到 v1.0.1](#migration)

<table class="l2-version-matrix" tabindex="0">
  <thead>
    <tr>
      <th scope="col">RK3588 版本</th>
      <th scope="col">APP 版本</th>
      <th scope="col">SDK 版本</th>
      <th scope="col">S100 版本</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.0.9</code></th>
      <td><code>v1.2.5</code></td>
      <td><code>v0.2.2</code></td>
      <td>—</td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.0</code></th>
      <td><code>v1.2.5</code></td>
      <td><code>v0.2.2</code></td>
      <td>—</td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.1.1</code></th>
      <td><code>v1.2.5</code></td>
      <td rowspan="2"><code>v0.2.2</code></td>
      <td rowspan="2"><code>Hermes-v0.0.7</code></td>
    </tr>
    <tr>
      <td><code>v1.2.6</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.1.2</code></th>
      <td><code>v1.2.7</code></td>
      <td rowspan="2"><code>v0.2.3</code></td>
      <td rowspan="2"><code>Hermes-v0.0.8</code></td>
    </tr>
    <tr>
      <td><code>v1.2.8</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.3</code></th>
      <td><code>v1.2.9</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="3"><code>v0.1.4</code></th>
      <td><code>v1.2.10</code></td>
      <td rowspan="3"><code>v0.2.3</code></td>
      <td rowspan="3"><code>Hermes-v0.1.0</code></td>
    </tr>
    <tr>
      <td><code>v1.3.0</code></td>
    </tr>
    <tr>
      <td><code>v1.3.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.5</code></th>
      <td><code>v1.3.1</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.6</code></th>
      <td><code>v1.3.2</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.7</code></th>
      <td><code>v1.3.3</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.8</code></th>
      <td><code>v1.3.4</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.0</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.1.9</code></th>
      <td><code>v1.3.5</code></td>
      <td><code>v0.2.3</code></td>
      <td><code>Hermes-v0.1.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.0</code></th>
      <td><code>v1.3.6</code></td>
      <td><code>v0.2.3</code></td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.2.1</code></th>
      <td><code>v1.3.7</code></td>
      <td rowspan="2"><code>v0.2.3</code> / <code>v1.0.0</code></td>
      <td rowspan="2"></td>
    </tr>
    <tr>
      <td><code>v1.3.8</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="4"><code>v0.2.2</code></th>
      <td><code>v1.3.8</code></td>
      <td rowspan="4"><code>v0.2.3</code> / <code>v1.0.0</code> / <code>v1.0.1</code></td>
      <td rowspan="4"><code>Hermes-v0.1.3</code><br><code>Hermes-v0.1.5</code></td>
    </tr>
    <tr>
      <td><code>v1.3.9</code></td>
    </tr>
    <tr>
      <td><code>v1.4.0</code></td>
    </tr>
    <tr>
      <td><code>v1.4.1</code></td>
    </tr>
  </tbody>
</table>

## 从 v0.2.3 迁移到 v1.0.1 {#migration}

先按[版本对应表](#版本对应表)核对机器人系统版本，再按 **v0.2.3 → v1.0.1** 修改代码，最后用同一份 v1.0.1 开发包中的头文件和动态库重新编译、链接。

### 四足接口与回调注册 {#callback-migration}

- **更换头文件**<br>
  `robot_sdk/sdk_client.hpp` → `robot_sdk/dog_handler.hpp`。单独引用回调声明时，`sdk_callback.hpp` → `dog_callback.hpp`。
- **取得四足接口（v1.0.0 起）**<br>
  直接调用 `SDKClient` 的四足方法 → 用 `auto dog = client.GetDogHandler();` 取得 `DogHandler`，通过 `dog` 调用运动、外设和任务接口。使用 `dog` 期间保持 `client` 存活。`Connect()`、`GetDeviceInfo()` 和 `Disconnect()` 仍由 [`SDKClient`](./07-01-connection-and-device-info.md#sdkclient) 调用。
- **注册数据回调**<br>
  基类 `IDataCallback` → `IDogDataCallback`，注册语句 `client.SetDataCallback(data)` → `dog->SetDataCallback(data)`。
- **注册控制应答回调**<br>
  基类 `IControlCallback` → `IDogControlCallback`，注册语句 `client.SetControlCallback(ctrl)` → `dog->SetControlCallback(ctrl)`。在 `Connect()` 前完成所需的[回调注册](./08-callbacks-data-types-and-status-reference.md#回调模型)。
- **配置关节上报**<br>
  `client.SetJointStateConfig(true)` → `dog->SetJointStateConfig(true)`。继续通过 `OnJointStateData()` 接收上报。
- **申请控制权**<br>
  `client.TakeControl()` → [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol)。在 `OnTakeControlAck()` 中检查 `ack.error_code`，值为 `0` 表示申请成功。

### 连接恢复与数据解析 {#changes}

- **断线恢复**<br>
  仅配置传输重连 → 分别配置逻辑会话恢复（`session_recovery.enabled` 默认开启）和传输重连（`auto_reconnect` 默认关闭）。用 `client.SetConnectionStateHandler()` 监听[恢复进度](./07-01-connection-and-device-info.md#recovery)。
- **连接错误**<br>
  原有 `Errc` 错误码 → 新增 `Errc::SessionLost`（`10005`，逻辑会话失效）和 `Errc::TransportLost`（`10006`，传输失效）。重新握手成功并收到新的有效 `RobotState` 后，再核对控制权和任务状态。应用需自行决定是否恢复任务或重新发送命令。
- **设备故障码**<br>
  `ActuatorOffline` 的码值在 v1.0.0 中变更（`1201` → `0x00121000`）。日志中记录 SDK 版本，按对应版本的[故障码](./08-callbacks-data-types-and-status-reference.md#fault-codes)解析告警。
- **关节反馈**<br>
  高层关节上报 → 高层上报或独立的 [Lowlevel 会话](./07-02-robot-control.md#lowlevel)。Lowlevel 通过 UDP `8083` 下发关节目标，通过 UDP `8084` 接收反馈。连接恢复后需重新建立 Lowlevel 会话，通过 `dog->GetLowlevelMetadata()` 核对本次关节和 IMU 的顺序。

### L2 机型能力与命令初值

- **照度上报**<br>
  `SetLuxConfig()` 在旧版能力表中列为支持 → [v1.0.1 能力表](./07-sdk-api-reference.md#接口能力表)将 L2 系列列为不支持。请从 L2 的初始化流程中移除这项调用。
- **位姿命令**<br>
  `PosControlCmd` 的六个字段均有了默认值（无类内初值 → `0.0f`）。发送前按目标设置[位姿](./07-02-robot-control.md#posmove)。配置外设时仍需显式指定[相机码率](./07-05-peripherals-and-camera.md#updatecamerabitrate)、供电通道和 LED 参数。

### 连接握手、数据回调与控制权申请 {#call-paths}

首个完成握手的客户端自动获得控制权。只读示例无需主动申请。其他客户端需要控制机器人时，先等待控制权可用通知，再由工作线程申请。

<RobotSdkFlow />

### v1.0.1 只读示例 {#read-only-example}

将以下代码保存为 `robot-state.cpp`，编译后依次传入机器人 IP 和 UDP 端口（通常为 `8082`）。程序只注册数据回调，握手成功后最多等待 5 秒。收到首帧并正常断开时返回 `0`，连接失败、等待超时或断开失败时返回 `1`。

::: details 展开只读示例源码（C++17）
```cpp
<!--@include: ../../.vitepress/snippets/robot-state.cpp-->
```
:::

[官方只读示例 quick_start.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [速度上报与回调注册](./07-03-data-reporting.md#回调注册)

### 升级后如何核对 {#verify-upgrade}

1. 检查应用实际加载的是目标架构的 `librobot_sdk.so.1.0.1`，通过 `Version()` 读取开发库版本。
2. 运行 [quick_start](./06-sdk-quickstart.md#第一次运行)，核对设备类型、序列号、系统版本和首条状态。
3. 确认数据上报与控制应答到达各自的回调对象。[连接恢复](./10-examples-and-troubleshooting.md#recovery-errors)后，重新核对控制权、任务和 Lowlevel 会话，再决定是否继续。

## SDK 兼容说明

可调用 `Version()` 查询正在使用的 SDK 版本。与机器人握手成功后，可调用 `SystemVersion()` 查询机器人系统版本。详见[版本和设备信息](./07-01-connection-and-device-info.md#版本和设备信息)。
