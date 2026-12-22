<script setup>
import { useData } from 'vitepress'

defineProps({
  light: { type: String, required: true },
  dark: { type: String, required: true },
  alt: { type: String, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
})

const { isDark } = useData()
</script>

<template>
  <img class="sdk-diagram" :src="isDark ? dark : light" :alt="alt" :width="width" :height="height" />
</template>

<style scoped>
.sdk-diagram {
  display: block;
  width: 100%;
  height: auto;
  margin: 18px auto 24px;
  scroll-margin-top: calc(var(--vp-nav-height) + 18px);
}
</style>
