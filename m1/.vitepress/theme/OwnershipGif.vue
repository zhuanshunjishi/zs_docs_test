<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps({
  light: { type: String, required: true },
  dark: { type: String, required: true },
  diagram: { type: String, required: true },
  alt: { type: String, required: true },
  steps: { type: Number, required: true },
  height: { type: Number, required: true },
})

const { isDark, lang } = useData()
const edition = inject('m1Edition')
const en = computed(() => lang.value === 'en')
const source = computed(() => isDark.value ? props.dark : props.light)
const step = ref(0)
const still = ref('')
const canStep = ref(false)
let cachedGif
const dialog = ref(null)
const enlarged = ref(false)
const fit = ref(false)

function enlarge() {
  fit.value = true
  enlarged.value = true
  dialog.value.showModal()
}

const downloadName = computed(() =>
  edition.name + '-' + props.diagram + '-' + (en.value ? 'en' : 'zh') + (isDark.value ? '-dark' : '') + '.gif'
)

async function readGif(url) {
  if (cachedGif?.url === url) return cachedGif.data
  const response = await fetch(url)
  if (!response.ok) throw new Error('GIF unavailable')
  const data = await response.arrayBuffer()
  if (url === source.value && step.value) cachedGif = { url, data }
  return data
}

onMounted(() => {
  canStep.value = typeof window.ImageDecoder === 'function'
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) step.value = 1
})

// Each step has the same frame count. Its final frame holds the completed highlight.
watch([source, step], async ([url, index], _, onCleanup) => {
  if (!index) {
    cachedGif = undefined
    still.value = ''
    return
  }
  let canceled = false
  let decoder
  let frame
  onCleanup(() => { canceled = true })
  try {
    if (canStep.value) {
      decoder = new ImageDecoder({ data: await readGif(url), type: 'image/gif' })
      await decoder.tracks.ready
      const frames = decoder.tracks.selectedTrack.frameCount
      if (canceled) return
      if (!frames || frames % props.steps !== 0) throw new Error('Unexpected frame count')
      frame = (await decoder.decode({ frameIndex: frames / props.steps * index - 1 })).image
    } else {
      const image = new Image()
      image.src = url
      await image.decode()
      frame = image
    }
    if (canceled) return
    const canvas = document.createElement('canvas')
    canvas.width = frame.displayWidth ?? frame.naturalWidth
    canvas.height = frame.displayHeight ?? frame.naturalHeight
    canvas.getContext('2d').drawImage(frame, 0, 0)
    still.value = canvas.toDataURL()
  } catch {
    if (canceled) return
    if (canStep.value) {
      canStep.value = false
      if (index !== 1) {
        step.value = 1
        return
      }
    }
    step.value = 0
  } finally {
    frame?.close?.()
    decoder?.close()
  }
})
</script>

<template>
  <figure class="ownership-gif">
    <button
      type="button" class="diagram" :aria-label="en ? 'Enlarge diagram' : '放大查看动图'"
      @click="enlarge"
    >
      <img loading="lazy" :src="still || source" :alt="alt" width="1440" :height="height" />
    </button>
    <figcaption>
      <select v-model.number="step" :aria-label="en ? 'Playback or step' : '播放或定格到指定步骤'">
        <option :value="0">{{ en ? 'Auto play' : '自动播放' }}</option>
        <option v-for="n in (canStep ? steps : 1)" :key="n" :value="n">
          {{ canStep ? (en ? 'Step ' + n : '定格第 ' + n + ' 步') : (en ? 'Still image' : '静态查看') }}
        </option>
      </select>
      <button v-if="canStep && step" type="button" :disabled="step === 1" @click="step--">{{ en ? 'Previous' : '上一步' }}</button>
      <button v-if="canStep && step" type="button" :disabled="step === steps" @click="step++">{{ en ? 'Next' : '下一步' }}</button>
      <button type="button" class="enlarge" @click="enlarge">{{ en ? 'Enlarge' : '放大' }}</button>
      <a :href="source" :download="downloadName">{{ en ? 'Download GIF' : '下载 GIF' }}</a>
    </figcaption>
    <dialog ref="dialog" :aria-label="alt" @close="enlarged = false" @click.self="dialog.close()">
      <div class="viewer" :class="{ fit }" :style="{ '--ratio': 1440 / height }">
        <div class="toolbar">
          <div v-if="canStep" class="frame-controls">
            <button type="button" @click="step = step ? 0 : 1">{{ step ? (en ? 'Auto play' : '自动播放') : (en ? 'Step through' : '逐步查看') }}</button>
            <template v-if="step">
              <button type="button" :disabled="step === 1" @click="step--">{{ en ? 'Previous' : '上一步' }}</button>
              <span aria-live="polite">{{ step }} / {{ steps }}</span>
              <button type="button" :disabled="step === steps" @click="step++">{{ en ? 'Next' : '下一步' }}</button>
            </template>
          </div>
          <button type="button" @click="fit = !fit">
            {{ fit ? (en ? 'Zoom in' : '放大阅读') : (en ? 'Fit to window' : '完整显示') }}
          </button>
          <button type="button" autofocus @click="dialog.close()">{{ en ? 'Close' : '关闭' }} ×</button>
        </div>
        <div class="scroll">
          <img v-if="enlarged" :src="still || source" :alt="alt" width="1440" :height="height" />
        </div>
      </div>
    </dialog>
  </figure>
</template>

<style scoped>
.ownership-gif {
  width: 100%;
  max-width: 560px;
  margin: 22px auto;
}
.ownership-gif#command-flow { max-width: 480px; }
.diagram { display: block; width: 100%; cursor: zoom-in; }
.ownership-gif img { display: block; width: 100%; height: auto; margin: 0; background: transparent; }
.ownership-gif figcaption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.ownership-gif button, .ownership-gif select { font: inherit; color: inherit; }
.ownership-gif select {
  appearance: auto;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  padding: 5px 8px;
  cursor: pointer;
}
.ownership-gif button:hover { color: var(--vp-c-brand-1); }
.ownership-gif button:disabled { color: var(--vp-c-text-3); cursor: default; }
.ownership-gif :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.enlarge { margin-left: auto; }
dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  max-width: 96vw;
  max-height: 95dvh;
}
dialog::backdrop { background: rgb(7 13 25 / 65%); }
.viewer { display: flex; flex-direction: column; width: min(95vw, 1160px); max-height: 94dvh; padding: 10px 16px 14px; }
.toolbar, .frame-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
.toolbar { justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
.toolbar button { min-height: 30px; }
.frame-controls span { color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }
.scroll { overflow: auto; max-height: calc(95dvh - 66px); }
.scroll img { min-width: 720px; }
.viewer.fit { width: min(95vw, calc((95dvh - 76px) * var(--ratio) + 32px)); }
.viewer.fit img { min-width: 0; }
@media (max-width: 600px) {
  .ownership-gif figcaption { gap: 6px 10px; font-size: 12px; }
  .ownership-gif select { padding: 5px 3px; }
  .viewer { padding-inline: 9px; }
}
</style>
