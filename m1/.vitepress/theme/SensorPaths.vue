<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const selected = ref(0)
const page = (name, id) => withBase('/md/' + name + '.html#' + id)
const props = defineProps({ routes: Array })
const paths = computed(() => props.routes ?? [
  {
    name: t('机身状态', 'Robot state'), source: t('运控主机', 'Motion host'),
    channel: 'Robot SDK', result: 'OnRobotStateData()', link: page('07-callbacks-data-types-and-status-reference', 'robotstate'),
    check: t('按本机接收时间核对状态时效，分别读取姿态、工作模式、急停和电池字段。',
      'Check arrival time and read posture, operating mode, emergency stops and battery fields.'),
  },
  {
    name: t('雷达与 IMU', 'LiDAR and IMU'), source: t('前后雷达 · 机身 IMU', 'LiDAR and body IMUs'),
    channel: 'ROS 2', result: 'PointCloud2 / Imu', link: '#' + t('激光雷达、imu-和超声波', 'lidar-imu-and-ultrasonic-sensors'),
    check: t('按传感器位置选话题。融合数据时核对坐标系、时间戳和点云字段。', 'Choose the sensor by its location. Verify the frame, timestamp, and point fields before fusion.'),
  },
  {
    name: t('定位与航向', 'RTK'), source: 'LK1220D',
    channel: '/rtk_pvh', result: 'heading / bestnav', link: '#' + t('rtk-定位与航向', 'rtk-positioning-and-heading'),
    check: t('加载 robots_dog_msgs 后检查解算状态，再读取航向和位置。', 'Load robots_dog_msgs and check solution status before reading heading or position.'),
  },
  {
    name: t('相机预览', 'Video'), source: t('前后相机', 'Front and rear cameras'),
    channel: 'RTSP · 8554', result: 'VLC', link: page('video-stream-reading', t('连接与流地址', 'connections-and-stream-urls')),
    check: t('按 Wi-Fi、G20 或网线选择地址。前后流分别使用 /front 和 /back。', 'Pick the Wi-Fi, G20, or Ethernet address. Use /front or /back for the desired camera.'),
  },
  {
    name: t('双目图像', 'Stereo'), source: 'M1 Ultra',
    channel: 'ROS 2 · NV12', result: 'sensor_msgs/msg/Image', link: '#ultra-nv12',
    check: t('先检查 encoding、width、height 和 step，分别核对前后双目输出。', 'Verify encoding, width, height, and step for each stereo stream.'),
  },
])
const path = computed(() => paths.value[selected.value])
</script>

<template>
  <figure class="source-path" id="sensor-paths">
    <div class="options" role="group" :aria-label="t('选择要读取的数据', 'Select a data source')">
      <button v-for="(item, i) in paths" :key="item.name" :aria-pressed="selected === i"
        type="button" @click="selected = i">{{ item.name }}</button>
    </div>
    <div aria-live="polite">
      <div class="route">
        <div><small>{{ t('数据来源', 'Source') }}</small><strong>{{ path.source }}</strong></div>
        <i aria-hidden="true">→</i>
        <div><small>{{ t('通道或话题', 'Channel or topic') }}</small><code>{{ path.channel }}</code></div>
        <i aria-hidden="true">→</i>
        <div><small>{{ t('应用读取', 'Read via') }}</small><a :href="path.link">{{ path.result }}</a></div>
      </div>
      <p>{{ path.check }} <a :href="path.link">{{ t('查看读取方法', 'View instructions') }} ↗</a></p>
    </div>
  </figure>
</template>

<style scoped>
.source-path { margin: 16px 0 24px; padding: 14px; border: 1px solid var(--vp-c-divider); border-radius: 10px; font-size: 14px; }
.options { display: flex; flex-wrap: wrap; gap: 5px; }
.options button { padding: 6px 10px; border-radius: 6px; background: var(--vp-c-bg-soft); }
.options button[aria-pressed=true] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); font-weight: 600; }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.route { display: grid; grid-template-columns: 1fr auto 1fr auto 1.35fr; gap: 8px; align-items: center; padding: 22px 0; }
.route div { display: grid; gap: 6px; min-width: 0; justify-items: center; text-align: center; overflow-wrap: anywhere; }
.route small { color: var(--vp-c-text-2); font-size: 13px; }
.route a { font: 500 13px/1.5 var(--vp-font-family-mono); }
.route i { color: var(--vp-c-green-1); font-style: normal; font-size: 21px; }
.source-path p { margin: 0; padding-top: 10px; border-top: 1px solid var(--vp-c-divider); line-height: 1.65; }
@media (max-width: 540px) {
  .route { grid-template-columns: 1fr; gap: 4px; padding: 14px 0; justify-items: center; }
  .route div { gap: 3px; }
  .route i { transform: rotate(90deg); }
}
</style>
