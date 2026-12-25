<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { repositoriesFor } from './repositories.js'
import DownloadPreview from './DownloadPreview.vue'

const props = defineProps({
  group: { type: String, required: true },
  data: { type: Object, required: true },
  images: { type: Object, required: true },
  dimensions: String,
})
const { lang } = useData()
const english = computed(() => lang.value === 'en')
const download = computed(() => english.value ? 'Download' : '下载')
const selected = defineModel({ type: String, default: '' })
const models = computed(() => Object.keys(props.images))
const repositories = computed(() => repositoriesFor(props.data.series))

function asset(path) {
  if (path.startsWith('https://')) return path
  if (path.startsWith('release-assets/')) return withBase('/' + path)
  if (path.endsWith('.png')) return props.dimensions
  return withBase('/assets/' + path)
}

function previewFor(file) {
  const image = props.images[file.model]
  if (!image) return
  if (file.url) return image.urdf
  if (file.format === 'PNG') return props.dimensions
  if (file.format !== 'PDF') return image.cad ?? image.photo
}

function previewTitle(file) {
  if (file.filename === 'l1-edu-exterior-model.step') {
    return english.value ? 'L1 EDU · Expansion module' : 'L1 EDU · 上装模型'
  }
  if (file.filename === 'm1-exterior-model.zip') {
    return english.value ? 'M1 · Product illustration' : 'M1 · 产品示意图'
  }
  return file.model + ' · ' + (english.value ? file.en : file.zh)
}

const languages = { zh: '中文', en: 'English' }

function matchesModel(models) {
  return !selected.value || !models.length || models.includes(selected.value)
}

const resources = computed(() => {
  const modelFiles = props.data.models.filter(file => !selected.value || file.model === selected.value)
  const documents = props.data.documents
    .filter(file => matchesModel(file.models))
    .map(file => ({ ...file, versions: file.versions.filter(version => matchesModel(version.models)) }))
    .filter(file => file.versions.length)
  return [...modelFiles, ...documents]
})

const files = computed(() => resources.value
  .filter(file => (file.group ?? 'models') === props.group)
  .map(file => {
    if (!file.versions) return file
    const series = props.data.series + (english.value ? ' series' : ' 系列')
    const model = file.models.length ? selected.value || file.models.join(' / ') : series
    const language = english.value ? 'en' : 'zh'
    const preview = file.versions.find(version => version.language === language) ?? file.versions[0]
    return { ...file, model, path: preview.preview, format: 'PDF' }
  }))

function downloadLabel(file, version) {
  return [download.value, file.model, english.value ? file.en : file.zh, languages[version.language]].join(' ')
}

function pdfSize(file) {
  if (file.versions.length === 1) return file.versions[0].size
  return file.versions.map(version => {
    const scope = !selected.value && version.models.length ? ' (' + version.models.join(' / ') + ')' : ''
    return languages[version.language] + ' ' + version.size + scope
  }).join(' · ')
}

