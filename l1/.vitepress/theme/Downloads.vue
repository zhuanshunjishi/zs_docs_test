<script setup>
import { withBase } from 'vitepress'
import Downloads from '../../../.vitepress/theme/Downloads.vue'
import dimensionsImage from '../../assets/images/dimensions/zsl-1-dimensions.png'
import { data } from './downloads.data.js'

defineProps({ group: { type: String, required: true } })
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
    zh: 'L1、L1-W、L1 EDU 和 L1-W EDU 的 URDF 描述文件及配套网格。',
    en: 'URDF files and meshes for L1, L1-W, L1 EDU, and L1-W EDU.',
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
</script>

<template>
  <Downloads :group="group" :data="data" :asset="asset" :repositories="repositories" />
</template>
