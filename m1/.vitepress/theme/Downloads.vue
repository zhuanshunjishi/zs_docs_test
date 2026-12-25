<script setup>
import Downloads from '../../../.vitepress/downloads/Downloads.vue'
import { data } from './downloads.data.js'
import m1Photo from '../../../pages/assets/m1-preview.webp'
import m1Urdf from '../../../.vitepress/downloads/images/m1-urdf.png'
import m1ProPhoto from '../../../.vitepress/downloads/images/m1-pro.png'
import m1UltraPhoto from '../../../.vitepress/downloads/images/m1-ultra.png'
import dimensions from '../../assets/product/m1-dimensions.png'

defineProps({ group: { type: String, required: true } })
const selected = defineModel({ type: String, default: '' })
const images = {
  'M1': { photo: m1Photo, urdf: m1Urdf },
  'M1 Pro': { photo: m1ProPhoto },
  'M1 Ultra': { photo: m1UltraPhoto },
}
</script>

<template>
  <Downloads v-model="selected" :group="group" :data="data" :images="images" :dimensions="dimensions" />
</template>
