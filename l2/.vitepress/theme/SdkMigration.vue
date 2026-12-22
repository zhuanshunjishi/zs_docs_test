<script setup>
import SdkArchitecture from '../../../.vitepress/theme/SdkArchitecture.vue'
import { useData } from 'vitepress'
import robot from '../../../pages/assets/l2-preview.webp'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
</script>

<template>
  <SdkArchitecture
    model="L2" :image="robot"
    :host="t('用户应用程序', 'User application')"
    :application="t('C++ / ROS 2 封装', 'C++ / ROS 2 wrapper')"
    :label="t('L2 系列机器人', 'L2 series robot')"
  />
</template>
