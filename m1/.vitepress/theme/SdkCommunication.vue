<script setup>
import { computed, inject, nextTick, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { lang } = useData()
const edition = inject('m1Edition')
const t = (zh, en) => lang.value === 'en' ? en : zh
const doc = (page, anchor = '') => withBase('/md/' + page + '.html' + (anchor ? '#' + anchor : ''))
const control = '06-02-robot-control'
const connection = '06-01-connection-and-device-info'
const callbacks = '07-callbacks-data-types-and-status-reference'
const camera = '06-05-peripherals-and-camera'
const topics = doc('sensor-data-reading', 'ultra-nv12')
const lowlevel = doc('09-lowlevel', 'session')
const title = computed(() => edition.name + t(' 系统通信拓扑', ' communication topology'))

const access = computed(() => [
  {
    method: 'Wi-Fi AP', via: '192.168.234.1',
    link: doc('04-sdk-quickstart', t('wifi-连接', 'wi-fi-connection')),
  },
  {
    method: t('运控网口', 'Motion host'), via: '192.168.168.168',
    link: doc('04-sdk-quickstart', t('有线连接', 'wired-connection')),
  },
  {
    method: t('导航主机', 'Navigation host'), via: '192.168.168.100',
    link: doc('sensor-data-reading', t('连接机器人并查看话题', 'connect-to-the-robot-and-list-topics')),
  },
])

const directions = {
  both: ['双向通信', 'Bidirectional'],
  out: ['主机发往机器人', 'Host to robot'],
  in: ['机器人发往主机', 'Robot to host'],
}

const routes = computed(() => [
  {
    id: 'primary', title: t('SDK 主通道', 'SDK main channel'),
    link: doc('05-sdk-control-flow-and-task-handling'),
    paths: [
      {
        host: 'SDKClient', detail: 'Connect(ip, port)', link: doc(connection, 'connect'),
        signal: t('握手与设备信息', 'Handshake and device info'), direction: 'both',
        device: t('SDK 连接服务', 'SDK service'), source: t('机型与序列号', 'Model and serial no.'),
      },
      {
        host: 'DogHandler', detail: 'StandUp()', link: doc(control, t('姿态控制', 'posture-control')),
        signal: t('起立请求', 'Stand request'), direction: 'out',
        device: t('运动控制器', 'Motion controller'), source: t('关节电机', 'Joint motors'),
      },
      {
        host: 'IDogControlCallback', detail: 'OnStandUp()', link: doc(callbacks, 'idogcontrolcallback'),
        signal: t('命令应答', 'Command ACK'), direction: 'in',
        device: t('已收到起立请求', 'Stand request received'),
      },
      {
        host: 'IDogDataCallback', detail: 'OnRobotStateData()', link: doc(callbacks, 'robotstate'),
        signal: t('状态上报', 'State report'), direction: 'in',
        device: 'RobotState', source: 'motion_status',
      },
      {
        host: 'SetImuConfig(freq)', detail: 'OnImuData()', link: doc('06-03-data-reporting', 'imu-reporting'),
        signal: t('配置与传感器数据', 'Setup and samples'), direction: 'both',
        device: t('机身 IMU', 'Onboard IMU'), source: t('加速度与角速度', 'Acceleration and angular rate'),
      },
      {
        host: 'ConnectDock(config)', detail: 'OnDockConnectionResult()',
        link: doc('06-04-dock-and-tasks', t('充电桩配对流程', 'pairing-procedure')),
        signal: t('配对请求与结果', 'Pairing and result'), direction: 'both',
        device: t('机身蓝牙 ⇄ 充电桩', 'Bluetooth to dock'), source: t('选配 · 需支持 SDK 配对', 'Optional · requires SDK pairing'),
      },
      {
        host: 'UpdateCameraBitrate(cmd)', detail: 'OnUpdateCameraBitrateAck()', link: doc(camera, 'updatecamerabitrate'),
        signal: t('码率设置与应答', 'Bitrate and ACK'), direction: 'both',
        device: t('相机编码器', 'Camera encoder'), source: 'camera_front / camera_back',
      },
    ],
  },
  {
    id: 'joints', title: t('Lowlevel 关节控制', 'Lowlevel joint control'),
    link: lowlevel,
    paths: [
      {
        host: 'OnLowlevelStateData()', link: doc(callbacks, 'lowlevel-feedback'),
        detail: t('主机接收 · 典型 500 Hz', 'Host receives · 500 Hz typical'),
        signal: 'UDP 8084', direction: 'in',
        device: t('关节与 IMU', 'Joints and IMU'), source: 'LowlevelStateData',
      },
      {
        host: 'JointControl(targets)', link: lowlevel,
        detail: t('主机发送 · 典型 1 kHz', 'Host sends · 1 kHz typical'),
        signal: 'UDP 8083', direction: 'out',
        device: t('关节控制器', 'Joint controller'), source: t('接收关节目标', 'Receives joint targets'),
      },
    ],
  },
  {
    id: 'vision', title: t('图像数据', 'Image data'),
    link: topics,
    paths: [
      {
        host: 'VLC', detail: t('播放', 'Playback'),
        link: doc('video-stream-reading', t('连接与流地址', 'connections-and-stream-urls')),
        signal: 'RTSP 8554', direction: 'in',
        device: t('编码视频', 'Video'), source: '/front · /back',
      },
      {
        host: 'ROS 2', detail: 'Image · NV12', link: topics,
        signal: '/front_stereo_camera/nv12', direction: 'in',
        device: t('前双目', 'Front stereo'), source: 'M1 Ultra',
      },
      {
        host: 'ROS 2', detail: 'Image · NV12', link: topics,
        signal: '/rear_stereo_camera/nv12', direction: 'in',
        device: t('后双目', 'Rear stereo'), source: 'M1 Ultra',
      },
    ],
  },
])

const hardware = computed(() => [
  { name: t('① ② 电源', '① ② Power'), link: '#power-pins', lines: ['48 V · 24 V', t('四针', '4 pins')] },
  { name: t('③ ④ 网口', '③ ④ LAN'), link: '#ethernet-pins', lines: ['24 V · 12 V', t('千兆以太网', 'Gigabit LAN')] },
  { name: t('⑤ 串口', '⑤ Serial'), link: '#serial-pins', lines: ['RS232 · RS485', 'PPS · SBUS'] },
  { name: '⑥ ⑦ USB', link: '#usb-pins', lines: ['USB 3.0 × 2', t('板端接口', 'Board connectors')] },
])

const expanded = ref(false)
const figure = ref(null)
// Keep the inline map in the layout so chapter links still land correctly after a resize.
const surfaces = computed(() => expanded.value ? ['div', 'dialog'] : ['div'])

async function toggleSize() {
  if (expanded.value) {
    figure.value.querySelector('dialog').close()
    return
  }
  expanded.value = true
  await nextTick()
  figure.value?.querySelector('dialog')?.showModal()
}

function followLink(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  if (event.currentTarget.tagName === 'DIALOG' && event.target.closest('a')) event.currentTarget.close()
}
</script>

<template>
  <figure id="m1-topology" ref="figure" class="sdk-comms" :aria-label="title">
    <component
      v-for="surface in surfaces" :key="surface" :is="surface" class="topology"
      :aria-label="surface === 'dialog' ? title : undefined"
      @close="expanded = false" @click="followLink"
    >
      <div class="topbar">
        <strong>{{ title }}</strong>
        <button type="button" :aria-haspopup="surface === 'div' ? 'dialog' : undefined" @click="toggleSize">
          <span aria-hidden="true">{{ surface === 'dialog' ? '×' : '⤢' }}</span>
          {{ surface === 'dialog' ? t('关闭', 'Close') : t('放大查看', 'Enlarge') }}
        </button>
      </div>
      <div class="drawing">
        <div class="physical">
          <div class="station">
            <span class="laptop" aria-hidden="true"><i>&gt;_</i></span>
            <strong>{{ t('开发主机', 'Development host') }}</strong>
            <span>Ubuntu · x86_64 / ARM64</span>
          </div>
          <div class="access">
            <a v-for="item in access" :key="item.method" :href="item.link">
              <span><b>{{ item.method }}</b> <small>{{ item.via }}</small></span>
            </a>
          </div>
          <div class="station">
            <img :src="edition.image" alt="" width="480" height="384">
            <strong>{{ t('机器人本体', 'Robot') }}</strong>
            <span>M1 · M1 Pro · <span class="model">M1 Ultra</span></span>
          </div>
        </div>
        <div class="network">
          <div v-for="group in routes" :key="group.id" class="route-group" :class="group.id">
            <div class="group-heading">
              <a :href="group.link">{{ group.title }}</a>
              <span v-if="group.id === 'primary'">
                {{ t('机器人端', 'Robot port') }} <b>UDP 8082</b> {{ t('或', 'or') }} <b>WebSocket 8081</b>
              </span>
              <span v-else-if="group.id === 'joints'">
                {{ t('主通道申请', 'Main channel') }} <b>EnterLowlevel(request_id)</b> → <b>granted</b>
              </span>
              <span v-else>
                <b>RTSP</b> · {{ t('ROS 2 图像话题', 'ROS 2 image topics') }}
              </span>
            </div>
            <div v-for="route in group.paths" :key="route.signal" class="route">
              <a :href="route.link" class="endpoint host" :aria-label="[route.host, route.signal].join(' · ')">
                <b>{{ route.host }}</b>
                <small>{{ route.detail }}</small>
              </a>
              <div class="signal" :class="route.direction">
                <span class="sr-only">{{ t(...directions[route.direction]) }}</span>
                <span>{{ route.signal }}</span>
                <i aria-hidden="true"></i>
              </div>
              <div class="endpoint robot">
                <b>{{ route.device }}</b>
                <small v-if="route.source">{{ route.source }}</small>
              </div>
            </div>
          </div>
          <div class="extension">
            <a href="#aviation-connector-pinouts">{{ t('机身硬件与扩展接口', 'Onboard hardware and expansion') }}</a>
          </div>
        </div>
        <div class="hardware">
          <a v-for="item in hardware" :key="item.name" :href="item.link" class="port">
            <b>{{ item.name }}</b>
            <small v-for="line in item.lines" :key="line">{{ line }}</small>
          </a>
        </div>
      </div>
    </component>
  </figure>
</template>

<style scoped>
.sdk-comms {
  --wire: color-mix(in oklch, var(--vp-c-text-2) 66%, var(--vp-c-bg));
  --tx: var(--vp-c-brand-1);
  --rx: var(--vp-c-green-1);
  --panel: var(--vp-c-bg);
  --sub: var(--vp-c-text-2);
  max-width: 560px;
  margin: 20px auto;
  container-type: inline-size;
  scroll-margin-top: calc(var(--vp-nav-height) + 16px);
  color: var(--vp-c-text-1);
}
.topology {
  container-type: inline-size;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--panel);
  font-size: 14px;
  line-height: 1.4;
  color: inherit;
}
.sdk-comms .topology a {
  color: inherit;
  text-decoration: none;
  transition: color .18s;
}
.sdk-comms .topology a:hover,
.sdk-comms .topology a:focus-visible,
.sdk-comms .topology button:hover {
  color: var(--tx);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.topology :focus-visible { outline: 2px solid var(--tx); outline-offset: 2px; }
.topology b { font-weight: 600; }
.topology small { display: block; color: var(--sub); font-size: .91em; }
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  background-color: var(--panel);
  border-radius: 12px 12px 0 0;
}
.topbar strong { font-size: 1.15em; }
.topbar button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 9px;
  font-size: .95em;
  font-weight: 550;
  white-space: nowrap;
  color: var(--sub);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.topbar button span { font-size: 1.4em; }
