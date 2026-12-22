<script setup>
import { useData } from 'vitepress'
import robot from '../../assets/images/products/l1-thumb.png'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const daemon = t('SPLINE 守护进程', 'SPLINE daemon')
const motors = t('关节电机', 'Joint motors')

// Each action labels the incoming arrow. Both regions belong to the same SHM object.
const paths = [
  {
    name: 'command',
    title: t('指令下发', 'Commands'),
    nodes: [
      { label: t('机载控制程序', 'Onboard controller') },
      { action: t('写入目标', 'Write targets'), label: t('命令区', 'Targets'), region: 'cmd' },
      { action: t('读取目标', 'Read targets'), label: daemon },
      { action: t('下发指令', 'Send commands'), label: motors },
    ],
  },
  {
    name: 'feedback',
    title: t('状态反馈', 'Feedback'),
    nodes: [
      { label: motors },
      { action: t('返回状态', 'Report state'), label: daemon },
      { action: t('写入反馈', 'Write feedback'), label: t('状态区', 'Feedback'), region: 'state' },
      { action: t('读取反馈', 'Read feedback'), label: t('机载应用程序', 'Onboard application') },
    ],
  },
]
</script>

<template>
  <figure class="lowlevel-tree" :aria-label="t('L1 关节指令与状态反馈路径', 'L1 joint command and feedback paths')">
    <figcaption>
      <img :src="robot" width="60" height="44" alt="">
      <strong>L1 LowLevel</strong>
    </figcaption>
    <div class="branches">
      <div v-for="path in paths" :key="path.name" class="branch" :class="path.name">
        <strong class="direction">{{ path.title }}</strong>
        <template v-for="node in path.nodes" :key="node.label">
          <div v-if="node.action" class="flow"><span>{{ node.action }}</span></div>
          <div class="node" :class="{ memory: node.region }">
            <span><template v-if="node.region"><b>{{ node.region }}</b> · </template>{{ node.label }}</span>
            <span v-if="node.region" class="object">/spline_shm</span>
          </div>
        </template>
      </div>
    </div>
    <div class="reading">
      <span>{{ t('右前腿髋外展角（rad）', 'Front right abduction angle (rad)') }}</span>
      <b>state.<wbr>legs[LEG_FRONT_RIGHT]<wbr>.abad.p</b>
    </div>
  </figure>
</template>

<style scoped>
.lowlevel-tree {
  --wire: var(--vp-c-text-3);
  --feedback: var(--vp-c-green-1);
  container-type: inline-size;
  margin: 20px 0 24px;
  font-size: 15px;
  line-height: 1.4;
  text-align: center;
}

figcaption {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: min(234px, 100%);
  margin: 0 auto;
  padding: 6px 12px;
  background: #183855;
  border-radius: 10px;
  color: #f5f9ff;
  font-size: 17px;
}

figcaption img { width: 60px; height: 44px; margin: 0; object-fit: contain; }
.branches {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding-top: 18px;
}

.branches::before, .branches::after {
  content: '';
  position: absolute;
  height: 18px;
}
.branches::before { top: 0; left: 50%; border-left: 2px solid var(--wire); }
.branches::after {
  top: 18px;
  left: 25%;
  right: 25%;
  border: 2px solid var(--wire);
  border-bottom: 0;
  border-radius: 9px 9px 0 0;
}
.branch {
  --tone: var(--vp-c-brand-1);
  --tint: var(--vp-c-brand-soft);
  display: grid;
  justify-items: center;
  grid-template-rows: auto repeat(3, 56px 38px) 56px;
  padding: 22px 6px 0;
}
.feedback { --tone: var(--feedback); --tint: var(--vp-c-green-soft); }
.direction { color: var(--tone); margin-bottom: 8px; }
.node {
  display: grid;
  align-content: center;
  gap: 1px;
  width: min(232px, 100%);
  padding: 6px 4px;
  font-weight: 600;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
}
.memory { color: var(--tone); border-color: currentColor; background: var(--tint); }
.object, b { font-family: var(--vp-font-family-mono); }
.object { font-size: 12px; font-weight: 500; color: var(--vp-c-text-2); }
.flow {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  color: var(--tone);
  font-size: 12px;
}
.flow span { margin-left: calc(50% + 12px); }
.flow::before, .flow::after { content: ''; position: absolute; left: 50%; }
.flow::before { top: 0; bottom: 4px; border-left: 2px solid; }
.feedback .flow::before { border-left-style: dashed; }
.flow::after {
  bottom: 1px;
  margin-left: -4px;
  border-inline: 5px solid transparent;
  border-top: 7px solid;
}
.reading {
  position: relative;
  margin: 20px auto 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  justify-content: center;
  align-items: center;
  padding: 10px 6px;
  border-top: 1px solid var(--feedback);
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.reading::before {
  content: '';
  position: absolute;
  left: 75%;
  top: -21px;
  height: 20px;
  border-left: 2px dashed var(--feedback);
}
.reading b { color: var(--feedback); overflow-wrap: anywhere; }
@container (max-width: 500px) {
  .branch { padding-inline: 4px; }
  .direction, .node { font-size: 13px; }
  .flow span { margin-left: calc(50% + 8px); font-size: 11px; }
  .reading { font-size: 12px; }
}
</style>
