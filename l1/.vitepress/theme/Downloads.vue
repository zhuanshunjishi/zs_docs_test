<script setup>
import Downloads from '../../../.vitepress/downloads/Downloads.vue'
import { data } from './downloads.data.js'
import l1Photo from '../../../.vitepress/downloads/images/l1-thumb.png'
import l1Urdf from '../../../.vitepress/downloads/images/genisom_l1.png'
import l1Cad from '../../../.vitepress/downloads/images/l1-cad.webp'
import l1WPhoto from '../../../.vitepress/downloads/images/l1-w-thumb.png'
import l1WUrdf from '../../../.vitepress/downloads/images/genisom_l1_w.png'
import l1WCad from '../../../.vitepress/downloads/images/l1-w-cad.webp'
import l1EduPhoto from '../../../.vitepress/downloads/images/l1-edu-thumb.png'
import l1EduUrdf from '../../../.vitepress/downloads/images/genisom_l1_edu.png'
import l1EduCad from '../../../.vitepress/downloads/images/l1-edu-cad.webp'
import l1WEduPhoto from '../../../.vitepress/downloads/images/l1-w-edu-thumb.png'
import l1WEduUrdf from '../../../.vitepress/downloads/images/genisom_l1_w_edu.png'
import l1MakerPhoto from '../../../.vitepress/downloads/images/l1-maker.png'
import dimensions from '../../assets/images/dimensions/zsl-1-dimensions.png'

defineProps({ group: { type: String, required: true } })
const selected = defineModel({ type: String, default: '' })
const images = {
  'L1': { photo: l1Photo, urdf: l1Urdf, cad: l1Cad },
  'L1-W': { photo: l1WPhoto, urdf: l1WUrdf, cad: l1WCad },
  'L1 EDU': { photo: l1EduPhoto, urdf: l1EduUrdf, cad: l1EduCad },
  'L1-W EDU': { photo: l1WEduPhoto, urdf: l1WEduUrdf },
  'L1 Maker': { photo: l1MakerPhoto },
}
</script>

<template>
  <Downloads v-model="selected" :group="group" :data="data" :images="images" :dimensions="dimensions" />
</template>
