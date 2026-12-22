<script setup>
import { computed, nextTick, onMounted, onUnmounted, shallowRef, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'

const props = defineProps({
  pages: { type: Object, required: true },
  modelPreview: Function,
})
const { isDark, lang } = useData()
const route = useRoute()
const base = withBase('/')
const docsRoot = base.slice(0, base.lastIndexOf('/', base.length - 2) + 1)
const product = base.slice(docsRoot.length, -1).replace(/-en$/, '')
const previewId = product + '-link-preview'
const skipTitlePreview = ['l1', 'l2', 'm1'].includes(product)
const imageExtensions = /\.(?:avif|bmp|gif|ico|jpe?g|png|svg|webp)$/i
const attachmentExtensions = /\.(?:7z|csv|docx?|dwg|dxf|gz|pdf|pptx?|rar|stl|step|stp|tar|xlsx?|zip)$/i
const labels = computed(() => lang.value === 'en'
  ? { image: 'Image', file: 'File' }
  : { image: '图片', file: '文件' })

const active = shallowRef(null)
const panel = shallowRef(null)
const position = shallowRef(null)
const failedImage = shallowRef('')
const imageSrc = computed(() => {
  const candidate = active.value
  if (!candidate) return ''
  if (candidate.image) return candidate.image
  if (!candidate.thumbnail) return ''

  const theme = isDark.value ? 'dark' : 'light'
  const extension = candidate.section ? 'webp' : 'jpg'
  return candidate.thumbnail + '-' + theme + '.' + extension
})
const sectionImageStyle = computed(() => {
  const section = active.value?.section
  if (!section) return

  const { columns, rows, index } = section
  return {
    width: columns * 100 + '%',
    height: rows * 100 + '%',
    left: -(index % columns) * 100 + '%',
    top: -Math.floor(index / columns) * 100 + '%',
  }
})

let hoveredLink
let focusedLink
let hoveringPanel = false
let openTimer
let closeTimer

function findLink(target) {
  const link = target instanceof Element ? target.closest('a[href], button[data-product-preview]') : null
  if (!link?.closest('.Layout, .VPLocalSearchBox')) return null
  if (link instanceof HTMLButtonElement) return link
  if (!(link instanceof HTMLAnchorElement)) return null
  if (skipTitlePreview && link.closest('.VPNavBarTitle, .docs-version')) return null
  if (link.closest('.VPSidebar, .VPDocAside, .VPDocAsideOutline, .VPLocalNavOutlineDropdown')) return null

  const href = link.getAttribute('href').trim()
  return href && href !== '#' && ['http:', 'https:', 'mailto:', 'tel:'].includes(link.protocol)
    ? link
    : null
}

function decode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function documentPreview(url, linkTitle) {
  if (!url.pathname.startsWith(docsRoot)) return null

  const [site, ...segments] = url.pathname.slice(docsRoot.length).split('/')
  const { pages } = props
  if (!Object.hasOwn(pages, site)) return null

  const relativePath = decode(segments.join('/')).replace(/\/$/, '').replace(/\.(?:html|md)$/i, '')
  const key = relativePath || 'index'
  if (!Object.hasOwn(pages[site], key)) return null

  const page = pages[site][key]
  const slug = key.split('/').pop()
  const imageRoot = docsRoot + site + '/link-previews/'
  const fragment = decode(url.hash.slice(1))
  if (!fragment) return { title: page.title, topics: page.topics, thumbnail: imageRoot + slug }

  const section = Object.hasOwn(page.anchors, fragment) ? page.anchors[fragment] : null
  const title = section?.title || linkTitle || page.title
  const detail = title === page.title ? '' : page.title
  if (!section) return { title, detail }

  return {
    title,
    detail,
    thumbnail: imageRoot + 'sections/' + slug,
    section: { ...page.sectionGrid, index: section.index },
  }
}

function previewContent(link) {
  if (link.dataset.productPreview) {
    return { title: link.textContent.trim(), image: link.dataset.productPreview, product: true }
  }
  const url = new URL(link.href)
  const linkTitle = [
    link.textContent,
    link.getAttribute('aria-label'),
    link.querySelector('img')?.alt,
    link.title,
  ].map(value => value?.replace(/\s+/g, ' ').trim()).find(Boolean)

  if (url.protocol === 'mailto:' || url.protocol === 'tel:') {
    const address = decode(url.pathname)
    return { title: linkTitle || address, detail: linkTitle === address ? '' : address }
  }
  const model = props.modelPreview?.(url, lang.value)
  if (model) return model

  if (url.origin !== window.location.origin) {
    return { title: linkTitle || url.host, detail: linkTitle && linkTitle !== url.host ? url.host : '' }
  }

  const chapter = documentPreview(url, linkTitle)
  if (chapter) {
    const { previewTitle, previewDetail } = link.dataset
    if (!previewTitle || !previewDetail) return chapter
    // A section with many methods may put a different function at the top of its screenshot.
    const method = previewTitle.split('(')[0]
    if (chapter.title === method) return { ...chapter, title: previewTitle, detail: previewDetail }
    return { title: chapter.title, signature: previewTitle, detail: previewDetail }
  }

  const path = decode(url.pathname)
  const filename = path.split('/').pop()
  if (imageExtensions.test(filename)) {
    return { title: linkTitle || filename, detail: labels.value.image, image: url.href }
  }
  if (link.hasAttribute('download') || attachmentExtensions.test(filename) || path.includes('/downloads/')) {
    return { title: linkTitle || filename, detail: labels.value.file + ' · ' + filename }
  }

  const destination = path + decode(url.hash)
  return { title: linkTitle || destination, detail: linkTitle ? destination : '' }
}

function setDescription(link, enabled) {
  const ids = (link.getAttribute('aria-describedby') ?? '').split(/\s+/)
    .filter(id => id && id !== previewId)
  if (enabled) ids.push(previewId)
  if (ids.length) link.setAttribute('aria-describedby', ids.join(' '))
  else link.removeAttribute('aria-describedby')
}

function closePreview() {
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
  if (active.value) setDescription(active.value.link, false)
  active.value = null
  position.value = null
  hoveringPanel = false
}

function resetPreview() {
  hoveredLink = null
  focusedLink = null
  closePreview()
}

function placePreview() {
  const candidate = active.value
  if (!candidate || !panel.value) return
  const anchor = candidate.link.getBoundingClientRect()
  if (!anchor.width || !anchor.height || anchor.bottom <= 0 || anchor.top >= window.innerHeight) {
    closePreview()
    return
  }
  const gap = 8
  const margin = 12
  const { width, height } = panel.value.getBoundingClientRect()
  const maxLeft = Math.max(margin, document.documentElement.clientWidth - width - margin)
  const maxTop = Math.max(margin, window.innerHeight - height - margin)
  if (candidate.product) {
    // Leave the active row, its download button and the filter strip accessible.
    const row = candidate.link.closest('.resource-row')
    const group = row ?? candidate.link.closest('.filters')
    const area = group?.getBoundingClientRect() ?? anchor
    const left = anchor.left - width - gap
    let x = anchor.left
    let y = area.top - height - gap
    if (row && left >= margin) {
      x = left
      y = anchor.top + (anchor.height - height) / 2
    } else if (y < margin) {
      y = area.bottom + gap
    }
    position.value = {
      left: Math.min(Math.max(x, margin), maxLeft) + 'px',
      top: Math.min(Math.max(y, margin), maxTop) + 'px',
    }
    return
  }
  // Keep neighboring methods or downloads visible while moving down a column.
  const cell = candidate.link.closest('[data-preview-side] td')
  if (candidate.models || cell) {
    const column = cell?.getBoundingClientRect() ?? anchor
    const right = column.right + gap
    const left = column.left - width - gap
    if (right <= maxLeft || left >= margin) {
      const center = (anchor.top + anchor.bottom - height) / 2
      position.value = {
        left: (right <= maxLeft ? right : left) + 'px',
        top: Math.min(Math.max(center, margin), maxTop) + 'px',
      }
      return
    }
  }
  const below = anchor.bottom + gap
  const top = below <= maxTop ? below : anchor.top - height - gap
  position.value = {
    left: Math.min(Math.max(anchor.left, margin), maxLeft) + 'px',
    top: Math.min(Math.max(top, margin), maxTop) + 'px',
  }
}

async function showPreview(link) {
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
  if (active.value?.link === link) return

  closePreview()
  failedImage.value = ''
  const candidate = { link, ...previewContent(link) }
  active.value = candidate
  await nextTick()
  if (active.value !== candidate) return

  placePreview()
  if (active.value === candidate) setDescription(link, true)
}

function scheduleClose() {
  clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    const link = active.value?.link
    if (link && link !== hoveredLink && link !== focusedLink && !hoveringPanel) closePreview()
  }, 160)
}

