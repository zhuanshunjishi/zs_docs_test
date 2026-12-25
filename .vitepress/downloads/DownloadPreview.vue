<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

const marker = ref(null)
const panel = ref(null)
const preview = ref(null)
const position = ref(null)
let anchor
let timer
let article

function close() {
  clearTimeout(timer)
  anchor?.removeAttribute('aria-describedby')
  anchor = undefined
  preview.value = null
}

function trigger(event) {
  return event.target.closest?.('[data-product-preview], [data-file-preview]')
}

async function show(button) {
  close()
  if (!button.isConnected) return
  anchor = button
  const product = button.dataset.productPreview
  preview.value = {
    image: product || button.dataset.filePreview,
    title: button.dataset.previewTitle || button.textContent.trim(),
  }
  position.value = { visibility: 'hidden' }
  await nextTick()
  if (anchor === button) positionPreview()
}

function positionPreview() {
  if (!anchor || !panel.value) return
  const button = anchor
  const product = button.dataset.productPreview
  const bounds = button.getBoundingClientRect()
  if (!bounds.width || bounds.bottom <= 0 || bounds.top >= innerHeight) return close()
  const group = button.closest('.filters, .resource-row')?.getBoundingClientRect() ?? bounds
  const { width, height } = panel.value.getBoundingClientRect()
  const left = group.left - width - 10
  const right = group.right + 10
  let x = bounds.left + (bounds.width - width) / 2
  let y = group.bottom + 8
  const fitsLeft = left >= 8
  const fitsRight = right + width + 8 <= document.documentElement.clientWidth
  if (fitsLeft || fitsRight) {
    x = fitsLeft && (product || !fitsRight) ? left : right
    y = bounds.top + (bounds.height - height) / 2
  } else if (group.top >= height + 16) {
    y = group.top - height - 8
  }
  position.value = {
    top: Math.max(8, Math.min(y, innerHeight - height - 8)) + 'px',
    left: Math.max(8, Math.min(x, document.documentElement.clientWidth - width - 8)) + 'px',
  }
  button.setAttribute('aria-describedby', 'download-preview')
}

function hover(event) {
  const button = trigger(event)
  if (!button || event.pointerType !== 'mouse' || (event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) return
  close()
  timer = setTimeout(() => {
    if (button.matches(':hover')) show(button)
  }, 200)
}

function leave(event) {
  const button = trigger(event)
  if (!button || (anchor && anchor !== button)) return
  if (event.type === 'pointerout' && button.matches(':focus-visible')) return
  if (!(event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) close()
}

function focus(event) {
  const button = trigger(event)
  if (button?.matches(':focus-visible')) show(button)
}

function click(event) {
  const button = trigger(event)
  if (!button?.dataset.productPreview || (anchor === button && event.pointerType === 'touch')) close()
  else show(button)
}

function escape(event) {
  if (event.key === 'Escape') close()
}

// Only the download page owns these handlers. Links on other pages keep the official theme's behavior.
onMounted(() => {
  article = marker.value.closest('.vp-doc')
  article.addEventListener('pointerover', hover)
  article.addEventListener('pointerout', leave)
  article.addEventListener('focusin', focus)
  article.addEventListener('focusout', leave)
  document.addEventListener('click', click)
  document.addEventListener('keydown', escape)
  window.addEventListener('scroll', positionPreview, true)
  window.addEventListener('resize', positionPreview)
})

onUnmounted(() => {
  close()
  article?.removeEventListener('pointerover', hover)
  article?.removeEventListener('pointerout', leave)
  article?.removeEventListener('focusin', focus)
  article?.removeEventListener('focusout', leave)
  document.removeEventListener('click', click)
  document.removeEventListener('keydown', escape)
  window.removeEventListener('scroll', positionPreview, true)
  window.removeEventListener('resize', positionPreview)
})
</script>

<template>
  <span ref="marker" hidden />
  <Teleport to="body">
    <aside v-if="preview" id="download-preview" ref="panel" role="tooltip" :style="position">
      <strong>{{ preview.title }}</strong>
      <img :key="preview.image" :src="preview.image" :alt="preview.title" @error="close">
    </aside>
  </Teleport>
</template>

<style scoped>
#download-preview {
  position: fixed;
  z-index: 60;
  pointer-events: none;
  width: min(252px, calc(100vw - 20px));
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font: 14px/1.5 var(--vp-font-family-base);
  box-shadow: var(--vp-shadow-3);
}

img {
  display: block;
  width: 100%;
  height: min(169px, 30vh);
  object-fit: contain;
  margin-top: 8px;
  border-radius: 6px;
  padding: 8px;
  background: var(--vp-c-bg-soft);
}
</style>
