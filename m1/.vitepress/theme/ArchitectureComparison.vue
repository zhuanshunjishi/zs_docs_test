<script setup>
import { inject } from 'vue'
import { useData } from 'vitepress'
import SdkArchitecture from '../../../.vitepress/theme/SdkArchitecture.vue'

const { lang } = useData()
const edition = inject('m1Edition')
const t = (zh, en) => lang.value === 'en' ? en : zh
</script>

<template>
  <SdkArchitecture
    :model="edition.name" :image="edition.image"
    :host="edition.name + t(' 开发主机', ' development host')"
    :application="t('C++ 应用', 'C++ client')"
    :label="t('M1 系列机器人', 'M1 series robot')"
  />
</template>
