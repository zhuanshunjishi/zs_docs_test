<script setup>
import Downloads from '../../../.vitepress/theme/Downloads.vue'
import { data } from './downloads.data.js'
import { repositories } from './sdk-repositories.js'
import { asset } from './resources.js'

defineProps({ group: { type: String, required: true } })
</script>

<template>
  <Downloads :group="group" :data="data" :asset="asset" :repositories="repositories" />
</template>
