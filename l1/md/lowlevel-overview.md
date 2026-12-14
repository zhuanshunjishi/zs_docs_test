# LowLevel 开发概述

<script setup>
import SdkTransport from '../.vitepress/theme/SdkTransport.vue'
</script>

LowLevel 面向关节级开发。以“读取右前腿髋外展角”为例，程序在机器人本机读取 SPLINE 共享内存，先找到右前腿，再取 `abad` 关节的 `p` 字段。这里以标准点足 L1 的只读反馈为例。

## 数据从哪里来 {#source}

<SdkTransport />

机载 SPLINE 守护进程与电机通信，把最新反馈写入 `/spline_shm` 的 `state` 区。Linux 上的文件路径为 `/dev/shm/spline_shm`。开放的 [LowLevel 头文件和接口文档](./downloads.md#lowlevel)给出了数据布局和访问接口。

[厂商头文件](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98)中标注的 1 ms 指 SPLINE 处理电机通信的周期。采样和显示频率由应用程序设置。

## 按任务选择入口 {#start}

| 要完成的任务 | 从这里开始 |
| --- | --- |
| 第一次接触机载共享内存 | [准备 Linux 环境，检查本机的数据源](./lowlevel-setup.md) |
| 顺着源码找到关节角 | [工程文件](./lowlevel-files.md) → [数据结构](./lowlevel-interfaces.md) → [关节编号](./joint-map.md) |
| 定位单个关节的反馈 | [读取右前腿髋外展角](./lowlevel-state.md#read) |
| 比较实机与模型零位 | [关节零位测定与排查](./lowlevel-zero.md) |
| 排查读数缺失或方向异常 | [常见问题](./lowlevel-faq.md) |

如需从开发机发送整机指令或查询电量、模式，参阅 [HighLevel 开发与运行指南](./08-sdk-development-guide.md)。
