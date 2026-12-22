# M1 Lowlevel 关节控制
<script setup>
import SessionSequence from '../.vitepress/theme/SessionSequence.vue'
import JointLayout from '../.vitepress/theme/JointLayout.vue'
</script>

[整机控制](./06-02-robot-control.md#lowlevel) · [关节反馈字段](./07-callbacks-data-types-and-status-reference.md#lowlevel-feedback) · [示例与排查](./08-examples-and-troubleshooting.md#dog-lowlevel)

要控制整机速度或姿态，先查[机器人控制](./06-02-robot-control.md#运动控制)。如果上层算法为每个关节计算目标位置、速度和力矩，可通过 Robot SDK v1.0.1 的 `DogHandler` 进入 Lowlevel 会话。仅读取关节位置时，可直接使用[高层关节状态上报](./06-03-data-reporting.md#数据上报配置)。

::: warning 运行前确认
[官方四足示例](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/example/dog_lowlevel_control.cpp#L60-L67) 会主动驱动轮端关节。第一次接入请先运行[只读连接示例](./04-sdk-quickstart.md#first-run)。实机调试须由现场人员确认设备固定、作业区域、急停和机型适配条件。
:::

## 从连接到关节反馈 {#session}

[普通控制权](./05-sdk-control-flow-and-task-handling.md#控制权机制)和 Lowlevel 会话需要分别确认。下表中的方法由同一客户端取得的 `dog` 调用，数据回调继承 `IDogDataCallback`。

<SessionSequence lowlevel />

<div class="m1-reference-table">

| 阶段 | 调用或事件 | 应用如何判断 |
| --- | --- | --- |
| 接收准备 | `SetDataCallback()`、`client.Connect()` | 先注册回调，再握手并核对设备类型、状态和故障 |
| 申请 | `EnterLowlevel(request_id)` | 记录发送结果。同一次申请和重试沿用相同标识。收到 `granted` 后，SDK 缓存 `session_id` |
| 确认 | `IsLowlevelActive()` | 返回 `true` 表示会话已获准。仍需等待本次会话的首帧 |
| 读取布局 | `GetLowlevelMetadata()` | 读取 `joint_names` 和 `imu_names`，建立名称与索引的对应关系 |
| 接收反馈 | `OnLowlevelStateData()` | 检查本机 UDP `8084` 的新帧、关节数量、名称、顺序和数值 |
| 更新目标 | `JointControl(targets)` | 通过 UDP `8083` 发往机器人。协议不逐帧返回应答，结合连续反馈判断实际状态 |
| 查询或退出 | `QueryLowlevelState()`、`ExitLowlevel()` | 先停止发送循环再退出。查询返回 `released` 或退出返回 `accepted` 后，SDK 清除活动状态 |

</div>

SDK 在会话获准后启动接收线程。回调只复制数据或更新标志，工作线程负责校验和计算。典型下发频率为 1 kHz，典型反馈频率为 500 Hz。记录实际频率时，分别统计发送次数和接收帧数，并除以各自的观测时长。[传输方向和帧格式](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_network_zh.md#L24-L35) · [会话接口](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/docs/zh/sdk_client_api_zh.md#L793-L893)

## 核对关节名称与首帧 {#joint-map}

<JointLayout />

[轮足 M1 的 URDF](https://github.com/zsibot/genisom_model/blob/main/genisom_m1/urdf/genisom_m1.urdf) 使用 `FBL_FOOT_JOINT` 等模型名称。官方示例查找 `fl4_foot`、`fr4_foot`、`bl4_foot` 和 `br4_foot` 四个轮端名称。仿真模型、示例和当前会话使用各自的名称。请按实体位置、转轴方向和单位逐项建立映射。点足机型或缺少任一轮端名称时，应停止使用该轮端示例。

下面的校验函数在应用工作线程中使用。传入同一会话的元数据和反馈快照，验证长度、顺序、名称唯一性及关节位置和速度的有限性。

::: details 展开 C++ 示例源码
```cpp
#include <cmath>
#include <string>
#include <unordered_set>
#include "robot_sdk/dog_handler.hpp"

bool matchesLayout(const robot_sdk::LowlevelMetadata& meta,
                   const robot_sdk::LowlevelStateData& frame) {
    if (meta.joint_names.empty() ||
        meta.joint_names.size() != frame.joints.size() ||
        meta.imu_names.size() != frame.imus.size()) {
        return false;
    }
    std::unordered_set<std::string> names;
    for (std::size_t i = 0; i < frame.joints.size(); ++i) {
        const auto& joint = frame.joints[i];
        if (joint.joint_name.empty() || joint.joint_name != meta.joint_names[i] ||
            !names.insert(joint.joint_name).second ||
            !std::isfinite(joint.position) || !std::isfinite(joint.velocity)) {
            return false;
        }
    }
    names.clear();
    for (std::size_t i = 0; i < frame.imus.size(); ++i) {
        const auto& name = frame.imus[i].imu_name;
        if (name.empty() || name != meta.imu_names[i] ||
            !names.insert(name).second) {
            return false;
        }
    }
    return true;
}
```
:::

校验通过后，还需要核对数据时效、关节使能、错误状态及本次调试条件。`sequence` 是会回绕的帧序号。用单调时钟记录本机接收时间，并在新会话开始时清空上次的快照。

## 目标字段与异常处理 {#targets}

<div class="m1-reference-table">

| `JointControlTarget` 字段 | 含义 |
| --- | --- |
| `joint_name` | 本次会话中的关节名 |
| `position`、`velocity` | 目标角度（rad）、角速度（rad/s） |
| `effort` | 前馈力矩（N·m） |
| `kp`、`kd` | 位置刚度与速度阻尼，均需为非负有限数 |

</div>

应用可部分更新目标。SDK 发送的帧仍包含完整关节集合，省略的关节会沿用之前的目标。首次发送前应根据实测反馈和机型约束核对所有目标。断连或会话失效后丢弃历史目标。

- `operation_not_permitted` 表示会话未激活，检查准入结果。
- `invalid_argument` 时检查重复或未知名称、非有限值和负增益。
- 已激活但反馈未到或中断时，暂停目标发送，检查[反馈通道](./08-examples-and-troubleshooting.md#lowlevel-errors)。主连接恢复后，重新申请会话、读取布局并核对首帧。

## 从独立版 v0.0.1 迁移 {#standalone}

独立开发包 `robot_sdk_lowlevel` 有自己的版本号。使用旧版 Robot SDK 的高层项目可另看[高层迁移对照](./sdk-version-compatibility.md#sdk-migration)。

<div class="m1-reference-table">

| 独立版 v0.0.1 | Robot SDK v1.0.1 | 迁移检查 |
| --- | --- | --- |
| 固定关节数组和 `JointIndex` | 会话协商的名称列表 | 按每次获得的元数据重建映射 |
| `pos`、`vel`、`tor` | `position`、`velocity`、`effort` | 检查单位、方向及从双精度到单精度的转换 |
| `timestamp_ms` | `sequence` 和本机接收时间 | 单独记录接收时间，区分计数和时间 |
| 低层电池及光照信息 | `RobotState::battery`、`OnLuxData()` | 分别读取[双电池](./07-callbacks-data-types-and-status-reference.md#电池数据)和[光照上报](./06-03-data-reporting.md#数据上报配置) |

</div>

[四足接口声明](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/dog_handler.hpp) · [关节与 IMU 数据定义](https://github.com/zsibot/genisom_robot_sdk/blob/v1.0.1/include/robot_sdk/sdk_type.hpp#L638-L677) · [回到开发总览](../index.md)
