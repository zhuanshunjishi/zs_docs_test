# 工程目录与核心文件

<script setup>
import LowLevelFields from '../.vitepress/theme/LowLevelFields.vue'
</script>

开源 L1 SDK 提供关节反馈的数据结构和访问接口。本页以右前腿髋外展角为例，说明如何从头文件定位到关节读数。

## SDK 文件 {#sdk}

| SDK 内的路径 | 能查到什么 |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | 腿编号、命令和状态结构、共享内存映射函数 |
| [`docs/zh/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/zh/api_lowlevel.md) | 关节字段的含义、类型与单位 |
| [`include/zsibot_sdk/zsibot_api.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/zsibot_api.h) | HighLevel 执行器和关节查询函数的声明 |
| [`example/sdk_control.cpp`](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp#L246) | HighLevel 的关节数组在程序中如何使用 |

[查看 HighLevel 编译和引用关系](./sdk-overview.md#files)

## 从共享内存找到一个角度 {#trace}

<LowLevelFields />

`spline_data` 是示例中的指针变量。`spline_data_p` 是 SDK 定义的指针类型。箭头 `->` 访问指针所指对象的成员，后续的点号依次取出腿、关节和数值。查看[数据结构与接口说明](./lowlevel-interfaces.md)。
