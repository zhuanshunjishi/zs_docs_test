# 数据结构与接口说明

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) 定义了共享内存中每一段数据的布局。应用与固件应使用相匹配的头文件。下表以 L1 SDK 中的定义为准。

## 命令区与状态区 {#layout}

| `spline_data_t` 成员 | 写入方 | 读取方 | 数据 |
| --- | --- | --- | --- |
| `cmd` | 机载控制程序 | SPLINE | 关节目标与控制参数 |
| `state` | SPLINE | 机载应用 | 电机反馈、状态标志 |

两区分别有 `legs` 数组和 `consumer_flags`。SPLINE 发布状态时设置消费标志。`CONSUMER_CONTROL` 对应运动控制，`CONSUMER_OTHER` 对应其他模块。标志位的读写约定见[头文件中的说明](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98-L122)。

## 关节反馈字段 {#feedback}

`spline_state_data_t` 里的 `legs` 保存四条腿的 `leg_state_t`。每一条腿包含 `abad`、`hip`、`knee` 和 `foot` 四个 `joint_state_t` 槽位。点足 L1 解析前三个，轮足型号另有轮毂反馈。

| 字段 | 类型 | 含义和单位 |
| --- | --- | --- |
| `p` | `float` | 关节角度，rad |
| `v` | `float` | 角速度，rad/s |
| `t` | `float` | 反馈力矩，N·m |
| `flags` | `int32_t` | 电机状态位，位定义见[厂商头文件](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61) |

`cmd` 区对应的 `joint_control_t` 使用 `p_des`、`v_des` 指定目标位置和速度，`kp`、`kd` 对应增益，`t_ff` 为前馈力矩。查当前角度时读取 [`state.legs[0].abad.p`](./lowlevel-files.md#trace)。

## 共享内存入口 {#objects}

| SDK 函数 | 对象 | 内容 |
| --- | --- | --- |
| `create_spline_shm()` | `/spline_shm` | 电机命令和状态 |
| `create_imu_shm()` | `/imu_shm` | 时间戳、加速度、角速度和四元数 |
| `create_bms_shm()` | `/bms_shm` | 电池信息，依交付的头文件和固件支持而定 |

[`create_spline_shm()`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L130-L154) 以读写方式打开共享内存，对象缺失时会尝试创建。检查已有数据源时，先[核对运控板上的文件和权限](./lowlevel-setup.md#check)。取得有效的 `spline_data_p` 指针后，可按[关节反馈字段](./lowlevel-state.md#logic)定位读数。