function enterLink(event) {
  if (event.pointerType !== 'mouse') return

  const link = findLink(event.target)
  if (!link || link === hoveredLink) return
  hoveredLink = link
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
  if (active.value?.link === link) return
  if (active.value?.link !== focusedLink) closePreview()
  openTimer = setTimeout(() => {
    if (hoveredLink === link && link.matches(':hover')) showPreview(link)
  }, 250)
}

function leaveLink(event) {
  if (event.pointerType !== 'mouse' || !hoveredLink) return
  if (!hoveredLink.contains(event.target)) return
  if (event.relatedTarget instanceof Node && hoveredLink.contains(event.relatedTarget)) return

  hoveredLink = null
  clearTimeout(openTimer)
  scheduleClose()
}

function focusLink(event) {
  const link = findLink(event.target)
  if (!link?.matches(':focus-visible')) return
  focusedLink = link
  showPreview(link)
}

function blurLink(event) {
  if (event.target !== focusedLink) return
  focusedLink = null
  scheduleClose()
}

function enterPanel() {
  hoveringPanel = true
  clearTimeout(closeTimer)
}

function leavePanel() {
  hoveringPanel = false
  scheduleClose()
}

function dismissOnEscape(event) {
  if (event.key === 'Escape') resetPreview()
}

function followLink(event) {
  const link = findLink(event.target)
  if (link?.dataset.productPreview) {
    if (active.value?.link === link && event.pointerType === 'touch') resetPreview()
    else showPreview(link)
    return
  }
  if (link || (active.value?.product && !panel.value?.contains(event.target))) resetPreview()
}

