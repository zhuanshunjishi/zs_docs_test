# M1 系统与 SDK 版本兼容性

[返回文档总览](../index.md) | [M1 SDK 快速开始](./04-sdk-quickstart.md)

<script setup>
import SdkMigration from '../.vitepress/theme/SdkMigration.vue'
import ArchitectureComparison from '../.vitepress/theme/ArchitectureComparison.vue'
</script>

[查看 v1.0.1 变化](#sdk-migration) · [对照 C++ 代码](#quick-start-diff)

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

**已有 M1 项目先改哪一处？** 先找到创建 `SDKClient` 和注册回调的代码。连接管理留在 `SDKClient`，通过 `client.GetDogHandler()` 取得四足业务接口。再把数据上报、控制权、运动、外设和任务相关调用移到 `DogHandler`，使用新版头文件和动态库重新编译、链接。

- **v0.2.3**　连接、回调注册和四足业务方法都在 `SDKClient` 上。
- **v1.0.0**　按机型拆分业务接口。M1 使用 `DogHandler`，四足回调基类和设备故障码也随之调整。
- **v1.0.1**　增加连接状态事件、逻辑会话恢复和内置 Lowlevel 关节接口。

<ArchitectureComparison />

### 同一个调用，两个版本怎么写 {#call-paths}

切换下方的调用场景，查看每一步由哪个对象负责。

<SdkMigration />

### 旧项目需要改哪些地方 {#migration-checks}

<div class="m1-migration-checks">

| 检查项 | v0.2.3 | v1.0.1 |
| --- | --- | --- |
| 连接和查询 | `client.Connect()`、`client.GetDeviceInfo()` | 仍由 `SDKClient` 调用。可用 `SetConnectionStateHandler()` 监听状态变化 |
| 回调基类 | `IDataCallback`、`IControlCallback` | `IDogDataCallback`、`IDogControlCallback` |
| 回调注册 | `client.SetDataCallback()` 和 `client.SetControlCallback()` | 在 `dog` 上调用 `SetDataCallback()` 和 `SetControlCallback()` |
| 控制与上报 | `client.TakeControl()`、`client.SetJointStateConfig()` | `dog->TakeControl()`、`dog->SetJointStateConfig()` |
| 连接恢复 | 用 `auto_reconnect` 配置传输重连 | 逻辑会话恢复默认开启，传输自动重连默认关闭。恢复成功需重新握手并收到新的有效 `RobotState` |
| SDK 错误 | 连接和命令调用错误由 `Errc` 表示 | 新增 `SessionLost`（10005）与 `TransportLost`（10006），分别表示逻辑会话和传输失效 |
| 设备故障码 | 例如 `ActuatorOffline` 为 `1201` | 同一故障改为 `0x00121000`。按新版 `FaultCode` 更新日志解析、告警规则和历史数据映射 |
| 关节数据 | 通过 `OnJointStateData()` 接收关节状态 | 保留高层上报，增加独立的 Lowlevel 会话。关节与 IMU 顺序按当次会话的 `GetLowlevelMetadata()` 解析 |

</div>

**恢复连接后**，应用应核对最新状态和控制权。若之前使用 Lowlevel，需重新建立低层会话并读取元数据。SDK 不会自动重放运动命令或恢复业务任务。

### 对照首个只读示例 {#quick-start-diff}

下方以 [`quick_start.cpp`](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) 的数据回调为起点，补充控制应答的迁移写法。`−` 为原代码，`+` 为替换行。头文件和类定义放在文件顶部，注册语句放在初始化函数内、`Connect()` 之前。

```diff
  #include <memory>
- #include "robot_sdk/sdk_client.hpp"
+ #include "robot_sdk/dog_handler.hpp"  // 四足机器人接口及回调声明

- struct Data : robot_sdk::IDataCallback { /* ... */ };
- struct Ack : robot_sdk::IControlCallback { /* ... */ };
+ struct Data : robot_sdk::IDogDataCallback {};    // 接收状态和传感器数据
+ struct Ack : robot_sdk::IDogControlCallback {};  // 接收控制应答

  robot_sdk::SDKClient client;  // 连接与设备查询仍由 client 负责
  auto data = std::make_shared<Data>();
  auto ack = std::make_shared<Ack>();
- client.SetDataCallback(data);
- client.SetControlCallback(ack);
+ auto dog = client.GetDogHandler();  // 从同一客户端取得 DogHandler
+ dog->SetDataCallback(data);         // 在连接前注册数据回调
+ dog->SetControlCallback(ack);       // 在连接前注册应答回调
```

示例用空类突出基类和注册位置的变化。迁移时保留业务回调实现。完整示例见[速度上报与回调注册](./06-03-data-reporting.md#speed-measurement)。

[旧版只读示例](https://github.com/zsibot/genisom_robot_sdk/blob/v0.2.3/example/quick_start.cpp) · [新版只读示例](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/quick_start.cpp) · [四足接口声明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) · [连接恢复说明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_connection_zh.md)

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
