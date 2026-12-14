# 开发环境与部署

在开发机上核对 L1 SDK 的头文件和接口文档，在机器人运控板上检查 SPLINE 共享内存。两个步骤可以分别完成。

## 核对开源 SDK 文件 {#build}

从[下载汇总](./downloads.md#repositories)打开 [Genisom L1 SDK 仓库](https://github.com/zsibot/genisom_L1_sdk/tree/main)。以下路径都从仓库根目录开始。

| 仓库文件 | 用途 |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | 查看腿部编号、状态结构和共享内存函数 |
| [`docs/zh/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | 查阅中文 LowLevel 接口说明 |
| [`docs/en/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | 查阅英文 LowLevel 接口说明 |

仓库的 [`example/`](https://github.com/zsibot/genisom_L1_sdk/tree/main/example) 目录提供 `remote_control.cpp` 和 `sdk_control.cpp` 两个 HighLevel 示例。开发 LowLevel 应用时，在自己的工程中引用 `lowlevel.h`。

## 检查头文件 {#verify}

在装有 G++ 的 Linux 开发机上，进入 SDK 根目录运行以下命令。

```bash
g++ -std=c++20 -x c++ -fsyntax-only include/zsibot_sdk/lowlevel/lowlevel.h
```

命令成功退出表示编译器能解析头文件。`-fsyntax-only` 仅检查语法。项目中可将 SDK 的 `include/` 目录加入头文件搜索路径，然后使用 `#include "zsibot_sdk/lowlevel/lowlevel.h"`。

## 检查运控板上的数据源 {#check}

按[设备连接说明](./05-device-controller-and-app-guide.md)登录机器人运控板，确认使用的头文件与固件匹配。在运控板终端检查共享内存文件和当前账号的读取权限。

```bash
hostname
ls -l /dev/shm/spline_shm
test -r /dev/shm/spline_shm && echo "Readable"
```

`Readable` 表示当前账号可以读取该文件。数据是否在更新，需要结合连续采样判断。文件缺失或权限不足时，参阅[数据源排查](./lowlevel-faq.md#source)。

下一步可按[关节状态读取](./lowlevel-state.md#read)定位右前腿的反馈字段。