const copied = ref('')
const manual = ref('')
let timer
async function copyClone({ name, tag }) {
  const branch = tag ? ' --branch ' + tag : ''
  const command = 'git clone' + branch + ' https://github.com/zsibot/' + name + '.git'
  clearTimeout(timer)
  copied.value = ''
  manual.value = ''
  try {
    await navigator.clipboard.writeText(command)
    copied.value = name
    timer = setTimeout(() => { copied.value = '' }, 2000)
  } catch {
    manual.value = command
  }
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div v-if="group === 'filters'" class="downloads">
    <DownloadPreview />
    <div v-if="models.length > 1" class="filters" role="group" :aria-label="english ? 'Filter by model' : '按机型筛选'">
      <button
        v-for="model in ['', ...models]"
        :key="model"
        type="button"
        :data-product-preview="images[model]?.photo"
        :aria-pressed="model === selected"
        @click="selected = model"
      >{{ model || (english ? 'All models' : '全部机型') }}</button>
      <span class="count" role="status">{{ resources.length }} {{ english ? (resources.length === 1 ? 'resource' : 'resources') : '项资料' }}</span>
    </div>
  </div>

  <div v-else-if="group !== 'repositories'" class="downloads">
    <div class="resource-list">
      <div v-for="file in files" :key="file.url || file.path" class="resource-row" :class="{ document: file.versions }">
        <button
          v-if="images[file.model]"
          type="button"
          class="model model-preview"
          :data-product-preview="images[file.model].photo"
          :aria-label="english ? 'Preview ' + file.model : '预览 ' + file.model + ' 产品图'"
        >
          <img :src="images[file.model].photo" alt="" width="40" height="32">
          <span>{{ file.model }}</span>
        </button>
        <span v-else class="model">{{ file.model }}</span>
        <div class="resource-info">
          <a
            v-if="file.format === 'PDF'"
            :href="asset(file.path)"
            target="_blank"
            rel="noopener noreferrer"
            class="pdf-title"
            :aria-label="[english ? 'Preview' : '预览', file.model, english ? file.en : file.zh, 'PDF'].join(' ')"
          >{{ english ? file.en : file.zh }}<span class="preview-icon" aria-hidden="true">↗</span></a>
          <strong v-else>{{ english ? file.en : file.zh }}</strong>
          <span v-if="file.versions">PDF · {{ pdfSize(file) }}</span>
          <span v-else-if="file.url">{{ english ? 'Includes mesh files' : '含配套网格文件' }}</span>
          <span v-else>{{ file.format }} · {{ file.size }}</span>
        </div>
        <div v-if="file.versions" class="pdf-actions">
          <a
            v-for="version in file.versions"
            :key="version.filename"
            class="action"
            :href="asset(version.path)"
            :download="version.filename"
            :aria-label="downloadLabel(file, version)"
          ><span class="vpi-arrow-down" aria-hidden="true" />{{ languages[version.language] }}</a>
        </div>
        <a
          v-else-if="file.url"
          class="action vp-external-link-icon"
          :data-file-preview="previewFor(file)"
          :data-preview-title="previewTitle(file)"
          :href="file.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="english ? 'View ' + file.model + ' URDF on GitHub' : '在 GitHub 查看 ' + file.model + ' URDF'"
        >GitHub</a>
        <a
          v-else
          class="action"
          :href="asset(file.path)"
          :data-file-preview="previewFor(file)"
          :data-preview-title="previewTitle(file)"
          :download="file.filename"
          :aria-label="[download, file.model, english ? file.en : file.zh, file.format].join(' ')"
        ><span class="vpi-arrow-down" aria-hidden="true" />{{ download }}</a>
      </div>
    </div>
  </div>

  <div v-else class="downloads resource-list">
    <div v-for="repo in repositories" :key="repo.name" class="resource-row repository">
      <div class="resource-info">
        <a :href="'https://github.com/zsibot/' + repo.name + (repo.tag ? '/tree/' + repo.tag : '')" target="_blank" rel="noopener noreferrer" class="vp-external-link-icon">{{ repo.title }}</a>
        <span>{{ english ? repo.en : repo.zh }}</span>
      </div>
      <button
        type="button"
        class="action"
        :aria-label="english ? 'Copy clone command for ' + repo.title : '复制 ' + repo.title + ' 的克隆命令'"
        @click="copyClone(repo)"
      >
        <span aria-live="polite">{{ copied === repo.name ? (english ? 'Copied' : '已复制') : (english ? 'Copy command' : '复制克隆命令') }}</span>
      </button>
      <input
        v-if="manual.endsWith('/' + repo.name + '.git')"
        :aria-label="english ? 'Select and copy the clone command' : '选中并复制克隆命令'"
        :value="manual"
        readonly
        @focus="$event.target.select()"
      >
    </div>
  </div>
</template>

<style>
:is(.l1-downloads, .l2-downloads, .m1-downloads) .vp-doc h1 + p {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  font-size: 14px;
}

/* Keep the full title and the model selector accessible in split-screen reviews. */
@media (min-width: 768px) and (max-width: 1120px) {
  :is(.l1-downloads, .l2-downloads, .m1-downloads) .VPNavBar .VPNavBarSearch {
    padding-left: 10px;
  }

  :is(.l1-downloads, .l2-downloads, .m1-downloads) .VPNavBarMenu :is(.VPNavBarMenuLink, .docs-version) {
    padding-inline: 6px;
    font-size: 13px;
  }

  :is(.l1-downloads, .l2-downloads, .m1-downloads) .VPNavBarSearch .DocSearch-Button .DocSearch-Button-Keys {
    display: none;
  }
}

@media (min-width: 768px) and (max-width: 959px) {
  :is(.l1-downloads, .l2-downloads, .m1-downloads) .VPNavBar .wrapper {
    padding-inline: 16px;
  }

  :is(.l1-downloads, .l2-downloads, .m1-downloads) .VPNavBarTitle .title {
    font-size: 14px;
    line-height: 16px;
  }
}

@media (min-width: 768px) and (max-width: 879px) {
  :is(.l1-downloads, .l2-downloads, .m1-downloads) .VPNavBarSearch .DocSearch-Button .DocSearch-Button-Placeholder {
    display: none;
  }
}
</style>

<style scoped>
.downloads {
  margin: 16px 0;
  font-size: 14px;
  line-height: 1.5;
}

.filters, .action, .resource-row {
  display: flex;
  align-items: center;
}

.filters {
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.filters button, .downloads .action {
  padding: 6px 11px;
  min-height: 34px;
  border-radius: 6px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
}

.filters button[aria-pressed="true"] {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.count {
  color: var(--vp-c-text-2);
  margin-left: auto;
  font-size: 13px;
}

.resource-list {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}

.resource-row {
  gap: 12px;
  padding: 13px 16px;
}

.resource-row + .resource-row {
  border-top: 1px solid var(--vp-c-divider);
}

.model {
  flex: 0 0 auto;
  min-width: 68px;
  font-weight: 600;
}

.model-preview {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 134px;
  text-align: left;
  color: var(--vp-c-text-1);
  border-radius: 5px;
}

.model-preview img {
  width: 40px;
  height: 32px;
  margin: 0;
  object-fit: contain;
}

.document .model-preview img {
  object-fit: cover;
}

.model-preview:is(:hover, :focus-visible, [aria-describedby]) {
  color: var(--vp-c-brand-1);
}

.model-preview:focus-visible,
.filters button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.resource-info {
  flex: 1;
  min-width: 0;
}

.resource-info > span {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 13px;
  margin-top: 2px;
}

.downloads .action {
  gap: 5px;
  justify-content: center;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  flex-shrink: 0;
}

.filters button[aria-pressed="false"]:hover,
.downloads .action:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.document .model {
  flex-basis: 134px;
}

.downloads .pdf-title {
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.pdf-title .preview-icon {
  margin-inline-start: 5px;
  font-size: 0.85em;
  color: var(--vp-c-text-3);
}

.pdf-title:is(:hover, :focus-visible),
.pdf-title:is(:hover, :focus-visible) .preview-icon {
  color: var(--vp-c-brand-1);
}

.pdf-actions {
  display: flex;
  gap: 6px;
}

.repository {
  flex-wrap: wrap;
}

.repository input {
  width: 100%;
  padding: 8px;
  font: 13px var(--vp-font-family-mono);
  background: var(--vp-c-bg-soft);
  border-radius: 5px;
}

@media (max-width: 600px) {
  .filters button, .downloads .action {
    font-size: 13px;
    padding: 7px 9px;
  }

  .resource-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 8px;
    padding: 12px;
  }

  .model {
    font-size: 12px;
    color: var(--vp-c-text-2);
  }

  .model-preview {
    min-width: 0;
    justify-self: start;
    gap: 6px;
    min-height: 32px;
  }

  .model-preview img {
    width: 34px;
    height: 26px;
  }

  .resource-row > .action {
    grid-column: 2;
    grid-row: 1 / 3;
  }

  .document {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .pdf-actions .action {
    min-height: 38px;
    padding-inline: 13px;
  }

  .repository input { grid-column: 1 / -1; }
}
</style>
