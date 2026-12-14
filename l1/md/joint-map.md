# 关节编号与索引对照

<script setup>
import JointMapping from '../.vitepress/theme/JointMapping.vue'
</script>

以机器人自身的朝向区分左右。联调时先确定要查看的腿和关节，再查对应的读数。

## 按腿名读取髋外展角 {#legs}

**两套接口中的 FR 都指机器人的右前腿。** 切换接口时，左右腿的定义保持一致。数组下标表示读数在各自数据结构中的位置。

每行给出同一条腿髋外展角的两种读法，单位为 rad。

<JointMapping />

HighLevel 从[关节角度数组](./06-02-real-time-sensor-data.md#获取电机和关节数据)取值。LowLevel 可以直接用 [`lowlevel.h` 定义的腿名枚举](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27)。例如，`state.legs[LEG_FRONT_RIGHT]` 和 `state.legs[0]` 访问的是同一个右前腿状态。

## 同一条腿上的关节 {#joints}

以右前腿为例，HighLevel 查询关节角时固定取 `[1]`。LowLevel 先用 `LEG_FRONT_RIGHT` 选中右前腿，下面用 `fr` 表示这条腿的状态。

```cpp
const auto& fr = state.legs[LEG_FRONT_RIGHT];
```

| 关节 | HighLevel 角度查询 | LowLevel 角度字段 |
| --- | --- | --- |
| ABAD 髋外展与内收 | `GetLegAbadJoint()[1]` | `fr.abad.p` |
| HIP 髋俯仰 | `GetLegHipJoint()[1]` | `fr.hip.p` |
| KNEE 膝俯仰 | `GetLegKneeJoint()[1]` | `fr.knee.p` |
| FOOT 轮毂（轮足） | `GetLegFootJoint()[1]` | `fr.foot.p` |

点足 L1 每条腿取前三个关节。按字节解析时，每条腿仍占用四个槽位，下一条腿从第 4 个槽位之后开始。

## 角度、角速度与力矩 {#values}

```cpp
// 右前腿髋外展关节，HighLevel
const auto p = zsibot_exec.GetLegAbadJoint()[1];
const auto v = zsibot_exec.GetLegAbadJointVel()[1];
const auto t = zsibot_exec.GetLegAbadJointTorque()[1];
```

```cpp
// 同一关节，LowLevel 状态快照
const auto& joint = state.legs[LEG_FRONT_RIGHT].abad;
const auto p = joint.p;
const auto v = joint.v;
const auto t = joint.t;
```

`p`、`v`、`t` 的单位分别为 rad、rad/s 和 N·m。实际对照时记录采样时刻及角度基准。参见[关节状态读取](./lowlevel-state.md)。
