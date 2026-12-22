<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'

const props = defineProps({
  group: { type: String, required: true },
  data: { type: Object, required: true },
  asset: { type: Function, required: true },
  repositories: { type: Array, default: () => [] },
})
const { lang } = useData()
const english = computed(() => lang.value === 'en')
const download = computed(() => english.value ? 'Download' : '下载')
const models = computed(() => [...new Set(props.data.models.map(file => file.model))])
const photos = computed(() => new Map(props.data.images.map(image => [image.model, {
  thumbnail: props.asset(image.thumbnail),
  full: props.asset(image.path),
}])))
const selected = ref('')
const files = computed(() => props.data.models.filter(file => !selected.value || file.model === selected.value))

const copied = ref('')
const manual = ref('')
let timer
async function copyClone({ name, tag }) {
  const ref = tag ? ' --branch ' + tag : ''
  const command = 'git clone' + ref + ' https://github.com/zsibot/' + name + '.git'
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
    <div v-if="models.length > 1" class="filters" role="group" :aria-label="english ? 'Filter by model' : '按机型筛选'">
      <button
        v-for="model in ['', ...models]"
        :key="model"
        type="button"
        :data-product-preview="photos.get(model)?.full"
        :aria-pressed="model === selected"
        @click="selected = model"
      >{{ model || (english ? 'All models' : '全部机型') }}</button>
      <span class="count" role="status">{{ files.length }} {{ english ? (files.length === 1 ? 'resource' : 'resources') : '项资料' }}</span>
    </div>
    <div class="resource-list">
      <div v-for="file in files" :key="file.url || file.path" class="resource-row">
        <button
          v-if="photos.has(file.model)"
          type="button"
          class="model model-preview"
          :data-product-preview="photos.get(file.model).full"
          :aria-label="english ? 'Preview ' + file.model : '预览 ' + file.model + ' 产品图'"
        >
          <img :src="photos.get(file.model).thumbnail" alt="" width="40" height="32">
          <span>{{ file.model }}</span>
        </button>
        <span v-else class="model">{{ file.model }}</span>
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

  <div v-else-if="group === 'images'" class="downloads product-images">
    <div v-for="file in data.images" :key="file.path" class="product">
      <a :href="asset(file.path)" target="_blank" rel="noopener noreferrer">
        <img :src="asset(file.thumbnail)" :alt="file.model" width="144" height="106" loading="lazy">
        <strong>{{ file.model }}</strong>
      </a>
      <a :href="asset(file.path)" :download="file.filename" :aria-label="download + ' ' + file.model + ' PNG'">
        {{ download }} · {{ file.size }}
      </a>
    </div>
  </div>
</template>

<style>
:is(.l1-downloads, .l2-downloads) .vp-doc h1 + p {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  font-size: 14px;
}

:is(.l1-downloads, .l2-downloads) .vp-doc table {
  display: table;
  width: 100%;
}

@media (max-width: 600px) {
  :is(.l1-downloads, .l2-downloads) .vp-doc table,
  :is(.l1-downloads, .l2-downloads) .vp-doc tbody,
  :is(.l1-downloads, .l2-downloads) .vp-doc tr,
  :is(.l1-downloads, .l2-downloads) .vp-doc td {
    display: block;
  }

  :is(.l1-downloads, .l2-downloads) .vp-doc thead {
    display: none;
  }

  :is(.l1-downloads, .l2-downloads) .vp-doc td {
    border: 0;
    padding: 4px 12px;
  }

  :is(.l1-downloads, .l2-downloads) .vp-doc tr {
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
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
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

  .resource-row .action {
    grid-column: 2;
    grid-row: 1 / 3;
  }

  .repository input { grid-column: 1 / -1; }
  .product-images { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
