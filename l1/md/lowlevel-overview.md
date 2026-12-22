# LowLevel 开发概述与环境准备 {#lowlevel-开发概述}

<script setup>
import LowLevelTransport from '../.vitepress/theme/LowLevelTransport.vue'
</script>

LowLevel 面向关节级开发。以“读取右前腿髋外展角”为例，程序在机器人本机读取 SPLINE 共享内存，先找到右前腿，再取 `abad` 关节的 `p` 字段。这里以标准点足 L1 的只读反馈为例。

## 数据从哪里来 {#source}

<LowLevelTransport />

机载 SPLINE 守护进程与电机通信，把最新反馈写入 `/spline_shm` 的 `state` 区。Linux 上的文件路径为 `/dev/shm/spline_shm`。开放的 [LowLevel 头文件和接口文档](#build)给出了数据布局和访问接口。

[厂商头文件](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L98)中标注的 1 ms 指 SPLINE 处理电机通信的周期。采样和显示频率由应用程序设置。

## 开发环境与部署

在开发机上核对 L1 SDK 的头文件和接口文档，在机器人运控板上检查 SPLINE 共享内存。两个步骤可以分别完成。

### 核对开源 SDK 文件 {#build}

从[下载汇总](./downloads.md#repositories)打开 [Genisom L1 SDK 仓库](https://github.com/zsibot/genisom_L1_sdk/tree/main)。以下路径都从仓库根目录开始。

| 仓库文件 | 用途 |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | 查看腿部编号、状态结构和共享内存函数 |
| [`docs/zh/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | 查阅中文 LowLevel 接口说明 |
| [`docs/en/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | 查阅英文 LowLevel 接口说明 |

仓库的 [`example/`](https://github.com/zsibot/genisom_L1_sdk/tree/main/example) 目录提供 `remote_control.cpp` 和 `sdk_control.cpp` 两个 HighLevel 示例。开发 LowLevel 应用时，在自己的工程中引用 `lowlevel.h`。

### 检查头文件 {#verify}

在装有 G++ 的 Linux 开发机上，进入 SDK 根目录运行以下命令。

```bash
g++ -std=c++20 -x c++ -fsyntax-only include/zsibot_sdk/lowlevel/lowlevel.h
```

命令成功退出表示编译器能解析头文件。`-fsyntax-only` 仅检查语法。项目中可将 SDK 的 `include/` 目录加入头文件搜索路径，然后使用 `#include "zsibot_sdk/lowlevel/lowlevel.h"`。

### 检查运控板上的数据源 {#check}

按[设备连接说明](./05-device-controller-and-app-guide.md)登录机器人运控板，确认使用的头文件与固件匹配。在运控板终端检查共享内存文件和当前账号的读取权限。

```bash
hostname
ls -l /dev/shm/spline_shm
test -r /dev/shm/spline_shm && echo "Readable"
```

`Readable` 表示当前账号可以读取该文件。数据是否在更新，需要结合连续采样判断。文件缺失或权限不足时，参阅[数据源排查](./lowlevel-faq.md#source)。

## 按任务选择入口 {#start}

| 要完成的任务 | 从这里开始 |
| --- | --- |
| 查阅共享内存布局和接口 | [工程目录与核心文件](./lowlevel-files.md) |
| 按实体腿核对索引并读取关节反馈 | [关节编号对照](./joint-map.md#legs) · [读取右前腿髋外展角](./joint-map.md#read) |
| 比较实机与模型零位 | [关节零位测定与排查](./joint-map.md#关节零位测定与排查) |
| 排查共享内存、读数或方向异常 | [常见问题](./lowlevel-faq.md) |

如需从开发机发送整机指令或查询电量、模式，参阅 [HighLevel 开发与运行指南](./08-sdk-development-guide.md)。
