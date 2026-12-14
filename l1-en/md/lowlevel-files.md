# Project Files

<script setup>
import LowLevelFields from '../../l1/.vitepress/theme/LowLevelFields.vue'
</script>

The public L1 SDK defines the joint state layout and access functions. This page traces the front right abduction angle through those definitions.

## SDK files {#sdk}

| File in the SDK | Contents |
| --- | --- |
| [`include/zsibot_sdk/lowlevel/lowlevel.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/lowlevel/lowlevel.h) | Leg indices, command and state structures, shared memory helpers |
| [`docs/en/api_lowlevel.md`](https://github.com/zsibot/genisom_L1_sdk/blob/main/docs/en/api_lowlevel.md) | Field definitions, types and units |
| [`include/zsibot_sdk/zsibot_api.h`](https://github.com/zsibot/genisom_L1_sdk/blob/main/include/zsibot_sdk/zsibot_api.h) | HighLevel executor and joint query declarations |
| [`example/sdk_control.cpp`](https://github.com/zsibot/genisom_L1_sdk/blob/main/example/sdk_control.cpp#L246) | How a HighLevel program reads the joint arrays |

[HighLevel build and header dependencies](./sdk-overview.md#files)

## Trace a joint angle {#trace}

<LowLevelFields />

`spline_data` is the pointer in this example. Its type, `spline_data_p`, comes from the SDK. The `->` operator accesses the object through the pointer. Each subsequent field narrows the result to a leg, a joint and a value. See [Data Structures and API](./lowlevel-interfaces.md).
