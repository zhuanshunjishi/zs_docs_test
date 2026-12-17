<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { saveSvg } from './save-svg.js'

const props = defineProps({
  title: { type: String, required: true },
  steps: { type: Array, required: true },
  name: { type: String, required: true },
})
const { lang } = useData()
const edition = inject('m1Edition')
const t = (zh, en) => lang.value === 'en' ? en : zh
const failure = ref(false)
const fit = ref(true)

const index = ref(0)
const stage = computed(() => props.steps[index.value])
const playing = ref(false)
const visible = ref(false)
const foreground = ref(true)
const expanded = ref(false)
const root = ref(null)
const running = computed(() => playing.value && foreground.value && (visible.value || expanded.value))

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
  const timer = setTimeout(() => { index.value = (current + 1) % props.steps.length }, remaining)
  onCleanup(() => {
    clearTimeout(timer)
    remaining = Math.max(0, remaining - (performance.now() - started))
  })
})
async function toggleSize() {
  if (expanded.value) return root.value.querySelector('dialog').close()
  fit.value = true
  expanded.value = true
  await nextTick()
  root.value?.querySelector('dialog')?.showModal()
}

async function savePicture(view) {
  failure.value = false
  playing.value = false
  const svg = root.value.querySelector(view + '.map svg')
  try {
    await saveSvg(svg, edition.name + '-' + props.name + '-' + stage.value.id + '-' + lang.value)
  } catch {
    failure.value = true
  }
}
</script>

<template>
  <figure :id="name" ref="root" class="m1-player" :aria-label="title">
    <component v-for="view in expanded ? ['div', 'dialog'] : ['div']" :key="view" :is="view"
      class="map" :data-step="stage.id" :class="{ running, fit }" :aria-label="title" @close="expanded = false">
      <div class="tools" role="group" :aria-label="t('演示控制','Playback controls')">
        <button type="button" @click="playing = !playing"><i aria-hidden="true" :class="playing ? 'pause' : 'play'"></i>{{ playing ? t('暂停','Pause') : t('播放','Play') }}</button>
        <button type="button" :aria-label="t('上一步','Previous step')" :disabled="!index" @click="selectStep(index - 1)">‹</button>
        <select :value="index" :aria-label="t('选择演示步骤','Choose step')" @change="selectStep(Number($event.target.value))">
          <option v-for="(s,n) in steps" :key="s.id" :value="n">{{ n+1 }} / {{ steps.length }}　{{ s.label }}</option>
        </select>
        <button type="button" :aria-label="t('下一步','Next step')" :disabled="index === steps.length-1" @click="selectStep(index + 1)">›</button>
        <button v-if="view === 'dialog'" type="button" class="fit-control" @click="fit = !fit">
          {{ fit ? t('放大阅读', 'Zoom in') : t('完整显示', 'Fit') }}
        </button>
        <button type="button" class="save" :title="t('下载当前步骤图', 'Download current diagram')" @click="savePicture(view)">↓ SVG</button>
        <button type="button" :aria-haspopup="view === 'div' ? 'dialog' : undefined" class="size" @click="toggleSize">{{ view === 'dialog' ? t('× 关闭','× Close') : t('⤢ 放大','⤢ Enlarge') }}</button>
      </div>
      <div class="hint" :aria-live="playing ? 'off' : 'polite'">{{ stage.note }}</div>
      <p v-if="failure" role="alert">{{ t('图像导出失败，请重新加载页面后重试。', 'Unable to export the diagram. Reload and try again.') }}</p>
      <div class="canvas">
        <slot :index="index" :expanded="view === 'dialog'" :select="selectStep" />
      </div>
    </component>
  </figure>
</template>

<style scoped>
.m1-player {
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
.tools { display:flex; flex-wrap:wrap; align-items:center; gap:6px; padding:9px 12px; background:var(--vp-c-bg); border-radius:12px 12px 0 0; }
dialog .tools { position:sticky;top:0;z-index:3; }
.tools :is(button,select) { border-radius:5px; padding:4px 9px; color:inherit; background:var(--vp-c-bg-soft); min-height:31px; font:inherit; cursor:pointer; }
.tools button:first-child {display:flex;align-items:center;gap:5px; background:var(--send); color:var(--vp-c-bg); font-weight:650; }
.play { width: 0; height: 0; border: 6px solid transparent; border-right:0; border-left:9px solid currentColor; }
.pause { width: 9px; height: 11px; border-inline: 3px solid currentColor; }
.tools button[aria-label] { font-size:20px;line-height:1; min-width:31px; }
.tools button:disabled { opacity:.45;cursor:default; }
.tools select { appearance:auto; }
.tools .save { margin-left:auto; }
.tools :is(button,select):is(:hover,:focus-visible) { outline:2px solid var(--send); outline-offset:1px; }
.hint { background:var(--vp-c-brand-soft); padding:6px 13px; display:grid; align-content:center; min-height:3.8em; text-align:left; }
dialog.map {min-width:min(96vw,690px);}
.canvas {overflow:auto;}

.map.running { --play: running; }
@media (prefers-reduced-motion: reduce) { .map.running { --play: paused; } }
.fit-control { display: none; }
@container (max-width: 540px) {
  .tools { gap: 4px; padding: 6px; }
  .tools button, .tools select { min-width: 0; padding: 3px 5px; font-size: 12px; white-space: nowrap; }
  .tools select { flex: 1; }
  dialog:not(.fit) .canvas :deep(svg) { min-width: 760px; }
  .tools .fit-control { display: inline-block; }
}
@container (max-width: 395px) {
  .tools { display: grid; grid-template-columns: auto 32px minmax(0, 1fr) 32px; }
  .tools .fit-control { grid-column: 1 / 3; }
  .tools .save { grid-column: 3; order: 4; }
  .tools .size { grid-column: 4; order: 5; min-width: max-content; justify-self: end; }
  .tools .save { margin-right: 32px; }
  .tools select { width: 100%; }
}
</style>
