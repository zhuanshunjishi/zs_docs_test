<script setup>
import { useData } from 'vitepress'
import l1Photo from '../../assets/images/products/l1-thumb.png'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const routes = [
  {
    title: 'HighLevel', system: t('开发机与机器人', 'Host and robot'), transport: 'JSON / UDP',
    nodes: [
      ['pc', t('开发机程序', 'Host app'), 'sdk_control.cpp'],
      ['sdk', t('SDK 执行器', 'SDK executor'), 'ZsibotExecutor'],
      ['robot', t('机器人高层服务', 'Robot service'), 'leg_joint_info'],
    ],
    flows: [
      ['SetCmd()', t('读取缓存', 'Cached state')],
      [t('指令 · 8081', 'Cmd · 8081'), t('上报 · 8080', 'State · 8080')],
    ],
  },
  {
    title: 'LowLevel', system: t('机器人本机', 'On the robot'), transport: t('共享内存 / SHM', 'Shared memory'),
    nodes: [
      ['board', t('机载程序', 'Onboard app'), 'lowlevel.h'],
      ['memory', t('共享内存', 'Shared memory'), '/spline_shm'],
      ['motor', t('守护进程与电机', 'Motor service'), 'SPLINE DAEMON'],
    ],
    flows: [
      [t('写入 cmd', 'Write cmd'), t('读取 state', 'Read state')],
      [t('读取 cmd', 'Read cmd'), t('更新 state', 'Write state')],
    ],
  },
]
</script>

