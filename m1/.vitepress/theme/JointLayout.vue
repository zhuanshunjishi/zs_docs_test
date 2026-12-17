<script setup>
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
// Coordinates refer to BASE_LINK. Line anchors are fixed to the source revision of the diagram.
const source = 'https://github.com/zsibot/genisom_model/blob/4b288f7693e80d78b281001fb5125fb9cbc42106/genisom_m1/urdf/genisom_m1.urdf'
const legs = [
  { prefix: 'FBL', label: ['左前', 'Front left'], lines: [730, 841, 970, 1059] },
  { prefix: 'FAR', label: ['右前', 'Front right'], lines: [313, 424, 553, 642] },
  { prefix: 'RBL', label: ['左后', 'Rear left'], lines: [1564, 1675, 1804, 1893] },
  { prefix: 'RAR', label: ['右后', 'Rear right'], lines: [1147, 1258, 1387, 1476] },
]
const joints = [
  ['ABAD', '髋外展', 'Abduction', 'X'],
  ['HIP', '髋屈伸', 'Hip', 'Y'],
  ['KNEE', '膝关节', 'Knee', 'Y'],
  ['FOOT', '轮端', 'Wheel', 'Y'],
]
const selected = ref(0)
const leg = computed(() => legs[selected.value])
</script>

<template>
  <figure id="m1-joints" class="joint-map">
    <div class="plan" role="group" :aria-label="t('轮足 M1 俯视图，选择支腿', 'Wheeled M1, top view. Select a leg')">
      <svg viewBox="0 0 320 290" aria-hidden="true">
        <path class="body" d="M138 42H182L201 63V225L186 244H134L119 225V63Z" />
        <rect x="131" y="84" width="58" height="118" rx="8" class="hatch" />
        <path d="M142 96V193M178 96V193M133 73H187M133 214H187" class="line" />
        <path class="axis" d="M160 144V100M154 107L160 100L166 107M160 144H117M125 138L117 144L125 150" />
        <text x="173" y="122">X</text><text x="130" y="159">Y</text>
        <text x="160" y="23">{{ t('前', 'Front') }}</text>
        <text x="160" y="270">{{ t('后', 'Rear') }}</text>
        <g v-for="(side, i) in legs" :key="side.prefix" :class="{ selected: i === selected }"
          :transform="'translate(' + (i % 2 ? 202 : 118) + ' ' + (i < 2 ? 71 : 215) + ') scale(' + (i % 2 ? 1 : -1) + ' 1)'">
          <path d="M0 0H16L30 13H42" class="strut" />
          <circle r="9" class="hub" />
          <rect x="37" y="-12" width="15" height="51" rx="6" class="tire" />
          <path d="M39 -4H50M39 7H50M39 18H50M39 29H50" class="tread" />
        </g>
      </svg>
      <button v-for="(item,i) in legs" :key="item.prefix" type="button"
        :class="[i % 2 ? 'right' : 'left', i < 2 ? 'front' : 'rear']"
        :aria-pressed="i === selected" @click="selected = i">
        {{ t(...item.label) }}<b>{{ item.prefix }}</b>
      </button>
    </div>
    <div class="names" aria-live="polite">
      <strong>{{ t(...leg.label) }} · {{ leg.prefix }}</strong>
      <div v-for="([part, zh, en, axis], i) in joints" :key="part">
        <span>{{ t(zh, en) }} · {{ axis }} {{ t('轴', 'axis') }}</span>
        <a :href="source + '#L' + (leg.lines[i] - 1)" target="_blank" rel="noopener noreferrer"
          class="vp-external-link-icon">{{ leg.prefix }}_{{ part }}_JOINT</a>
      </div>
    </div>
    <figcaption>
      {{ t('选择支腿后，点击关节名查看 URDF 的局部转轴定义。确认实机名称时用', 'Select a leg, then open a joint to see its local axis in the URDF. For live names, read') }}
      <code>GetLowlevelMetadata()</code>{{ t('。', '.') }}
    </figcaption>
  </figure>
</template>

<style scoped>
.joint-map {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  align-items: center;
  gap: 14px 24px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  margin: 20px 0;
}
.plan { position: relative; max-width: 360px; width: 100%; margin: auto; }
.plan svg { width: 100%; display: block; }
.body, .hub { fill: var(--vp-c-bg-soft); stroke: var(--vp-c-text-2); stroke-width: 1.6; }
.hatch { fill: var(--vp-c-brand-soft); }
.line, .axis, .strut, .tread { fill: none; stroke: var(--vp-c-text-3); stroke-width: 2; }
.axis { stroke: var(--vp-c-brand-1); }
.strut { stroke-width: 10; stroke-linejoin: round; }
.tire { fill: var(--vp-c-text-2); }
.tread { stroke: var(--vp-c-bg-soft); }
.selected .strut, .selected .hub { stroke: var(--vp-c-brand-1); }
.selected .tire, .selected .hub, .plan text { fill: var(--vp-c-brand-1); }
.plan text { text-anchor: middle; font-size: 14px; font-weight: 600; }
button {
  position: absolute;
  min-height: 45px;
  padding: 3px 4px;
  width: 22%;
  font: 500 12px/1.45 var(--vp-font-family-base);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
button b { display: block; font: 600 14px/1.4 var(--vp-font-family-mono); }
button[aria-pressed="true"] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); border-color: currentColor; }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.front { top: 26%; transform: translateY(-50%); }
.rear { top: 78%; transform: translateY(-50%); }
.left { left: -3.5%; }
.right { right: -3.5%; }
.names { min-width: 0; }
.names div { display: grid; gap: 2px; padding: 6px 0; border-bottom: 1px solid var(--vp-c-divider); }
.names span, figcaption { font-size: 13px; line-height: 1.6; color: var(--vp-c-text-2); }
.names a { font: 500 13px/1.5 var(--vp-font-family-mono); overflow-wrap: anywhere; }
figcaption { grid-column: 1 / -1; }
@media (max-width: 670px) {
  .joint-map { grid-template-columns: 1fr; }
  .names div { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
}
</style>
