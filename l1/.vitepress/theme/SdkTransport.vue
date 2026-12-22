<script setup>
import { onMounted } from 'vue'
import { useData } from 'vitepress'
import l1Photo from '../../assets/images/products/l1-thumb.png'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const paths = [
  {
    api: 'HighLevel',
    host: t('开发机程序', 'Host application'),
    command: t('运动指令', 'Motion commands'),
    feedback: t('整机状态', 'Robot state'),
    service: t('机器人高层服务', 'Robot service'),
    channel: 'JSON / UDP',
  },
  {
    api: 'LowLevel',
    host: t('机载程序', 'Onboard application'),
    command: t('关节目标', 'Joint targets'),
    feedback: t('关节反馈', 'Joint feedback'),
    service: t('SPLINE 守护进程', 'SPLINE daemon'),
    channel: t('共享内存 /spline_shm', 'Shared memory /spline_shm'),
  },
]

// Older bookmarks point to sections now covered by the detailed guides.
onMounted(() => {
  const destination = {
    '#same-joint': 'joint-map.html#legs',
    '#files': 'lowlevel-files.html#files',
    '#fields': 'lowlevel-files.html#trace',
  }[window.location.hash]
  if (destination) window.location.replace(destination)
})
</script>

<template>
  <figure id="communication" class="transport" data-link-preview-figure :aria-label="t('L1 SDK 通信原理图', 'L1 SDK communication diagram')">
    <figcaption>
      <img :src="l1Photo" width="58" height="44" alt="">
      L1 SDK
    </figcaption>
    <div class="fork" aria-hidden="true" />
    <div v-for="path in paths" :key="path.api" class="branch">
      <div class="application">
        <strong>{{ path.api }}</strong>
        <span>{{ path.host }}</span>
      </div>
      <div class="flow">
        <div class="command">
          <span><span class="visually-hidden">{{ t('下发', 'Send ') }}</span>{{ path.command }}</span>
        </div>
        <div class="feedback">
          <span><span class="visually-hidden">{{ t('接收', 'Receive ') }}</span>{{ path.feedback }}</span>
        </div>
      </div>
      <div class="service">
        <span>{{ path.service }}</span>
        <small>{{ path.channel }}</small>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.transport {
  --wire: var(--vp-c-text-3);
  --down: var(--vp-c-brand-1);
  --up: var(--vp-c-green-1);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  container-type: inline-size;
  margin: 26px auto 12px;
  scroll-margin-top: calc(var(--vp-nav-height) + 16px);
  text-align: center;
  line-height: 1.4;
}

figcaption {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  width: min(200px, 100%);
  height: 58px;
  margin: auto;
  background: #183855;
  color: #f5f9ff;
  border-radius: 10px;
  font-size: 19px;
  font-weight: 650;
}

figcaption img {
  width: 58px;
  height: 44px;
  margin: 0;
  object-fit: contain;
}

.fork {
  position: relative;
  grid-column: 1 / -1;
  height: 44px;
}

.fork::before, .fork::after {
  content: '';
  position: absolute;
  height: 22px;
}

.fork::before {
  top: 0;
  left: 50%;
  border-left: 2px solid var(--wire);
}

.fork::after {
  top: 22px;
  left: 25%;
  right: 25%;
  border: 2px solid var(--wire);
  border-bottom: 0;
  border-radius: 10px 10px 0 0;
}

.branch {
  --tone: var(--down);
  --soft: var(--vp-c-brand-soft);
  display: grid;
  grid-template-rows: auto 104px auto;
  justify-items: center;
  padding-inline: 14px;
}

.branch:last-child {
  --tone: var(--up);
  --soft: var(--vp-c-green-soft);
}

.application, .service {
  display: grid;
  align-content: center;
  gap: 4px;
  width: 92%;
  border-radius: 9px;
  color: var(--vp-c-text-1);
}

.application {
  padding: 12px 8px;
  background: var(--soft);
  border: 1px solid var(--tone);
  font-size: 14px;
  font-weight: 500;
}

.application strong {
  font: 650 18px/1.25 var(--vp-font-family-mono);
  color: var(--tone);
}

.flow {
  display: flex;
  justify-content: space-between;
  width: 77%;
}

.command, .feedback {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 32%;
  max-width: 55%;
  color: var(--down);
}

.feedback { color: var(--up); }

.flow > div::before, .flow > div::after {
  position: absolute;
  content: '';
}

.flow > div::before {
  top: 0;
  bottom: 0;
  border-left: 2px solid;
}

.flow > .feedback::before { border-left-style: dashed; }

.flow > div::after {
  bottom: 0;
  border-inline: 6px solid transparent;
  border-top: 9px solid;
}

.flow > .feedback::after {
  top: 0;
  bottom: auto;
  transform: rotate(180deg);
}

.flow > div > span {
  z-index: 1;
  background: var(--vp-c-bg);
  padding: 5px 4px;
  font-size: 13px;
  font-weight: 600;
}

.service {
  padding: 10px 4px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  font-size: 15px;
  font-weight: 600;
}

.service small {
  font-size: 13px;
  font-weight: 450;
  color: var(--vp-c-text-2);
}

@container (max-width: 520px) {
  .branch { padding-inline: 4px; grid-template-rows: 80px 100px 76px; }
  .flow, .application, .service { width: 100%; }
  .application strong { font-size: 14px; }
  .application, .service { font-size: 12px; }
  .flow > div > span, .service small { font-size: 11px; }
  .flow > div > span { padding-inline: 0; }
  .flow > div { max-width: 50%; overflow-wrap: anywhere; }
}
</style>
