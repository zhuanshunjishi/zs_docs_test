# 关节映射、状态读取与零位测定

<script setup>
import JointMapping from '../.vitepress/theme/JointMapping.vue'
import LowLevelFields from '../.vitepress/theme/LowLevelFields.vue'
</script>

[关节编号与索引对照](#关节编号与索引对照) · [关节状态读取](#关节状态读取) · [关节零位测定与排查](#关节零位测定与排查)

## 关节编号与索引对照

以机器人自身的朝向区分左右。联调时先确定要查看的腿和关节，再查对应的读数。

### 按腿名读取髋外展角 {#legs}

**两套接口中的 FR 都指机器人的右前腿。** 切换接口时，左右腿的定义保持一致。数组下标表示读数在各自数据结构中的位置。

每行给出同一条腿髋外展角的两种读法，单位为 rad。

<JointMapping />

HighLevel 从[关节角度数组](./06-02-real-time-sensor-data.md#获取电机和关节数据)取值。LowLevel 可以直接用 [`lowlevel.h` 定义的腿名枚举](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27)。例如，`state.legs[LEG_FRONT_RIGHT]` 和 `state.legs[0]` 访问的是同一个右前腿状态。

### 同一条腿上的关节 {#joints}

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

## 关节状态读取

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) 定义了关节反馈在共享内存中的布局。下面以右前腿（FR）为例，说明如何在自己的程序里找到关节读数。接入前先[核对头文件和机载数据源](./lowlevel-overview.md#build)。

### 读取右前腿髋外展角 {#read}

下面的 C++ 片段假设应用已经取得有效的 `spline_data_p` 指针，变量名为 `spline_data`。`LEG_FRONT_RIGHT` 是头文件中定义的右前腿枚举，值为 `0`。

```cpp
const auto& fr = spline_data->state.legs[LEG_FRONT_RIGHT];
const float angle_rad = fr.abad.p;
```

<LowLevelFields />

图中的 `legs[0]` 与代码中的 `legs[LEG_FRONT_RIGHT]` 都指向右前腿。`abad` 表示髋外展关节，`p` 表示当前角度，单位为 rad。其他腿的取值位置见[按腿名读取髋外展角](#legs)。

### 同一关节的反馈字段 {#logic}

| 访问表达式 | 反馈量 | 单位 |
| --- | --- | --- |
| `fr.abad.p` | 角度 | rad |
| `fr.abad.v` | 角速度 | rad/s |
| `fr.abad.t` | 力矩 | N·m |
| `fr.abad.flags` | 电机状态位 | 位标志 |

### 角度、角速度与力矩 {#values}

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

`p`、`v`、`t` 的单位分别为 rad、rad/s 和 N·m。实际对照时记录采样时刻及角度基准。

### 对照开源定义 {#source}

- [腿部枚举](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27-L30)定义四条腿的数组下标。
- [关节和腿部状态结构](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61-L96)定义 `flags`、`p`、`v`、`t` 及各关节槽位。
- [共享内存结构与映射函数](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L123-L154)定义 `state` 和 `cmd` 两个区域及访问方式。

读数异常时，参阅[关节反馈排查](./lowlevel-faq.md#readings)。

## 关节零位测定与排查

一台点足 L1 的右前腿保持在模型的髋外展零位时，LowLevel 读数为 `+0.5045 rad`。同一机械姿态下，电机的角度基准与模型的零位可以不同。测零需要找出两者之间的偏移和方向。

### 用 A 点建立基准 {#reference}

先按[关节编号表](#legs)确认关节。A 点对应一个有明确几何依据的参考姿态，记录模型角 `q_A` 和该姿态下实机反馈的中位数 `p_A`。保留原始采样文件、关节名和参考姿态依据。

### 用 B 点核对方向 {#direction}

取同一关节另一组独立的 B 点留样。比较模型角与反馈角相对 A 点的变化方向。两者同向时 `s = +1`，反向时 `s = -1`。如果变化量落在两组数据的波动范围内，需重新确认方向。

本案例按角度变化量大小相同的假设换算，变量单位为 rad。

```python
def model_angle(p, p_a, q_a, direction):
    return q_a + direction * (p - p_a)
```

其中 `p` 是关节原始反馈，返回值 `q` 是模型角。这一步在应用层转换读数，设备上的编码器参数保持原值。

### 右前腿 ABAD 算例 {#example}

案例记录中 `q_A = 0`，`p_A = +0.5045`，B 点的模型角增大，原始反馈降到 `+0.1070`，因此 `s = -1`。另一帧原始值 `p = +0.3626` 对应的模型角为 +0.1419 rad。

```text
q = 0 + (-1) × (0.3626 - 0.5045) = +0.1419 rad
```

这组数值来自该台 L1 的留样，其他设备和关节需用各自的 A、B 点重新计算。

### 如何排查偏差 {#diagnosis}

- **关节读数与预期位置不符**。用 `FR_ABAD_JOINT` 等完整关节名核对原始记录，再[按腿名检查读取字段](#legs)。
- **变化方向相反**。核对 A、B 文件归属和模型坐标轴方向。
- **全程相差近似固定值**。检查 `q_A` 的几何依据和 `p_A` 的单位。
- **示数长时间不变**。查看采样摘要与[数据源检查](./lowlevel-faq.md#readings)。
