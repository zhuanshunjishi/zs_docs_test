---
pageClass: l2-downloads
---

# 下载汇总

<script setup>
import { ref } from 'vue'
import Downloads from '../.vitepress/theme/Downloads.vue'

const selected = ref('')
</script>

[产品资料](#products) [使用指南](#guides) [机械与结构资料](#drawings) [外观模型与 URDF](#models) [代码仓库](#repositories) [GenisDog](#genisdog)

<Downloads group="filters" v-model="selected" />

## 产品资料 {#products}

<Downloads group="products" v-model="selected" />

## 使用指南 {#guides}

<Downloads group="guides" v-model="selected" />

## 机械与结构资料 {#drawings}

<Downloads group="drawings" v-model="selected" />

## 外观模型与 URDF {#models}

<div v-if="!selected || selected === 'L2'">

> `l2-exterior-model.stp` 显示轮足结构。设计点足版 L2 上装前，请先核对机型和安装孔位。

</div>

<Downloads group="models" v-model="selected" />

## 代码仓库 {#repositories}

<Downloads group="repositories" />

## GenisDog {#genisdog}

L2 和 L2-W 用户可用安卓手机打开 [GenisDog 下载页面](https://p1iscu6mj28.feishu.cn/drive/folder/VlZffrW1il5Capdvy7yc4Sg7nqg?from=from_copylink)。L2-W Ultra 标配的 G12 带屏遥控器已内置应用。安装和激活步骤见[首次使用](./11-first-use.md#安装-genisdog)。