function updateOnViewportChange(event) {
  if (event.type === 'scroll' && event.target instanceof Node && panel.value?.contains(event.target)) return
  placePreview()
}

function handleImageError(event) {
  const src = event.currentTarget.getAttribute('src')
  if (src !== imageSrc.value && !active.value?.models?.some(model => model.image === src)) return
  failedImage.value = src
  nextTick(placePreview)
}

const pageEvents = {
  pointerover: enterLink,
  pointerout: leaveLink,
  focusin: focusLink,
  focusout: blurLink,
  click: followLink,
  keydown: dismissOnEscape,
}

watch(() => route.path, resetPreview)
watch(imageSrc, () => nextTick(placePreview))

onMounted(() => {
  for (const [event, listener] of Object.entries(pageEvents)) {
    document.addEventListener(event, listener)
  }
  window.addEventListener('hashchange', resetPreview)
  window.addEventListener('scroll', updateOnViewportChange, true)
  window.addEventListener('resize', updateOnViewportChange)
})

onUnmounted(() => {
  resetPreview()
  for (const [event, listener] of Object.entries(pageEvents)) {
    document.removeEventListener(event, listener)
  }
  window.removeEventListener('hashchange', resetPreview)
  window.removeEventListener('scroll', updateOnViewportChange, true)
  window.removeEventListener('resize', updateOnViewportChange)
})
</script>

<template>
  <Teleport to="body">
    <aside
      v-if="active"
      :id="previewId"
      ref="panel"
      class="link-preview"
      :class="{ 'above-search': active.link.closest('.VPLocalSearchBox'), 'product-preview': active.product }"
      :style="position ?? { visibility: 'hidden' }"
      role="tooltip"
      @pointerenter="enterPanel"
      @pointerleave="leavePanel"
    >
      <p class="preview-title">{{ active.title }}</p>
      <code v-if="active.signature" class="preview-signature">{{ active.signature }}</code>
      <p v-if="active.detail" class="preview-detail">{{ active.detail }}</p>
      <ul v-if="active.topics?.length" class="preview-topics">
        <li v-for="topic in active.topics" :key="topic">{{ topic }}</li>
      </ul>
      <div v-if="active.models && !failedImage" class="model-gallery">
        <figure v-for="model in active.models" :key="model.image">
          <img :src="model.image" alt="" decoding="async" @error="handleImageError">
          <figcaption v-if="active.models.length > 1">{{ model.name }}</figcaption>
        </figure>
      </div>
      <div v-else-if="imageSrc && failedImage !== imageSrc" class="preview-image">
        <img
          :key="imageSrc"
          :class="{ 'preview-image-original': active.image, 'preview-image-sheet': active.section }"
          :style="sectionImageStyle"
          :src="imageSrc"
          :alt="active.product ? active.title : ''"
          decoding="async"
          @error="handleImageError"
        >
      </div>
    </aside>
  </Teleport>
</template>

<style scoped>
.link-preview {
  position: fixed;
  z-index: 80;
  box-sizing: border-box;
  width: min(340px, calc(100vw - 24px));
  max-height: calc(100vh - 24px);
  overflow: auto;
  overscroll-behavior: contain;
  overflow-wrap: anywhere;
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-elv, var(--vp-c-bg));
  color: var(--vp-c-text-1);
  box-shadow: var(--vp-shadow-3);
  line-height: 1.5;
}

.link-preview.above-search {
  z-index: 1100;
}

.link-preview.product-preview {
  width: min(252px, calc(100vw - 24px));
}

.product-preview .preview-image {
  aspect-ratio: 4 / 3;
  background: var(--vp-c-bg-soft);
  border: 0;
  padding: 8px;
}

.preview-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.preview-signature {
  display: block;
  margin: 8px 0;
  padding: 8px 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
  border-radius: 6px;
  font: 500 13px/1.55 var(--vp-font-family-mono);
  overflow-wrap: anywhere;
}

.preview-detail,
.preview-topics {
  margin: 5px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.preview-topics {
  padding-inline-start: 18px;
  list-style: disc;
}

.preview-image {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  width: 100%;
  aspect-ratio: 16 / 9;
  margin-top: 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
}

.preview-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-image .preview-image-original {
  object-fit: contain;
}

.preview-image .preview-image-sheet {
  position: absolute;
  max-width: none;
  object-fit: fill;
}

.model-gallery {
  display: flex;
  gap: 6px;
  margin-top: 10px;
}

.model-gallery figure {
  flex: 1;
  min-width: 0;
  margin: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
}

.model-gallery img {
  display: block;
  width: 100%;
  aspect-ratio: 10 / 7;
  object-fit: contain;
  filter: drop-shadow(0 3px 3px rgb(0 0 0 / 12%));
}

.model-gallery figcaption {
  padding-bottom: 6px;
  text-align: center;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
</style>
