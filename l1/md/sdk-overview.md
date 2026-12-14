# SDK 开发概述

<script setup>
import SdkTransport from '../.vitepress/theme/SdkTransport.vue'
import SdkFiles from '../.vitepress/theme/SdkFiles.vue'
import LowLevelFields from '../.vitepress/theme/LowLevelFields.vue'
</script>

在开发机上查询整机状态、发送运动指令，使用 [HighLevel](./08-sdk-development-guide.md)。在机器人本机读取单个电机的角度、角速度和反馈力矩，使用 [LowLevel](./lowlevel-overview.md)。两套接口都能读取关节角度，区别在于数据从哪里来、怎样找到同一条腿。

## 通信原理对比 {#communication}

<SdkTransport />

**HighLevel** 用 UDP 传送 JSON 消息。默认情况下，机器人在 `8081` 端口接收指令与心跳，开发机在 `8080` 端口接收状态。SDK 将 `leg_joint_info` 中的关节反馈存入缓存。应用调用 [`GetLegAbadJoint()`](./06-02-real-time-sensor-data.md) 时，读取的是最近一次上报的四个髋外展角。

**LowLevel** 使用机器人本机的共享内存。SPLINE 守护进程从 `cmd` 区读取关节目标，并把电机反馈写入 `state` 区。机载程序从状态区[读取关节反馈](./lowlevel-state.md#read)。

图中的箭头表示数据传递方向。指令发送、反馈更新和应用读取各有自己的周期。

## 同一关节的两种读法 {#same-joint}

**两种写法都读取机器人右前腿（FR）的髋外展角。** HighLevel 在关节角数组中定位右前腿，LowLevel 用腿名枚举选择右前腿的状态。

```cpp
// HighLevel · 右前腿 FR
const auto fr_abad = zsibot_exec.GetLegAbadJoint()[1];
```

```cpp
// LowLevel · 右前腿 FR
const auto& fr = spline_data->state.legs[LEG_FRONT_RIGHT];
const auto fr_abad = fr.abad.p;
```

联调时，以机器人自身的朝向区分左右。按[实体腿查找两种读法](./joint-map.md#legs)，再核对关节、单位和采样时间。

## SDK 核心文件与代码联动 {#files}

从 SDK 根目录构建时，CMake 按处理器架构选择静态库，并在 `example/` 下构建两个示例。图中依次标出构建目标、源文件和头文件。两份示例通过同一个 `ZsibotExecutor` 查询关节。

<SdkFiles />

两个示例都包含 [`zsibot_api.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/zsibot_api.h)，其中声明了 `GetLegAbadJoint()`。该头文件引用 [`zsibot_define.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/zsibot_define.h)，定义通信身份 `Role` 和数值类型 `float32_t`。查看[官方示例中的读取代码](./09-official-examples.md#read-abad)。

## LowLevel 字段如何对应到关节 {#fields}

下面从 [`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) 定义的共享内存结构出发，逐层定位到右前腿髋外展关节。

<LowLevelFields />

[查看字段和单位](./lowlevel-interfaces.md) · [读取关节状态](./lowlevel-state.md#read) · [对照关节零位](./lowlevel-zero.md)
