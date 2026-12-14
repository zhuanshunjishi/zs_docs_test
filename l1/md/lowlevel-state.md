# 关节状态读取

[`lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) 定义了关节反馈在共享内存中的布局。下面以右前腿（FR）为例，说明如何在自己的程序里找到关节读数。接入前先[核对头文件和机载数据源](./lowlevel-setup.md#build)。

<script setup>
import LowLevelFields from '../.vitepress/theme/LowLevelFields.vue'
</script>

## 读取右前腿髋外展角 {#read}

下面的 C++ 片段假设应用已经取得有效的 `spline_data_p` 指针，变量名为 `spline_data`。`LEG_FRONT_RIGHT` 是头文件中定义的右前腿枚举，值为 `0`。

```cpp
const auto& fr = spline_data->state.legs[LEG_FRONT_RIGHT];
const float angle_rad = fr.abad.p;
```

<LowLevelFields />

图中的 `legs[0]` 与代码中的 `legs[LEG_FRONT_RIGHT]` 都指向右前腿。`abad` 表示髋外展关节，`p` 表示当前角度，单位为 rad。其他腿的取值位置见[按腿名读取髋外展角](./joint-map.md#legs)。

## 同一关节的反馈字段 {#logic}

| 访问表达式 | 反馈量 | 单位 |
| --- | --- | --- |
| `fr.abad.p` | 角度 | rad |
| `fr.abad.v` | 角速度 | rad/s |
| `fr.abad.t` | 力矩 | N·m |
| `fr.abad.flags` | 电机状态位 | 位标志 |

## 对照开源定义 {#source}

- [腿部枚举](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L27-L30)定义四条腿的数组下标。
- [关节和腿部状态结构](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L61-L96)定义 `flags`、`p`、`v`、`t` 及各关节槽位。
- [共享内存结构与映射函数](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h#L123-L154)定义 `state` 和 `cmd` 两个区域及访问方式。

读数异常时，参阅[关节反馈排查](./lowlevel-faq.md#readings)。
