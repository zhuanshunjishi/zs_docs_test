<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import robot from '../../../pages/assets/l2-preview.webp'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh

const editions = [
  { tag: 'v0.2.3', x: 0, split: false },
  { tag: 'v1.0.1', x: 500, split: true },
]

const steps = computed(() => [
  { id: 'entry', label: t('应用接入', 'Application'), note: t('两个版本都通过 SDKClient 连接机器人并查询设备信息。', 'Both versions use SDKClient for the connection and device information.') },
  { id: 'branch', label: t('功能分工', 'API structure'), note: t('新版把四足业务交给 DogHandler，连接与会话恢复由 SDKClient 管理。', 'DogHandler handles quadruped functions. SDKClient manages connections and session recovery.') },
  { id: 'send', label: t('指令下发', 'Commands'), note: t('两版的常规控制指令都经主通道发往 L2。', 'Both versions send regular commands to L2 over the main channel.') },
  { id: 'receive', label: t('数据回传', 'Feedback'), note: t('机器人通过主通道回传命令应答、状态和传感器数据。', 'The main channel carries acknowledgments, state reports and sensor data back to the application.') },
  { id: 'joint', label: t('关节通道', 'Joint channel'), note: t('v1.0.1 关节会话获准后，主机先核对 8084 首帧，再向机器人 8083 发送目标。', 'After admission, check the first frame on host UDP 8084 before sending targets to robot UDP 8083.') },
])

const modules = computed(() => [
  [t('连接', 'Session'), t('管理', 'control')],
  [t('运动', 'Motion'), t('任务', 'tasks')],
  [t('传感器', 'Sensor'), t('数据', 'data')],
  [t('外设', 'Device'), t('管理', 'I/O')],
  [t('低层', 'Joint'), t('控制', 'control')],
])

const description = computed(() => t(
  'v0.2.3 由 SDKClient 直接提供四足业务，v1.0.1 由 DogHandler 提供四足业务。主通道选用 UDP 8082 或 WebSocket 8081。新版另有 UDP 8083 关节目标和 UDP 8084 关节反馈。',
  'SDKClient handles quadruped functions directly in v0.2.3. DogHandler handles them in v1.0.1. Both use UDP 8082 or WebSocket 8081. The new version adds UDP 8083 for joint targets and UDP 8084 for feedback.'
))

