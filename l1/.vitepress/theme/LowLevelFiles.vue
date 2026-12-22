<script setup>
import { useData } from 'vitepress'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const regions = [
  {
    name: 'cmd',
    label: t('关节目标', 'Joint targets'),
    type: 'spline_cmd_data_t',
    leg: 'leg_control_t',
    joint: 'joint_control_t',
    field: 'p_des',
    value: t('目标角度', 'Target angle'),
  },
  {
    name: 'state',
    label: t('关节反馈', 'Joint feedback'),
    type: 'spline_state_data_t',
    leg: 'leg_state_t',
    joint: 'joint_state_t',
    field: 'p',
    value: t('反馈角度', 'Measured angle'),
  },
]
</script>

<template>
  <figure class="lowlevel-files" :aria-label="t('LowLevel 头文件与右前腿关节字段', 'LowLevel header and front right joint fields')">
    <figcaption>
      <strong>lowlevel.h</strong>
      <span>zsibot_sdk/lowlevel/lowlevel.h</span>
    </figcaption>
    <div class="mapping">
      <span>create_spline_shm()</span>
      <span aria-hidden="true">→</span>
      <span>spline_data_p</span>
    </div>
    <div class="structure">spline_data_t <span>· /spline_shm</span></div>
    <div class="fork" aria-hidden="true" />
    <div v-for="region in regions" :key="region.name" class="branch" :class="region.name">
      <div class="node region">
        <span><b>{{ region.name }}</b> · {{ region.label }}</span>
        <small>{{ region.type }}</small>
      </div>
      <div class="node">
        <b>legs<wbr>[LEG_FRONT_RIGHT]</b>
        <small>{{ region.leg }}</small>
      </div>
      <div class="node">
        <b>abad</b>
        <small>{{ region.joint }}</small>
      </div>
      <div class="node field">
        <b>{{ region.field }}</b>
        <span>{{ region.value }} (rad)</span>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.lowlevel-files {
  --line: var(--vp-c-text-3);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  container-type: inline-size;
  margin: 22px 0;
  text-align: center;
  font-size: 14px;
  line-height: 1.4;
}

figcaption, .structure, .mapping, .fork {
  grid-column: 1 / -1;
}

figcaption, .structure, .node {
  border-radius: 9px;
  padding: 9px 8px;
}

figcaption, .structure {
  justify-self: center;
  width: min(320px, 100%);
}

figcaption {
  display: grid;
  gap: 3px;
  background: #183855;
  color: #f5f9ff;
}

b, figcaption, small, .mapping, .structure {
  font-family: var(--vp-font-family-mono);
}

figcaption strong { font-size: 16px; }
figcaption span { font-size: 12px; color: #d2e2f2; }
.mapping {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 14px 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.mapping::before, .mapping::after {
  content: '';
  display: block;
  position: absolute;
  left: 50%;
  border-left: 1.5px solid var(--line);
  height: 10px;
}
.mapping::before { top: 0; }
.mapping::after { bottom: 0; }
.structure {
  border: 1px solid var(--line);
  font-weight: 600;
}
.structure span { color: var(--vp-c-text-2); font-weight: 400; }
.fork { position: relative; height: 32px; }
.fork::before, .fork::after {
  content: '';
  position: absolute;
  height: 16px;
}
.fork::before { top: 0; left: 50%; border-left: 1.5px solid var(--line); }
.fork::after {
  top: 16px;
  left: 25%;
  right: 25%;
  border: 1.5px solid var(--line);
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
}
.branch {
  --tone: var(--vp-c-brand-1);
  --tint: var(--vp-c-brand-soft);
  display: grid;
  gap: 18px;
  justify-items: center;
  padding-inline: 6px;
}
.state { --tone: var(--vp-c-green-1); --tint: var(--vp-c-green-soft); }
.node {
  position: relative;
  display: grid;
  align-content: center;
  width: min(248px, 100%);
  gap: 2px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}
.node + .node::before {
  content: '';
  position: absolute;
  bottom: 100%;
  left: 50%;
  height: 19px;
  border-left: 1.5px solid var(--tone);
}
.region { border-color: var(--tone); background: var(--tint); }
.region, .field b { color: var(--tone); }
.node small { font-size: 12px; color: var(--vp-c-text-2); }
@container (max-width: 480px) {
  .branch { padding-inline: 3px; grid-template-rows: repeat(4, 68px); }
  .node { padding: 5px 2px; font-size: 12px; overflow-wrap: anywhere; }
  .node b, .node small, .mapping { font-size: 11px; }
  figcaption span { font-size: 11px; }
}
</style>
