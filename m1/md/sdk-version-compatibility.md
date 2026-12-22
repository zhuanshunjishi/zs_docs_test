# M1 系统与 SDK 版本兼容性

[返回文档总览](../index.md) | [M1 SDK 快速开始](./04-sdk-quickstart.md)

<script setup>
import RobotSdkFlow from '../../.vitepress/theme/RobotSdkFlow.vue'
</script>

[查看 v1.0.1 变化](#sdk-migration) · [v1.0.1 只读示例](#read-only-example)

## 版本对应表

在遥控器上打开 **设置** → **设备信息**，查看机器人的 RK3588 版本。根据该版本查询对应的 APP、SDK、S100 和 OrinNX 版本。同一 RK3588 版本可能有多组搭配。

例如，运控主机显示 `v0.3.5` 时，查看[对应行](#sdk-update)的 SDK 列。维护旧工程可对照 `v0.2.3`，准备升级时点击 `v1.0.1` 查看接口差异。具体适配范围以设备交付说明为准。

<table class="m1-version-matrix" tabindex="0">
  <thead>
    <tr>
      <th scope="col">RK3588 版本</th>
      <th scope="col">APP 版本</th>
      <th scope="col">SDK 版本</th>
      <th scope="col">S100 版本</th>
      <th scope="col">OrinNX 版本</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.1.9</code></th>
      <td rowspan="2"><code>v1.1.5</code></td>
      <td rowspan="2"><code>v0.0.9</code></td>
      <td rowspan="2">—</td>
      <td><code>v0.3.8</code></td>
    </tr>
    <tr>
      <td><code>v0.4.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.0</code></th>
      <td><code>v1.1.6</code></td>
      <td><code>v0.1.0</code></td>
      <td>—</td>
      <td><code>v0.4.2</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.1</code></th>
      <td><code>v1.1.7</code></td>
      <td><code>v0.1.0</code></td>
      <td>—</td>
      <td><code>v0.4.3</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.2</code></th>
      <td><code>v1.1.7</code></td>
      <td><code>v0.1.0</code></td>
      <td>—</td>
      <td><code>v0.4.4</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.2.3</code></th>
      <td><code>v1.1.8</code></td>
      <td><code>v0.1.1</code></td>
      <td>—</td>
      <td><code>v0.4.4</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="4"><code>v0.2.4</code></th>
      <td rowspan="2"><code>v1.1.9</code></td>
      <td rowspan="4"><code>v0.1.1</code></td>
      <td rowspan="3"><code>v0.0.4</code></td>
      <td><code>v0.4.5</code></td>
    </tr>
    <tr>
      <td rowspan="3"><code>v0.4.6</code></td>
    </tr>
    <tr>
      <td><code>v1.1.10</code></td>
    </tr>
    <tr>
      <td><code>v1.1.11</code></td>
      <td><code>v0.0.5</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="3"><code>v0.3.0</code></th>
      <td><code>v1.2.0</code></td>
      <td rowspan="3"><code>v0.2.0</code></td>
      <td rowspan="3">—</td>
      <td rowspan="3"><code>v0.5.0</code></td>
    </tr>
    <tr>
      <td><code>v1.2.1</code></td>
    </tr>
    <tr>
      <td><code>v1.2.3</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup"><code>v0.3.1</code></th>
      <td><code>v1.2.4</code></td>
      <td><code>v0.2.1</code></td>
      <td>—</td>
      <td><code>v0.5.1</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="2"><code>v0.3.2</code></th>
      <td rowspan="2"><code>v1.2.5</code></td>
      <td rowspan="2"><code>v0.2.2</code></td>
      <td rowspan="2">—</td>
      <td><code>v0.5.1</code></td>
    </tr>
    <tr>
      <td><code>v0.5.2</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="3"><code>v0.3.3</code></th>
      <td><code>v1.2.6</code></td>
      <td rowspan="3"><code>v0.2.2</code></td>
      <td><code>v0.1.0</code></td>
      <td rowspan="3"><code>v0.5.2</code></td>
    </tr>
    <tr>
      <td><code>v1.2.7</code></td>
      <td rowspan="2"><code>v0.1.1</code></td>
    </tr>
    <tr>
      <td><code>v1.2.8</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th scope="rowgroup" rowspan="6"><code>v0.3.4</code></th>
      <td><code>v1.2.8</code></td>
      <td rowspan="6"><code>v0.2.3</code></td>
      <td><code>v0.1.1</code></td>
      <td rowspan="3"><code>v0.5.2</code></td>
    </tr>
    <tr>
      <td><code>v1.2.9</code></td>
      <td rowspan="5"><code>v0.1.2</code></td>
    </tr>
    <tr>
      <td><code>v1.3.0</code></td>
    </tr>
    <tr>
      <td><code>v1.3.1</code></td>
      <td rowspan="3"><code>v0.5.4</code></td>
    </tr>
    <tr>
      <td><code>v1.3.2</code></td>
    </tr>
    <tr>
      <td><code>v1.3.3</code></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th id="sdk-update" scope="rowgroup"><code>v0.3.5</code></th>
      <td><code>v1.3.4</code></td>
      <td><code>v0.2.3</code><br><a href="#sdk-migration"><code>v1.0.1</code></a><sup>*</sup></td>
      <td><code>v0.1.3</code></td>
      <td><code>v0.5.5</code></td>
    </tr>
  </tbody>
</table>

\* 本次仅更新 SDK 版本。具体机型和系统的适配范围，请核对设备交付说明。

## 从 v0.2.3 迁移到 v1.0.1 {#sdk-migration}

先按[版本对应表](#版本对应表)核对机器人系统版本，再按 **v0.2.3 → v1.0.1** 修改代码，最后用同一份 v1.0.1 开发包中的头文件和动态库重新编译、链接。

### 四足接口与回调注册 {#quick-start-diff}

- **更换头文件**<br>
  `robot_sdk/sdk_client.hpp` → `robot_sdk/dog_handler.hpp`。单独引用回调声明时，`sdk_callback.hpp` → `dog_callback.hpp`。
- **取得四足接口（v1.0.0 起）**<br>
  直接调用 `SDKClient` 的四足方法 → 用 `auto dog = client.GetDogHandler();` 取得 `DogHandler`，通过 `dog` 调用运动、外设和任务接口。使用 `dog` 期间保持 `client` 存活。`Connect()`、`GetDeviceInfo()` 和 `Disconnect()` 仍由 [`SDKClient`](./06-01-connection-and-device-info.md#sdkclient) 调用。
- **注册数据回调**<br>
  基类 `IDataCallback` → `IDogDataCallback`，注册语句 `client.SetDataCallback(data)` → `dog->SetDataCallback(data)`。
- **注册控制应答回调**<br>
  基类 `IControlCallback` → `IDogControlCallback`，注册语句 `client.SetControlCallback(ctrl)` → `dog->SetControlCallback(ctrl)`。在 `Connect()` 前完成所需的[回调注册](./07-callbacks-data-types-and-status-reference.md#回调模型)。
- **配置关节上报**<br>
  `client.SetJointStateConfig(true)` → `dog->SetJointStateConfig(true)`。继续通过 `OnJointStateData()` 接收上报。
- **申请控制权**<br>
  `client.TakeControl()` → [`dog->TakeControl()`](./06-02-robot-control.md#takecontrol)。在 `OnTakeControlAck()` 中检查 `ack.error_code`，值为 `0` 表示申请成功。

### 连接恢复与数据解析 {#migration-checks}

- **断线恢复**<br>
  仅配置传输重连 → 分别配置逻辑会话恢复（`session_recovery.enabled` 默认开启）和传输重连（`auto_reconnect` 默认关闭）。用 `client.SetConnectionStateHandler()` 监听[恢复进度](./06-01-connection-and-device-info.md#recovery)。
- **连接错误**<br>
  原有 `Errc` 错误码 → 新增 `Errc::SessionLost`（`10005`，逻辑会话失效）和 `Errc::TransportLost`（`10006`，传输失效）。重新握手成功并收到新的有效 `RobotState` 后，再核对控制权和任务状态。应用需自行决定是否恢复任务或重新发送命令。
- **设备故障码**<br>
  `ActuatorOffline` 的码值在 v1.0.0 中变更（`1201` → `0x00121000`）。日志中记录 SDK 版本，按对应版本的[故障码](./07-callbacks-data-types-and-status-reference.md#fault-codes)解析告警。
- **关节反馈**<br>
  高层关节上报 → 高层上报或独立的 [Lowlevel 会话](./09-lowlevel.md#joint-map)。Lowlevel 通过 UDP `8083` 下发关节目标，通过 UDP `8084` 接收反馈。连接恢复后需重新建立 Lowlevel 会话，通过 `dog->GetLowlevelMetadata()` 核对本次关节和 IMU 的顺序。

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

[官方只读示例 quick_start.cpp](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [速度上报与回调注册](./06-03-data-reporting.md#speed-measurement)

### 升级后如何核对 {#verify-upgrade}

1. 在新目录[重新编译并检查动态库](./04-sdk-quickstart.md#编译官方示例)，确认加载 `librobot_sdk.so.1.0.1`。
2. 运行[只读示例](./04-sdk-quickstart.md#first-run)，核对 SDK 版本、机型、首帧状态和退出码。
3. 分别检查[配置应答和实际到达率](./06-03-data-reporting.md#speed-measurement)，按 [SDK 版本解析日志](./07-callbacks-data-types-and-status-reference.md#fault-codes)。
4. 使用过独立版低层开发包时，按[独立版迁移清单](./09-lowlevel.md#standalone)核对关节、时间与反馈字段。

## SDK 兼容说明

早于上表的 M1 系统版本可参考以下 SDK 推荐版本。

| M1 系统版本 | 推荐 SDK |
| --- | --- |
| `v0.0.5` ～ `v0.1.0-B` | `v0.0.3` |
| `v0.1.0-C` 起，早于 `v0.1.9` | `v0.1.1` |

M1 系统 `v0.3.1` 也兼容 SDK `v0.2.2`。Robot SDK 指南建议新项目在该系统版本上使用 `v0.2.2`。详见 [Robot SDK 兼容性说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/README_zh.md#sdk-与机器人系统版本兼容性)。

M1 系统 `v0.3.0` 搭配 SDK `v0.2.1` 时，基础控制和状态读取可用，[`UpdateCameraBitrate()`](./06-05-peripherals-and-camera.md#updatecamerabitrate) 的协议定义不兼容。使用相机码率接口时，请改用 SDK `v0.2.0`，或将 M1 系统升级至 `v0.3.1` 后选择兼容 SDK。
