---
pageClass: l1-downloads
---

# 下载汇总

<script setup>
import { computed, ref } from 'vue'
import Downloads from '../.vitepress/theme/Downloads.vue'

const selected = ref('')
const showMaker = computed(() => !selected.value || selected.value === 'L1 Maker')
const showModels = computed(() => selected.value !== 'L1 Maker')
</script>

<p>
  <a v-if="showMaker" href="#maker">L1 Maker 资料</a>
  <a v-if="showModels" href="#models">模型与技术资料</a>
  <a href="#repositories">代码仓库</a>
</p>

<Downloads group="filters" v-model="selected" />

<div v-if="showMaker">

## L1 Maker 资料 {#maker}

<Downloads group="maker" v-model="selected" />

</div>

<div v-if="showModels">

## 模型与技术资料 {#models}

<Downloads group="models" v-model="selected" />

</div>

## 代码仓库 {#repositories}

点击仓库名在 GitHub 查看文件，或复制克隆命令到终端。使用浏览器下载时，在仓库页选择 **Code → Download ZIP**。

<Downloads group="repositories" />
