<script setup>
import Resources from '../../../.vitepress/theme/Downloads.vue'
import { data } from './downloads.data.js'
import { asset } from './model-previews.js'

defineProps({ group: { type: String, required: true } })
const repositories = [
  {
    name: 'genisom_robot_sdk',
    title: 'Genisom Robot SDK v1.0.1',
    tag: 'v1.0.1',
    zh: '克隆 v1.0.1 标签，获取同一版本的头文件、动态库和示例。',
    en: 'Clone tag v1.0.1 to get matching headers, shared libraries, and examples.',
  },
  {
    name: 'genisom_docs',
    title: 'Genisom Docs',
    zh: '智身开发文档的原稿、配图和站点配置。',
    en: 'Documentation source files, illustrations, and site configuration.',
  },
]
</script>

<template>
  <Resources :group="group" :data="data" :asset="asset" :repositories="repositories" />
</template>
