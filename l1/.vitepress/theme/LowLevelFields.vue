<script setup>
import {useData} from 'vitepress'
const english = useData().lang.value === 'en'
const parts = [
  ['spline_data', 'spline_data_p', '共享内存映射指针', 'Pointer to the mapped data'],
  ['->state', 'spline_state_data_t', 'SPLINE 发布的状态', 'State published by SPLINE'],
  ['.legs[0]', 'leg_state_t', '右前腿 FR · LEG_FRONT_RIGHT', 'Front right (FR) · LEG_FRONT_RIGHT'],
  ['.abad', 'joint_state_t', '髋外展关节', 'Abduction joint'],
  ['.p', 'float', '反馈角度，单位 rad', 'Measured angle in rad'],
]
</script>

<template>
  <figure class="fields" aria-label="spline_data->state.legs[0].abad.p">
    <figcaption><span v-for="([key], index) in parts" :key="key" :style="{'--part':index}">{{ key }}</span></figcaption>
    <div class="step" v-for="([key, type, zh, en], index) in parts" :key="key" :style="{'--part':index}">
      <i aria-hidden="true" />
      <b>{{ key }}</b>
      <span>{{ type }}</span>
      <div>{{ english ? en : zh }}</div>
    </div>
  </figure>
</template>

<style scoped>
.fields {
  --main: #007a6a;
  margin: 20px 0;
  border: 1px solid var(--vp-c-divider); border-radius: 10px; overflow: hidden;
  font: 13px/1.6 var(--vp-font-family-mono);
  container-type:inline-size;
}
:global(.dark .fields) { --main:#56d7bd }
figcaption { padding:14px; background:var(--vp-c-bg-soft); font-size:14px; font-weight:600; overflow-wrap:anywhere }
.step { display:grid; grid-template-columns:20px 1fr 1.45fr 1.7fr; align-items:center; gap:0 8px; margin:0 14px; padding:12px 0; position:relative }
.step i { width:9px; height:9px; border-radius:50%; background:currentColor; margin-left:4px; position:relative; z-index:1 }
.step span { color:var(--vp-c-text-2); overflow-wrap:anywhere }
.step div { font:14px/1.6 var(--vp-font-family-base); overflow-wrap:anywhere }
.step:not(:last-child)::after { content:''; position:absolute; left:8px; top:50%; height:100%; border-left:1px solid var(--vp-c-divider) }
@media screen and (prefers-reduced-motion:no-preference) {
  .step,figcaption span { animation:field-step 10s ease infinite; animation-delay:calc(var(--part)*2s) }
  .step:not(:last-child)::before { content:''; opacity:0; position:absolute; left:6px; height:5px; width:5px; border-radius:50%; background:var(--main); z-index:2; animation:hop 10s linear infinite; animation-delay:calc(var(--part)*2s) }
}
@keyframes hop {
  0%,10% { top:50%; opacity:0 }
  11%,19% { opacity:1 }
  20%,100% { top:145%; opacity:0 }
}
@keyframes field-step {
  0%,17% {color:var(--main)}
  21%,98% {color:var(--vp-c-text-1)}
}
@container (max-width: 555px) {
  .step { grid-template-columns:14px 1fr 1.3fr; margin:0 10px }
  .step div {grid-column:2 / -1}
  .step i {grid-row:1 / 3}
  figcaption {font-size:13px; padding:12px 8px}
}
</style>