dialog.topology {
  margin: auto;
  padding: 0;
  width: min(1110px, 96vw);
  max-width: 96vw;
  max-height: 94dvh;
  overscroll-behavior: contain;
  font-size: 16px;
}
dialog.topology::backdrop { background: rgb(6 14 32 / 68%); }
dialog .topbar { position: sticky; z-index: 3; top: 0; }
.drawing {
  --gutter: 24px;
  padding: 15px var(--gutter) 17px;
  background-image: radial-gradient(color-mix(in oklch, var(--vp-c-divider) 56%, transparent) .65px, transparent .95px);
  background-size: 16px 16px;
}
.physical {
  position: relative;
  display: grid;
  grid-template-columns: 28% minmax(0, 1fr) 28%;
  text-align: center;
  font-size: .94em;
}
.station {
  position: relative;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 2px;
  padding: 6px 3px 9px;
  border: 1px solid var(--wire);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.station strong { font-size: 1.15em; }
.station .model { white-space: nowrap; }
.station > span:last-child { color: var(--sub); font-size: .93em; }
.station::after {
  position: absolute;
  content: "";
  bottom: -12px;
  width: 1px;
  height: 12px;
  background: var(--wire);
}
.sdk-comms .station img {
  display: block;
  margin: 0;
  height: 5.1em;
  width: 7em;
  object-fit: contain;
  background: transparent;
}
.laptop {
  display: grid;
  place-items: center;
  width: 6.2em;
  height: 5.1em;
  color: var(--tx);
}
.laptop i {
  position: relative;
  padding: .32em;
  width: 4.9em;
  height: 3.2em;
  text-align: left;
  font: 600 1em/1.1 var(--vp-font-family-mono);
  border: .22em solid var(--sub);
  border-radius: .35em;
  background: var(--vp-c-brand-soft);
}
.laptop i::before, .laptop i::after {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: -.55em;
  background: var(--sub);
  width: 128%;
  height: .35em;
  border-radius: 0 0 .45em .45em;
}
.laptop i::after {
  bottom: .6em;
  height: .16em;
  width: 78%;
  background: var(--tx);
}
.access {
  display: grid;
  align-items: center;
  grid-template-rows: repeat(3, 1fr);
}
.access a {
  position: relative;
  display: grid;
  place-items: center;
  isolation: isolate;
  padding-inline: 8px;
}
.access a::before {
  content: "";
  position: absolute;
  inset-inline: 0;
  top: 50%;
  border-top: 1.5px dashed var(--wire);
  z-index: -1;
}
.access a:last-child::before { border-top-style: solid; }
.access a span { padding: 0 8px; background: var(--panel); }
.network {
  --branch: 18px;
  position: relative;
  margin-top: 24px;
}
.network::before, .network::after {
  content: "";
  position: absolute;
  top: -13px;
  width: 14%;
  height: 13px;
  border-top: 1px solid var(--wire);
}
.network::before { left: 0; border-left: 1px solid var(--wire); border-radius: 8px 0 0; }
.network::after { right: 0; border-right: 1px solid var(--wire); border-radius: 0 8px 0 0; }
.route-group {
  padding: 0 var(--branch) 10px;
  border-inline: 1px solid var(--wire);
}
.group-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: .2em .5em;
  padding: 5px 9px;
  margin-bottom: 3px;
  border-radius: 5px;
  background: color-mix(in oklch, var(--tx) 8%, var(--panel));
  font-size: 1em;
}
.sdk-comms .group-heading a { color: var(--tx); font-weight: 680; }
.group-heading span { font-size: .94em; color: var(--sub); }
.group-heading b { color: var(--vp-c-text-1); }
.route {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 3.5px 0;
  line-height: 1.25;
}
.endpoint {
  position: relative;
  max-width: 37%;
  overflow-wrap: anywhere;
}
.endpoint::before, .endpoint::after {
  position: absolute;
  content: "";
  top: 50%;
}
.endpoint::before {
  width: calc(var(--branch) - 6px);
  border-top: 1px solid var(--wire);
}
.endpoint::after {
  width: 7px;
  height: 7px;
  transform: translateY(-50%);
  border: 1.5px solid var(--wire);
  border-radius: 50%;
  background: var(--panel);
}
.host::before { right: calc(100% + 6px); }
.host::after { left: calc(-1 * var(--branch) - 4px); }
.robot::before { left: calc(100% + 6px); }
.robot::after { right: calc(-1 * var(--branch) - 4px); }
.host b { font: 600 .96em/1.25 var(--vp-font-family-mono); }
.robot { text-align: right; }
.endpoint small { margin-top: 2px; }
.signal {
  --flow: var(--sub);
  position: relative;
  flex: 1;
  min-width: 2em;
  padding-inline: 11px;
  color: var(--flow);
  text-align: center;
  font-size: .92em;
  font-weight: 600;
  isolation: isolate;
}
.signal.out { --flow: var(--tx); }
.signal.in { --flow: var(--rx); }
.signal span:not(.sr-only) {
  display: inline-block;
  background: var(--panel);
  padding-inline: 6px;
}
.signal i {
  position: absolute;
  top: 50%;
  inset-inline: 0;
  height: 1.5px;
  background: currentColor;
  z-index: -1;
}
.signal i::before, .signal i::after {
  position: absolute;
  content: "";
  width: 9px;
  height: 9px;
  top: calc(50% - 4.5px);
  background: currentColor;
}
.signal i::before { left: -1px; clip-path: polygon(0 50%, 100% 0, 100% 100%); }
.signal i::after { right: -1px; clip-path: polygon(100% 50%, 0 0, 0 100%); }
.in i::after, .out i::before { display: none; }
.route:is(:hover, :focus-within) .endpoint::after { border-color: var(--tx); background: var(--tx); }
.route:is(:hover, :focus-within) .signal i { box-shadow: 0 0 0 3px color-mix(in oklch, currentColor 12%, transparent); }
.vision .signal { font: 550 .92em/1.3 var(--vp-font-family-mono); overflow-wrap: anywhere; }
.vision { padding-bottom: 0; }
.extension {
  margin-top: 10px;
  position: relative;
  padding-top: 2px;
  text-align: center;
  font-size: .97em;
  font-weight: 650;
}
.extension::before {
  position: absolute;
  content: "";
  top: 50%;
  width: 50%;
  right: 0;
  height: calc(50% + 13px);
  border-top: 1px solid var(--wire);
  border-left: 1px solid var(--wire);
}
.extension::after {
  position: absolute;
  content: "";
  top: -10px;
  right: 0;
  height: calc(50% + 11px);
  border-right: 1px solid var(--wire);
}
.extension a { padding: 0 10px; position: relative; background: var(--panel); }
.hardware {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  position: relative;
  margin-top: 12px;
  text-align: center;
  font-size: .96em;
}
.hardware::before {
  position: absolute;
  content: "";
  top: 0;
  left: 12.5%;
  right: 12.5%;
  height: 1px;
  background-color: var(--wire);
}
.port { position: relative; padding: 17px 3px 0; }
.port::before {
  position: absolute;
  content: "";
  left: 50%;
  top: 0;
  height: 12px;
  width: 1px;
  background: var(--wire);
}
.port small:first-of-type { margin-top: 3px; }
.port b { color: var(--tx); }
@container (min-width: 620px) {
  .vision .signal {
    min-width: max-content;
    padding-inline: 16px;
  }
}
@container (min-width: 960px) {
  .drawing { --gutter: 30px; }
  .access small { display: inline; margin-left: .45em; }
  .endpoint { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 9px; }
  .endpoint small { margin-top: 0; }
  .robot { justify-content: flex-end; }
  .route { min-height: 2.05em; }
  .primary .route:last-child .endpoint { display: block; }
}
@container (max-width: 650px) {
  .drawing { --gutter: 13px; }
  .network { --branch: 12px; }
  .route { gap: 6px; }
  .endpoint { font-size: .95em; }
  .physical { font-size: .87em; }
  .group-heading { justify-content: center; text-align: center; }
}
@container (max-width: 619px) {
  .topbar { padding: 7px 10px; }
  .topbar strong { font-size: 1.05em; }
  .drawing { --gutter: 10px; padding-block: 12px; font-size: 13px; }
  dialog .drawing { font-size: 14px; }
  .network { --branch: 11px; }
  .group-heading { flex-direction: column; align-items: center; padding: 6px; }
  .route {
    display: grid;
    grid-template-columns: minmax(0, 58fr) minmax(0, 42fr);
    gap: 4px 7px;
    padding-block: 8px;
  }
  .host { grid-column: 1; grid-row: 1; }
  .robot { grid-column: 2; grid-row: 1; }
  .signal {
    grid-row: 2;
    grid-column: 1 / -1;
    font-size: .95em;
    padding-inline: 9px;
  }
  .vision .signal i { top: calc(100% + 2px); }
  .vision .signal { letter-spacing: -.018em; }
  .vision .signal span:not(.sr-only) { padding-inline: 0; }
  .endpoint { max-width: none; }
  .station > span:last-child { overflow-wrap: anywhere; }
  .station { padding-inline: 3px; }
  .physical .station strong { font-size: 1.07em; }
  .sdk-comms .station img, .laptop { width: 100%; height: 4.2em; }
  .access a span { padding-inline: 3px; }
  .access a { padding-inline: 6px; }
  .hardware { grid-template-columns: 1fr 1fr; row-gap: 10px; }
  .hardware::before { left: 25%; right: 25%; }
  .hardware::after { position: absolute; content: ""; width: 1px; height: 100%; left: 50%; background: var(--wire); }
  .port:nth-child(n+3) { padding-top: 10px; border-top: 1px solid var(--vp-c-divider); }
  .port:nth-child(n+3)::before { display: none; }
}
@container (max-width: 399px) {
  .route-group:not(.vision) .route {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
  }
  .host, .robot {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 1px .4em;
  }
  .host small, .robot small { margin: 0; }
  .robot { justify-content: flex-end; }
  .vision .endpoint { display: block; }
  .vision .endpoint small { margin: 2px 0 0; }
  .signal { flex: auto; }
  .topbar button { min-height: 36px; }
}
@container (max-width: 299px) {
  .physical { font-size: .83em; }
  .station .laptop { font-size: .9em; }
  .station .model { white-space: normal; }
  .station > span:last-child { font-size: .98em; }
  .vision .signal { font-size: .86em; }
}
@media (max-height: 930px) {
  @container (min-width: 960px) {
    .drawing { padding-block: 10px; }
    .station { padding-block: 3px; }
    .sdk-comms .station img, .laptop { height: 4em; }
    .network { margin-top: 21px; }
    .route-group { padding-bottom: 6px; }
    .vision { padding-bottom: 0; }
    .group-heading { margin-bottom: 1px; padding-block: 3px; }
    .route { min-height: 1.7em; padding-block: 2px; }
    .topbar { padding-block: 5px; }
  }
}
@media (min-width: 1024px) and (max-height: 820px) {
  dialog.topology { font-size: 15px; max-height: 96dvh; }
}
/* Keep the embedded overview compact. The dialog uses the full-size diagram. */
@container (min-width: 500px) {
  .sdk-comms > div.topology { zoom: .78; }
  div.topology .topbar { padding-block: 4px; font-size: 16px; }
  div.topology .drawing { padding-block: 10px; }
  div.topology .station { padding-block: 3px; }
  div.topology .station img, div.topology .laptop { height: 4em; }
  div.topology .route-group { padding-bottom: 6px; }
  div.topology .group-heading { padding-block: 3px; margin-bottom: 2px; }
  div.topology .route { padding-block: 2px; line-height: 1.15; }
  div.topology .endpoint small { margin-top: 0; }
  div.topology .vision .endpoint { display: flex; align-items: baseline; gap: 5px; flex-wrap: wrap; }
  div.topology .vision .robot { justify-content: flex-end; }
}
@media print {
  .topbar button { display: none; }
  .sdk-comms { break-inside: avoid; }
}
</style>
