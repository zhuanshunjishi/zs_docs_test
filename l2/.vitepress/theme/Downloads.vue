<script setup>
import Downloads from '../../../.vitepress/downloads/Downloads.vue'
import { data } from './downloads.data.js'
import l2Photo from '../../assets/product/l2.png'
import l2Urdf from '../../../.vitepress/downloads/images/genisom_l2.png'
import l2Cad from '../../../.vitepress/downloads/images/l2-cad.webp'
import l2WPhoto from '../../assets/product/l2-w.png'
import l2WUrdf from '../../../.vitepress/downloads/images/genisom_l2_w.png'
import l2WUltraPhoto from '../../assets/product/l2-w-ultra.png'
import l2WUltraUrdf from '../../../.vitepress/downloads/images/genisom_l2_w_ultra.png'
import l2WUltraCad from '../../../.vitepress/downloads/images/l2-w-ultra-cad.webp'

defineProps({ group: { type: String, required: true } })
const selected = defineModel({ type: String, default: '' })
const images = {
  'L2': { photo: l2Photo, urdf: l2Urdf, cad: l2Cad },
  'L2-W': { photo: l2WPhoto, urdf: l2WUrdf },
  'L2-W Ultra': { photo: l2WUltraPhoto, urdf: l2WUltraUrdf, cad: l2WUltraCad },
}
</script>

<template>
  <Downloads v-model="selected" :group="group" :data="data" :images="images" />
</template>
