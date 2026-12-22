# 工程目录与核心文件

<script setup>
import LowLevelFiles from '../.vitepress/theme/LowLevelFiles.vue'
import LowLevelFields from '../.vitepress/theme/LowLevelFields.vue'
</script>

开源 L1 SDK 提供关节反馈的数据结构和访问接口。本页以右前腿髋外展角为例，说明如何从头文件定位到关节读数。

## SDK 文件 {#sdk}

| SDK 内的路径 | 能查到什么 |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | 腿编号、命令和状态结构、共享内存映射函数 |
| [`docs/zh/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | 关节字段的含义、类型与单位 |

## LowLevel 核心文件与代码联动 {#files}

在机载程序中包含 `zsibot_sdk/lowlevel/lowlevel.h`。该头文件定义了共享内存映射函数和 `spline_data_t`。取得有效的 `spline_data_p` 指针后，程序通过 `cmd` 访问关节目标，通过 `state` 读取电机反馈。

<LowLevelFiles />

以右前腿髋外展关节为例，`cmd.legs[LEG_FRONT_RIGHT].abad.p_des` 表示目标角度，`state.legs[LEG_FRONT_RIGHT].abad.p` 表示反馈角度，单位均为 rad。

## 数据结构与接口说明

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) 定义了共享内存中每一段数据的布局。应用与固件应使用相匹配的头文件。下表以 L1 SDK 中的定义为准。

### 命令区与状态区 {#layout}

| `spline_data_t` 成员 | 写入方 | 读取方 | 数据 |
| --- | --- | --- | --- |
| `cmd` | 机载控制程序 | SPLINE | 关节目标与控制参数 |
| `state` | SPLINE | 机载应用 | 电机反馈、状态标志 |

两区分别有 `legs` 数组和 `consumer_flags`。SPLINE 发布状态时设置消费标志。`CONSUMER_CONTROL` 对应运动控制，`CONSUMER_OTHER` 对应其他模块。标志位的读写约定见[头文件中的说明](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98-L122)。

### 关节反馈字段 {#feedback}

`spline_state_data_t` 里的 `legs` 保存四条腿的 `leg_state_t`。每一条腿包含 `abad`、`hip`、`knee` 和 `foot` 四个 `joint_state_t` 槽位。点足 L1 解析前三个，轮足型号另有轮毂反馈。

| 字段 | 类型 | 含义和单位 |
| --- | --- | --- |
| `p` | `float` | 关节角度，rad |
| `v` | `float` | 角速度，rad/s |
| `t` | `float` | 反馈力矩，N·m |
| `flags` | `int32_t` | 电机状态位，位定义见[厂商头文件](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61) |

`cmd` 区对应的 `joint_control_t` 使用 `p_des`、`v_des` 指定目标位置和速度，`kp`、`kd` 对应增益，`t_ff` 为前馈力矩。查当前角度时读取 [`state.legs[0].abad.p`](#trace)。

### 共享内存入口 {#objects}

| SDK 函数 | 对象 | 内容 |
| --- | --- | --- |
| `create_spline_shm()` | `/spline_shm` | 电机命令和状态 |
| `create_imu_shm()` | `/imu_shm` | 时间戳、加速度、角速度和四元数 |
| `create_bms_shm()` | `/bms_shm` | 电池信息，依交付的头文件和固件支持而定 |

[`create_spline_shm()`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L130-L154) 以读写方式打开共享内存，对象缺失时会尝试创建。检查已有数据源时，先[核对运控板上的文件和权限](./lowlevel-overview.md#check)。取得有效的 `spline_data_p` 指针后，可按[关节反馈字段](./joint-map.md#logic)定位读数。

## 从共享内存找到一个角度 {#trace}

<LowLevelFields />

`spline_data` 是示例中的指针变量。`spline_data_p` 是 SDK 定义的指针类型。箭头 `->` 访问指针所指对象的成员，后续的点号依次取出腿、关节和数值。各字段的含义和单位见[关节反馈字段](#feedback)。
