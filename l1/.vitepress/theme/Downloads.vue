<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import dimensionsImage from '../../assets/images/dimensions/zsl-1-dimensions.png'
import { data } from './downloads.data.js'

defineProps({ group: { type: String, required: true } })
const { lang } = useData()
const english = computed(() => lang.value === 'en')
const download = computed(() => english.value ? 'Download' : '下载')
const models = [...new Set(data.models.map(file => file.model))]
const selected = ref('')
const files = computed(() => data.models.filter(file => !selected.value || file.model === selected.value))
const repositories = [
  {
    name: 'genisom_L1_sdk',
    title: 'L1 SDK',
    zh: 'HighLevel 接口、静态库和两个官方示例，以及 LowLevel 头文件和接口文档。',
    en: 'HighLevel API, static libraries and two official examples, plus the LowLevel header and API reference.',
  },
  {
    name: 'genisom_model',
    title: 'Genisom Model',
    zh: 'L1 和 L1-W 的 URDF 描述文件及配套网格模型。',
    en: 'URDF descriptions and matching meshes for the L1 and L1-W.',
  },
  {
    name: 'genisom_roamerx_open',
    title: 'RoamerX Open',
    zh: '智航 Open，为 L1 EDU 和 L1-W EDU 提供建图、定位和导航。',
    en: 'Mapping, localization, and navigation for L1 EDU and L1-W EDU.',
  },
  {
    name: 'genisom_docs',
    title: 'Genisom Docs',
    zh: '智身官方文档源文件、图片与站点配置。',
    en: 'Source files, images, and site configuration for Genisom documentation.',
  },
]

function asset(path) {
  return path.startsWith('images/dimensions/') ? dimensionsImage : withBase('/assets/' + path)
}

const copied = ref('')
const manual = ref('')
let timer
async function copyClone(name) {
  const command = 'git clone https://github.com/zsibot/' + name + '.git'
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
  <div v-if="group === 'models'" class="downloads">
    <div class="filters" role="group" :aria-label="english ? 'Filter by model' : '按机型筛选'">
      <button
        v-for="model in ['', ...models]"
        :key="model"
        type="button"
        :aria-pressed="model === selected"
        @click="selected = model"
      >{{ model || (english ? 'All models' : '全部机型') }}</button>
      <span class="count" role="status">{{ files.length }} {{ english ? (files.length === 1 ? 'resource' : 'resources') : '项资料' }}</span>
    </div>
    <div class="resource-list">
      <div v-for="file in files" :key="file.url || file.path" class="resource-row">
        <span class="model">{{ file.model }}</span>
        <div class="resource-info">
          <strong>{{ english ? file.en : file.zh }}</strong>
          <span v-if="file.url">{{ english ? 'Includes mesh files' : '含配套网格文件' }}</span>
          <span v-else>{{ file.format }} · {{ file.size }}</span>
        </div>
        <a
          v-if="file.url"
          class="action vp-external-link-icon"
          :href="file.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="english ? 'View ' + file.model + ' URDF on GitHub' : '在 GitHub 查看 ' + file.model + ' URDF'"
        >GitHub</a>
        <a
          v-else
          class="action"
          :href="asset(file.path)"
          :download="file.filename"
          :aria-label="[download, file.model, english ? file.en : file.zh, file.format].join(' ')"
        ><span class="vpi-arrow-down" aria-hidden="true" />{{ download }}</a>
      </div>
    </div>
  </div>

  <div v-else-if="group === 'repositories'" class="downloads resource-list">
    <div v-for="repo in repositories" :key="repo.name" class="resource-row repository">
      <div class="resource-info">
        <a :href="'https://github.com/zsibot/' + repo.name" target="_blank" rel="noopener noreferrer" class="vp-external-link-icon">{{ repo.title }}</a>
        <span>{{ english ? repo.en : repo.zh }}</span>
      </div>
      <button
        type="button"
        class="action"
        :aria-label="english ? 'Copy clone command for ' + repo.title : '复制 ' + repo.title + ' 的克隆命令'"
        @click="copyClone(repo.name)"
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

  <div v-else-if="group === 'images'" class="downloads product-images">
    <div v-for="file in data.images" :key="file.path" class="product">
      <a :href="asset(file.path)" target="_blank" rel="noopener noreferrer">
        <img :src="asset(file.thumbnail)" :alt="file.model" width="144" height="106">
        <strong>{{ file.model }}</strong>
      </a>
      <a :href="asset(file.path)" :download="file.filename" :aria-label="download + ' ' + file.model + ' PNG'">
        {{ download }} · {{ file.size }}
      </a>
    </div>
  </div>
</template>

<style>
.l1-downloads .vp-doc h1 + p {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  font-size: 14px;
}

.l1-downloads .vp-doc table {
  display: table;
  width: 100%;
}

@media (max-width: 600px) {
  .l1-downloads .vp-doc table,
  .l1-downloads .vp-doc tbody,
  .l1-downloads .vp-doc tr,
  .l1-downloads .vp-doc td {
    display: block;
  }

  .l1-downloads .vp-doc thead {
    display: none;
  }

  .l1-downloads .vp-doc td {
    border: 0;
    padding: 4px 12px;
  }

  .l1-downloads .vp-doc tr {
    padding-block: 8px;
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
  flex: 0 0 68px;
  font-weight: 600;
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

.product-images {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  text-align: center;
}

.product img {
  width: 100%;
  height: 106px;
  object-fit: contain;
  margin-bottom: 8px;
}

.product a {
  display: block;
  text-decoration: none;
}

.product a:first-child {
  color: var(--vp-c-text-1);
}

.product a + a {
  font-size: 13px;
  margin-top: 4px;
}

.product a:hover {
  text-decoration: underline;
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

  .resource-row .action {
    grid-column: 2;
    grid-row: 1 / 3;
  }

  .repository input { grid-column: 1 / -1; }
  .product-images { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
