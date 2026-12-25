---
pageClass: m1-downloads
---

# 下载汇总

<script setup>
import { ref } from 'vue'
import Downloads from '../.vitepress/theme/Downloads.vue'

const selected = ref('')
</script>

[产品资料](#products) [使用指南](#guides) [模型与技术资料](#models) [代码仓库](#repositories)

<Downloads group="filters" v-model="selected" />

## 产品资料 {#products}

<Downloads group="products" v-model="selected" />

## 使用指南 {#guides}

<Downloads group="guides" v-model="selected" />

## 模型与技术资料 {#models}

<div v-if="!selected || selected === 'M1'">

设计上装时，先核对外形尺寸、安装空间和负载条件，再用 STP 外观模型检查装配间隙。接口位置见[扩展仓](./03-system-components-and-hardware-interfaces.md#扩展仓)。

</div>

<Downloads group="models" v-model="selected" />

## 代码仓库 {#repositories}

<Downloads group="repositories" />