<template>
  <figure class="transport" :aria-label="t('HighLevel 与 LowLevel 双向通信原理图', 'HighLevel and LowLevel bidirectional communication')">
    <figcaption>
      <span class="legend send">{{ t('指令下发', 'Commands') }}</span>
      <span class="legend back">{{ t('状态反馈', 'Feedback') }}</span>
    </figcaption>
    <div v-for="route in routes" :key="route.title" class="lane">
      <div class="lane-title">
        <b>{{ route.title }}</b>
        <span>{{ route.system }}</span>
        <span class="protocol">{{ route.transport }}</span>
      </div>
      <div class="route">
        <template v-for="([icon, name, detail], i) in route.nodes" :key="icon">
          <div class="unit">
            <div class="symbol" aria-hidden="true">
              <img v-if="icon === 'robot'" :src="l1Photo" alt="">
              <svg v-else viewBox="0 0 84 56" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
                <g v-if="icon === 'pc'">
                  <rect class="plate" x="10" y="4" width="64" height="40" rx="4"/>
                  <path d="M10 13H74M16 9h1m4 0h1M37 44l-2 7h14l-2-7M26 51h32"/>
                  <path class="blue" d="m23 22 7 6-7 6m13-1h11" stroke-width="2.6"/>
                  <path class="teal" d="M56 24h6m-8 6h8"/>
                </g>
                <g v-else-if="icon === 'sdk'">
                  <path class="plate" d="M7 36l35-15 35 15-35 16z"/>
                  <path class="teal" d="M14 39l28 13 27-13"/>
                  <path class="plate" d="M7 26l35-15 35 15-35 16z"/>
                  <path class="plate" d="M7 18 42 3l35 15-35 16z"/>
                  <path class="blue" d="m36 14-9 4 9 4m12-8 9 4-9 4m-9 2 6-12" stroke-width="2"/>
                </g>
                <g v-else-if="icon === 'board'">
                  <rect class="plate" x="10" y="5" rx="4" width="64" height="46"/>
                  <path d="M16 11h2m48 0h2M16 45h2m48 0h2M15 20h7l6 6m-13 9h7l6-5M56 24h5l6-5M56 31h5l6 5M34 10v5m8-5v5m8-5v5m-16 26v5m8-5v5m8-5v5"/>
                  <rect x="28" y="15" width="28" height="26" rx="2" class="blue"/>
                  <rect x="34" y="21" width="16" height="14" rx="2" class="fill-chip"/>
                </g>
                <g v-else-if="icon === 'memory'">
                  <rect class="plate" x="8" y="5" width="68" height="46" rx="4"/>
                  <path d="M8 28h68"/>
                  <path class="blue" d="M15 13h10v8H15zM30 13h10v8H30zM45 13h10v8H45zM60 13h9v8h-9z"/>
                  <path class="teal" d="M15 35h10v8H15zM30 35h10v8H30zM45 35h10v8H45zM60 35h9v8h-9z"/>
                </g>
                <g v-else>
                  <path class="plate" d="M31 8h21a17 20 0 0 1 0 40H31z"/>
                  <path d="M34 14h22M41 21h20M41 28h20M41 35h20M34 42h22"/>
                  <ellipse class="plate" cx="31" cy="28" rx="17" ry="20"/>
                  <ellipse class="teal" cx="31" cy="28" rx="11" ry="14"/>
                  <path class="plate" d="M29 23h-17c-5 0-5 10 0 10h17c5 0 5-10 0-10Z"/>
                  <path class="blue" d="M62 11c8-5 14-3 14 4v8m-9-8c4-2 5-1 5 7"/>
                </g>
              </svg>
            </div>
            <div class="unit-name">{{ name }}<span>{{ detail }}</span></div>
          </div>
          <div v-if="i < 2" class="bridge" :class="{ second: i === 1 }">
            <div class="channel send"><span>{{ route.flows[i][0] }}</span><div class="rail"><i /></div></div>
            <div class="channel back"><span>{{ route.flows[i][1] }}</span><div class="rail"><i /></div></div>
          </div>
        </template>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.transport {
  --send: #315ccb; --back: #007968; --ink: #344765; --face: #f5f8ff;
  --rule: var(--vp-c-divider); --panel: var(--vp-c-bg);
  container-type: inline-size;
  margin: 20px 0 24px;
  border: 1px solid var(--rule);
  border-radius: 12px;
  overflow: hidden;
  background: var(--panel);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-base);
  font-size: 14px;
  line-height: 1.45;
}
:global(.dark .transport) {
  --send: #98b4ff; --back: #56d7bd; --ink: #c2cde1; --face: #262d3a;
}
figcaption, .lane-title { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 16px }
figcaption { gap: 18px; font-weight: 600; padding: 10px 18px; background: var(--vp-c-bg-soft) }
.send { --tone: var(--send) }
.back { --tone: var(--back) }
.legend { display: inline-flex; align-items: center; gap: 9px; color: var(--tone); font-size: 13px }
.legend::before { content: ''; width: 27px; height: 0; border-top: 2px solid }
.legend.back::before { border-top-style: dashed }
.lane { border-top: 1px solid var(--rule); padding: 16px 18px 18px }
.lane-title { gap: 6px 12px; font-size: 13px; color: var(--vp-c-text-2) }
.lane-title b { color: var(--vp-c-text-1); font-size: 17px; letter-spacing: -.02em }
.protocol { margin-left: auto; font-family: var(--vp-font-family-mono); font-size: 12px }
.route { display: grid; grid-template-columns: 1.23fr 1fr 1.23fr 1fr 1.23fr; align-items: center; margin-top: 14px }
.unit { text-align: center; min-width: 0 }
.symbol { height: 58px; display: grid; place-items: center; color: var(--ink) }
.symbol svg { height: 54px; width: 82px }
.symbol img { width: 89px; height: 64px; margin-top: -4px; object-fit: contain; background: transparent }
.plate { fill: var(--face) }
.teal { stroke: var(--back) }
.blue { stroke: var(--send) }
.fill-chip { fill: var(--send); stroke: none }
.unit-name { margin-top: 6px; font-weight: 600; overflow-wrap: anywhere }
.unit-name span { display: block; color: var(--vp-c-text-2); font: 12px/1.6 var(--vp-font-family-mono); margin-top: 2px }
.bridge { display: grid; gap: 18px; padding: 0 4px 24px }
.channel { font-size: 12px; font-weight: 550; color: var(--tone); text-align: center; display: flex; flex-direction: column; gap: 7px }
.rail { position: relative; height: 2px; width: 100% }
.rail::before { content: ''; position: absolute; inset: 0; border-top: 1.5px solid; opacity: .72 }
.rail::after { content: ''; position: absolute; width: 7px; height: 7px; border-top: 2px solid; border-right: 2px solid; transform: rotate(45deg); right: 0; top: -3px }
.back .rail { order: -1; transform: rotate(180deg) }
.back .rail::before { border-top-style: dashed }
.rail i {
  position: absolute; background: currentColor; width: 8px; height: 8px; border-radius: 50%; top: -3.5px;
  box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 17%, transparent);
  animation: sdk-packet 4.6s linear infinite;
}
.second .send i { animation-delay: -2.7s }
.back i { animation-duration: 3.6s; animation-delay: -1.6s }
.second .back i { animation-delay: -3.1s }
@keyframes sdk-packet {
  0% { left: 0; opacity: 0 }
  4%, 34% { opacity: 1 }
  39%, 100% { left: calc(100% - 8px); opacity: 0 }
}
@container (max-width: 610px) {
  .lane { padding: 12px 14px }
  .lane-title { gap: 2px 10px }
  .protocol { margin-left: 0 }
  .route { grid-template-columns: 1fr; margin-top: 12px; gap: 4px }
  .unit { display: flex; align-items: center; text-align: left; gap: 12px }
  .symbol { width: 82px; height: 50px; flex-shrink: 0 }
  .symbol svg, .symbol img { width: 74px; height: 48px; margin: 0 }
  .unit-name { margin: 0 }
  .bridge { position: relative; padding: 0 0 0 94px; gap: 1px; min-height: 56px; align-content: center }
  .channel { text-align: left; font-size: 13px }
  .rail { position: absolute; transform: rotate(90deg); width: 47px; left: 4px; top: 50% }
  .back .rail { left: 31px; transform: rotate(-90deg) }
}
@media (prefers-reduced-motion: reduce), print {
  .rail i { display: none }
}
</style>
