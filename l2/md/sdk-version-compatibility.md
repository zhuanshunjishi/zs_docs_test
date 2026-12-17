# L2 系统与 SDK 版本兼容性

[返回文档总览](../index.md) | [L2 SDK 快速开始](./06-sdk-quickstart.md)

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

确认设备版本与上表匹配后，使用同一份 v1.0.1 开发包中的头文件和动态库，重新编译并链接 C++ 应用。

<SdkFlow variant="migration" />

**v1.0.0** 将四足业务接口迁入 `DogHandler`，同时调整了设备故障码的编码方式。**v1.0.1** 在此基础上增加连接事件、逻辑会话恢复和 Lowlevel 关节控制。已使用 v1.0.0 的项目可重点核对恢复行为和新增接口。

### 回调注册怎么改 {#callback-migration}

下方用 `−` 标出旧写法，用 `+` 标出替换行。头文件放在源文件开头，回调类定义放在文件或命名空间作用域。创建对象和注册回调的语句放在初始化函数中，在 `Connect()` 之前执行。

```diff
  #include <memory>
- #include "robot_sdk/sdk_client.hpp"
+ #include "robot_sdk/dog_handler.hpp"  // 四足处理器及回调声明

- struct Data : robot_sdk::IDataCallback { /* ... */ };
- struct Ack : robot_sdk::IControlCallback { /* ... */ };
+ struct Data : robot_sdk::IDogDataCallback {};    // 接收状态和传感器数据
+ struct Ack : robot_sdk::IDogControlCallback {};  // 接收控制应答

  robot_sdk::SDKClient client;  // 连接与设备查询仍由 client 负责
  auto data = std::make_shared<Data>();
  auto ack = std::make_shared<Ack>();
- client.SetDataCallback(data);
- client.SetControlCallback(ack);
+ auto dog = client.GetDogHandler();  // 从同一客户端取得四足处理器
+ dog->SetDataCallback(data);         // 在连接前注册数据回调
+ dog->SetControlCallback(ack);       // 在连接前注册应答回调
```

这里用空类演示基类和注册位置的变化。迁移时保留已有的回调实现。可复制的 v1.0.1 完整示例见[速度上报与回调注册](./07-03-data-reporting.md#回调注册)，只验证设备连接时可用[最小连接程序](./06-sdk-quickstart.md#最小连接程序)。

### 应用需要调整的地方 {#changes}

| 核对项 | v0.2.3 | v1.0.1 |
| --- | --- | --- |
| 连接与设备查询 | `client.Connect()`、`client.GetDeviceInfo()` | 继续通过 [SDKClient](./07-01-connection-and-device-info.md#sdkclient) 调用。 |
| 四足业务 | `client.TakeControl()` | 改为 [`dog->TakeControl()`](./07-02-robot-control.md#takecontrol)，并检查申请应答。 |
| 数据与应答 | `sdk_callback.hpp` | 继承 `dog_callback.hpp` 中的[四足回调类](./08-callbacks-data-types-and-status-reference.md#回调模型)。 |
| 断线恢复 | 通过 `auto_reconnect` 配置传输重连 | [逻辑会话恢复](./07-01-connection-and-device-info.md#recovery)默认开启，传输自动重连默认关闭。 |
| 故障日志 | `ActuatorOffline` 的码值为 `1201` | 新版[故障码](./08-callbacks-data-types-and-status-reference.md#fault-codes)为 `0x00121000`，解析日志时同时记录 SDK 版本。 |
| 机型能力 | 旧表将 `SetLuxConfig()` 列为支持 | [新版能力表](./07-sdk-api-reference.md#接口能力表)将 L2 系列的照度配置列为不支持。 |
| 命令初值 | 部分标量字段没有类内初值 | [位姿字段](./07-02-robot-control.md#posmove)默认归零。发送前仍要明确设置[相机码率](./07-05-peripherals-and-camera.md#updatecamerabitrate)、供电通道和 LED 参数。 |
| 关节数据 | 通过高层接口读取关节上报 | [Lowlevel](./07-02-robot-control.md#lowlevel) 增加独立会话、协商后的关节名称，以及关节与 IMU 复合反馈。 |

### 升级后如何核对 {#verify-upgrade}

1. 检查应用实际加载的是目标架构的 `librobot_sdk.so.1.0.1`，通过 `Version()` 读取开发库版本。
2. 运行 [quick_start](./06-sdk-quickstart.md#第一次运行)，核对设备类型、序列号、系统版本和首条状态。
3. 确认数据上报与控制应答到达各自的回调对象。[连接恢复](./10-examples-and-troubleshooting.md#recovery-errors)后，重新核对控制权、任务和 Lowlevel 会话，再决定是否继续。

## SDK 兼容说明

可调用 `Version()` 查询正在使用的 SDK 版本。与机器人握手成功后，可调用 `SystemVersion()` 查询机器人系统版本。详见[版本和设备信息](./07-01-connection-and-device-info.md#版本和设备信息)。