const index = ref(0)
const stage = computed(() => steps.value[index.value])
const playing = ref(false)
const visible = ref(false)
const foreground = ref(true)
const expanded = ref(false)
const root = ref(null)
const running = computed(() => playing.value && foreground.value && (visible.value || expanded.value))
const title = computed(() => t('L2 SDK 架构与数据流对比', 'L2 SDK architecture and data flow'))
let observer
let preference
function selectStep(n) {
  playing.value = false
  index.value = n
}
function motionChanged() {
  if (preference.matches) playing.value = false
}
function visibilityChanged() {
  foreground.value = !document.hidden
}
onMounted(() => {
  visibilityChanged()
  preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  playing.value = !preference.matches
  preference.addEventListener('change', motionChanged)
  document.addEventListener('visibilitychange', visibilityChanged)
  observer = new IntersectionObserver(([entry]) => { visible.value = entry.isIntersecting })
  observer.observe(root.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  preference?.removeEventListener('change', motionChanged)
  document.removeEventListener('visibilitychange', visibilityChanged)
})
const duration = 3800
let remaining = duration
watch([index, running], ([current, active], [previous], onCleanup) => {
  if (current !== previous) remaining = duration
  if (!active) return
  const started = performance.now()
  const timer = setTimeout(() => { index.value = (current + 1) % steps.value.length }, remaining)
  onCleanup(() => {
    clearTimeout(timer)
    remaining = Math.max(0, remaining - (performance.now() - started))
  })
})
async function toggleSize() {
  if (expanded.value) return root.value.querySelector('dialog').close()
  expanded.value = true
  await nextTick()
  root.value?.querySelector('dialog')?.showModal()
}
</script>

<template>
  <figure id="sdk-migration-flow" ref="root" class="migration" :aria-label="title">
    <component v-for="view in expanded ? ['div','dialog'] : ['div']" :key="view" :is="view"
      class="map" :data-step="stage.id" :class="{ running }" :aria-label="title" @close="expanded = false">
      <div class="tools" role="group" :aria-label="t('演示控制','Playback controls')">
        <button type="button" @click="playing = !playing"><i aria-hidden="true" :class="playing ? 'pause' : 'play'"></i>{{ playing ? t('暂停','Pause') : t('播放','Play') }}</button>
        <button type="button" :aria-label="t('上一步','Previous step')" :disabled="!index" @click="selectStep(index - 1)">‹</button>
        <select :value="index" :aria-label="t('选择演示步骤','Choose step')" @change="selectStep(Number($event.target.value))">
          <option v-for="(s,n) in steps" :key="s.id" :value="n">{{ n+1 }} / {{ steps.length }}　{{ s.label }}</option>
        </select>
        <button type="button" :aria-label="t('下一步','Next step')" :disabled="index === steps.length-1" @click="selectStep(index + 1)">›</button>
        <button type="button" :aria-haspopup="view === 'div' ? 'dialog' : undefined" class="size" @click="toggleSize">{{ view === 'dialog' ? t('× 关闭','× Close') : t('⤢ 放大','⤢ Enlarge') }}</button>
      </div>
      <div class="hint" :aria-live="playing ? 'off' : 'polite'">{{ stage.note }}</div>
      <div class="canvas">
        <svg class="tree" viewBox="0 0 1000 730" role="img" :aria-label="title">
          <title>{{ title }}</title>
          <desc>{{ description }}</desc>
          <path class="divider" d="M500 128 V590" />
          <rect class="terminal" x="340" y="20" width="320" height="68" rx="14" />
          <text class="terminal-label" x="500" y="42">{{ t('用户应用程序', 'User application') }}</text>
          <text class="terminal-sub" x="500" y="68">{{ t('C++ / ROS 2 封装', 'C++ / ROS 2 wrapper') }}</text>

          <g v-for="v in editions" :key="v.tag" :class="{ modern: v.split }" :transform="'translate(' + v.x + ' 0)'">
            <text class="tag" :x="v.split ? 344 : 156" y="61">{{ v.tag }}</text>
            <path class="edge entry" :d="v.split ? 'M35 88 V102 Q35 114 47 114 H238 Q250 114 250 126 V150' : 'M465 88 V102 Q465 114 453 114 H262 Q250 114 250 126 V150'" />
            <path class="tip" d="M243 142 H257 L250 154 Z" />
            <g class="client">
              <rect class="box" x="121" y="155" width="258" height="61" rx="12" />
              <text class="type" x="250" y="186">SDKClient</text>
            </g>
            <g v-if="v.split">
              <path class="edge branch" d="M162 216 V228 Q162 240 150 240 H72 Q60 240 60 252 V376 M294 216 V266" />
              <rect class="background" x="180" y="228" width="228" height="28" />
              <text class="method" x="294" y="241">GetDogHandler()</text>
              <path class="tip" d="M287 263 H301 L294 274 Z" />
              <rect class="box handler" x="177" y="275" width="234" height="56" rx="11" />
              <text class="type" x="294" y="303">DogHandler</text>
              <path class="edge branch" d="M294 331 V355 H168 Q156 355 156 367 V376 M294 355 H420 Q432 355 432 367 V376 M248 355 V376 M340 355 V376" />
            </g>
            <g v-else>
              <path class="edge branch" d="M250 216 V355 H97 Q85 355 85 367 V376 M250 355 H403 Q415 355 415 367 V376 M195 355 V376 M305 355 V376" />
              <rect class="background" x="160" y="269" width="180" height="34" />
              <text class="method" x="250" y="286">{{ t('直接调用', 'Direct calls') }}</text>
            </g>
            <g v-for="(labels, n) in modules.slice(0, v.split ? 5 : 4)" :key="n"
              :class="['module', { low: n === 4, motion: n === 1, sensors: n === 2 }]" :transform="'translate(' + (v.split ? [60,156,248,340,432][n] : 85 + n*110) + ' 0)'">
              <path class="tip" d="M-6 372 H6 L0 382 Z" />
              <rect class="box" :x="v.split ? -40 : -46" y="383" :width="v.split ? 80 : 92" height="70" rx="10" />
              <text y="405">{{ v.split && n === 1 ? t('高层','Motion') : labels[0] }}</text>
              <text y="431">{{ v.split && n === 1 ? t('控制','control') : labels[1] }}</text>
              <path v-if="n !== 4" class="edge bus" d="M0 453 V483" />
            </g>
            <g :transform="v.split ? 'translate(-65 0)' : undefined">
              <path class="edge bus" :d="v.split ? 'M125 483 H405 M250 483 V507' : 'M85 483 H415 M250 483 V507'" />
              <rect class="box port" x="93" y="507" width="314" height="68" rx="11" />
              <text class="port-name" x="250" y="529">{{ t('SDK 主通道','SDK main channel') }}</text>
              <text class="port-text" x="250" y="555">UDP 8082 {{ t('或','or') }} WebSocket 8081</text>
            </g>
          </g>
          <path class="edge joint" d="M932 453 V474 Q932 483 922 483 H919 V507" />
          <rect class="box low-port" x="857" y="507" width="124" height="68" rx="11" />
          <text class="low-label" x="919" y="529">↑ UDP 8084</text>
          <text class="low-label" x="919" y="555">↓ UDP 8083</text>

          <path class="edge sent" d="M237 575 V610 Q237 622 249 622 H361 Q373 622 373 634 V647 M672 575 V585 Q672 597 660 597 H553 Q541 597 541 609 V647"/>
          <path class="edge received" d="M399 648 V608 Q399 596 387 596 H275 Q263 596 263 584 V575 M567 648 V629 Q567 617 579 617 H686 Q698 617 698 605 V575"/>
          <path class="tip sent" d="M366 640 H380 L373 652 Z M534 640 H548 L541 652 Z"/>
          <path class="tip received" d="M256 585 H270 L263 574 Z M691 585 H705 L698 574 Z"/>
          <path class="edge joint feedback" d="M682 668 H893 Q905 668 905 656 V578" />
          <path class="edge joint target" d="M933 575 V681 Q933 693 921 693 H686" />
          <path class="tip joint" d="M898 585 H912 L905 574 Z" />
          <path class="tip target" d="M694 686 V700 L682 693 Z" />
          <rect class="terminal" x="318" y="649" width="364" height="61" rx="13"/>
          <image :href="robot" x="349" y="652" width="80" height="56"/>
          <text class="terminal-label" x="537" y="680">{{ t('L2 系列机器人','L2 series robot') }}</text>
        </svg>
      </div>
    </component>
  </figure>
</template>

<style scoped>
.migration {
  --send: var(--vp-c-brand-1);
  --report: var(--vp-c-green-1);
  --wire: var(--vp-c-text-3);
  margin: 18px auto;
  scroll-margin-top: 84px;
}
.map {
  container-type: inline-size;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.35;
  text-align: center;
}
dialog.map { width: min(1140px,96vw,calc((96dvh - 118px) * 1.368)); max-width: 96vw; max-height: 96dvh; margin: auto; padding: 0; font-size: 16px; }
dialog::backdrop { background: rgb(9 14 30 / 65%); }
.tools { display:flex; align-items:center; gap:6px; padding:9px 12px; background:var(--vp-c-bg); border-radius:12px 12px 0 0; }
dialog .tools { position:sticky;top:0;z-index:3; }
.tools :is(button,select) { border-radius:5px; padding:4px 9px; color:inherit; background:var(--vp-c-bg-soft); min-height:31px; font:inherit; cursor:pointer; }
.tools button:first-child {display:flex;align-items:center;gap:5px; background:var(--send); color:var(--vp-c-bg); font-weight:650; }
.play { width: 0; height: 0; border: 6px solid transparent; border-right:0; border-left:9px solid currentColor; }
.pause { width: 9px; height: 11px; border-inline: 3px solid currentColor; }
.tools button[aria-label] { font-size:20px;line-height:1; min-width:31px; }
.tools button:disabled { opacity:.45;cursor:default; }
.tools select { appearance:auto; }
.tools .size { margin-left:auto; }
.tools :is(button,select):is(:hover,:focus-visible) { outline:2px solid var(--send); outline-offset:1px; }
.hint { background:var(--vp-c-brand-soft); padding:6px 13px; display:grid; align-content:center; min-height:3.8em; text-align:left; }
dialog.map {min-width:min(96vw,690px);}
.canvas {overflow:auto;}
.tree {
  display:block;
  width:100%;
  text-anchor:middle;
  dominant-baseline:central;
  font-size:21px;
  font-weight:600;
  fill:var(--vp-c-text-1);
}
.terminal {fill:#183855;}
.terminal-label {fill:#f5f9ff;font-size:24px;font-weight:650;}
.terminal-sub {fill:#d2e2f2;font-size:18px;}
.tag {font-size:29px;font-weight:700;}
.modern .tag,.modern .type,.method {fill:var(--send);}
.method {font:600 20px var(--vp-font-family-mono);}
.box {fill:var(--vp-c-bg-soft);stroke:var(--vp-c-divider);stroke-width:1.8;}
.client .box,.handler {fill:var(--vp-c-brand-soft);stroke:var(--send);}
.background {fill:var(--vp-c-bg);}
.type {font-size:25px;font-weight:680;}
.module text {font-size:20px;}
.tree:lang(en) .module text {font-size:17px;}
.low .box,.low-port {fill:var(--vp-c-green-soft);stroke:var(--report);}
.low text,.low-label {fill:var(--report);}
.port-name {font-size:21px;}
.port-text,.low-label {font-size:18px;}
.port-text {fill:var(--vp-c-text-2);}
.edge,.divider {fill:none;stroke:var(--wire);stroke-width:2.1;stroke-linejoin:round;}
.divider {stroke:var(--vp-c-divider);stroke-dasharray:5 8;}
.tip {fill:var(--wire);}
.edge.sent,.edge.target {stroke:var(--send);}
.tip.sent,.tip.target {fill:var(--send);}
.edge.received,.edge.joint:not(.target) {stroke:var(--report);}
.tip.received,.tip.joint {fill:var(--report);}
[data-step="entry"] .entry,[data-step="branch"] .branch,
[data-step="send"] .sent,[data-step="receive"] .received,
[data-step="joint"] .edge.joint {
  stroke-width:3.6;
  stroke-dasharray:10 7;
  animation:flow .9s linear infinite;
  animation-play-state:var(--play,paused);
}
[data-step="entry"] .entry,[data-step="branch"] .branch {stroke:var(--send);}
[data-step="entry"] .client .box,[data-step="branch"] .handler,
[data-step="send"] .port,[data-step="receive"] .port {
  stroke:var(--send);
  stroke-width:3;
  fill:var(--vp-c-brand-soft);
}
[data-step="receive"] .port {stroke:var(--report);fill:var(--vp-c-green-soft);}
[data-step="joint"] .low-port,[data-step="joint"] .low .box {stroke-width:3;}

[data-step="send"] .motion .box {stroke:var(--send);fill:var(--vp-c-brand-soft);}
[data-step="receive"] .sensors .box {stroke:var(--report);fill:var(--vp-c-green-soft);}
[data-step="send"] .motion .bus,
[data-step="receive"] .sensors .bus {
  stroke-width:3;
  stroke-dasharray:7 5;
  animation:flow 1s linear infinite;
  animation-play-state:var(--play,paused);
}
[data-step="send"] .motion .bus {stroke:var(--send);}
[data-step="receive"] .sensors .bus {stroke:var(--report);animation-direction:reverse;}
.map.running {--play:running;}
@keyframes flow {to {stroke-dashoffset:-34;}}
@media (prefers-reduced-motion:reduce){.map.running {--play:paused;}}
@container(max-width:540px){
  .tools{gap:3px;padding:6px;}
  .tools button,.tools select{min-width:0;padding:3px 5px;font-size:12px;white-space:nowrap;}
  dialog .tree{min-width:720px;}
}
</style>
