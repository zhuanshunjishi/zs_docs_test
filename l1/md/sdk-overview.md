# SDK 开发概述

<script setup>
import SdkTransport from '../.vitepress/theme/SdkTransport.vue'
</script>

在开发机上，使用 [**HighLevel**](./08-sdk-development-guide.md) 通过 UDP 与机器人通信，查询整机状态或发送运动指令。在机器人运控板上，使用 [**LowLevel**](./lowlevel-overview.md) 从 SPLINE 共享内存中读取单个关节的角度、角速度和反馈力矩。以右前腿的髋外展角为例，使用 HighLevel 时，程序先从 SDK 缓存中获取机器人最近一次上报的四个髋外展角，再按右前腿的索引取值。使用 LowLevel 时，程序先在 `state` 区按腿名定位右前腿，再读取髋外展关节的角度字段 `abad.p`。

<SdkTransport />
