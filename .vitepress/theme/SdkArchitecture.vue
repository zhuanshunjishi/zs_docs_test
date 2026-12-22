<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'

defineProps({
  model: { type: String, required: true },
  image: { type: String, required: true },
  host: { type: String, required: true },
  application: { type: String, required: true },
  label: { type: String, required: true },
})
const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh

const editions = [
  { tag: 'v0.2.3', x: 0, split: false },
  { tag: 'v1.0.1', x: 500, split: true },
]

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
</script>

<template>
  <figure id="sdk-migration-flow" class="sdk-architecture">
    <svg class="tree" viewBox="0 0 1000 730" role="img" :aria-label="model + t(' SDK 架构与数据流对比', ' SDK architecture and data flow')">
      <title>{{ model + t(' SDK 架构与数据流对比', ' SDK architecture and data flow') }}</title>
      <desc>{{ description }}</desc>
      <path class="divider" d="M500 128 V590" />
      <rect class="terminal" x="340" y="20" width="320" height="68" rx="14" />
      <text class="terminal-label" x="500" y="42">{{ host }}</text>
      <text class="terminal-sub" x="500" y="68">{{ application }}</text>

      <g v-for="v in editions" :key="v.tag" :class="{ modern: v.split }" :transform="'translate(' + v.x + ' 0)'">
        <text class="tag" :x="v.split ? 344 : 156" y="61">{{ v.tag }}</text>
        <path class="edge" :d="v.split ? 'M35 88 V102 Q35 114 47 114 H238 Q250 114 250 126 V150' : 'M465 88 V102 Q465 114 453 114 H262 Q250 114 250 126 V150'" />
        <path class="tip" d="M243 142 H257 L250 154 Z" />
        <g class="client">
          <rect class="box" x="121" y="155" width="258" height="61" rx="12" />
          <text class="type" x="250" y="186">SDKClient</text>
        </g>
        <g v-if="v.split">
          <path class="edge" d="M162 216 V228 Q162 240 150 240 H72 Q60 240 60 252 V376 M294 216 V266" />
          <rect class="background" x="180" y="228" width="228" height="28" />
          <text class="method" x="294" y="241">GetDogHandler()</text>
          <path class="tip" d="M287 263 H301 L294 274 Z" />
          <rect class="box handler" x="177" y="275" width="234" height="56" rx="11" />
          <text class="type" x="294" y="303">DogHandler</text>
          <path class="edge" d="M294 331 V355 H168 Q156 355 156 367 V376 M294 355 H420 Q432 355 432 367 V376 M248 355 V376 M340 355 V376" />
        </g>
        <g v-else>
          <path class="edge" d="M250 216 V355 H97 Q85 355 85 367 V376 M250 355 H403 Q415 355 415 367 V376 M195 355 V376 M305 355 V376" />
          <rect class="background" x="160" y="269" width="180" height="34" />
          <text class="method" x="250" y="286">{{ t('直接调用', 'Direct calls') }}</text>
        </g>
        <g v-for="(labels, n) in modules.slice(0, v.split ? 5 : 4)" :key="n"
          :class="['module', { low: n === 4 }]" :transform="'translate(' + (v.split ? [60,156,248,340,432][n] : 85 + n*110) + ' 0)'">
          <path class="tip" d="M-6 372 H6 L0 382 Z" />
          <rect class="box" :x="v.split ? -40 : -46" y="383" :width="v.split ? 80 : 92" height="70" rx="10" />
          <text y="405">{{ v.split && n === 1 ? t('高层','Motion') : labels[0] }}</text>
          <text y="431">{{ v.split && n === 1 ? t('控制','control') : labels[1] }}</text>
          <path v-if="n !== 4" class="edge" d="M0 453 V483" />
        </g>
        <g :transform="v.split ? 'translate(-65 0)' : undefined">
          <path class="edge" :d="v.split ? 'M125 483 H405 M250 483 V507' : 'M85 483 H415 M250 483 V507'" />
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
      <path class="edge joint" d="M682 668 H893 Q905 668 905 656 V578" />
      <path class="edge joint target" d="M933 575 V681 Q933 693 921 693 H686" />
      <path class="tip joint" d="M898 585 H912 L905 574 Z" />
      <path class="tip target" d="M694 686 V700 L682 693 Z" />
      <rect class="terminal" x="318" y="649" width="364" height="61" rx="13"/>
      <image :href="image" x="349" y="652" width="80" height="56"/>
      <text class="terminal-label" x="537" y="680">{{ label }}</text>
    </svg>
  </figure>
</template>

<style scoped>
.sdk-architecture {
  --send: var(--vp-c-brand-1);
  --report: var(--vp-c-green-1);
  --wire: var(--vp-c-text-3);
  margin: 18px auto 24px;
  scroll-margin-top: calc(var(--vp-nav-height) + 18px);
  overflow-x: auto;
}
.tree {
  display:block;
  width: 100%;
  min-width: 600px;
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
</style>
