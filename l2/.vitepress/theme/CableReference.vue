<script setup>
import { useData } from 'vitepress'
import board14 from '../../assets/product/l2-m14-connector.png'
import board12 from '../../assets/product/l2-m12-connector.png'
import cable14 from '../../assets/product/l2-m14-debug-cable.png'
import cable12 from '../../assets/product/l2-m12-debug-cable.png'

const { lang } = useData()
const text = (zh, en) => lang.value === 'en' ? en : zh

const wires = {
  red: ['红色', 'Red', '#d33838'],
  black: ['黑色', 'Black', '#17191c'],
  orange: ['橙色', 'Orange', '#ee812a'],
  blue: ['蓝色', 'Blue', '#326de0'],
  yellow: ['黄色', 'Yellow', '#f7ce28'],
  purple: ['紫色', 'Purple', '#8c53cb'],
  gray: ['灰色', 'Gray', '#92969d'],
}

const cables = [
  {
    name: 'M14 18PIN', anchor: '#m14-18pin', face: board14, diagram: cable14,
    power: [['red', 'VBAT'], ['black', 'GND']],
    signals: [
      ['orange', 'PPS'], ['blue', 'UART1_TX'], ['yellow', 'RS485_B'],
      ['purple', 'RS485_A'], ['gray', 'GND'],
    ],
  },
  {
    name: 'M12 17PIN', anchor: '#m12-17pin', face: board12, diagram: cable12,
    power: [['red', '24 V'], ['black', 'GND']],
    signals: [
      ['yellow', 'UART2_TX'], ['blue', 'UART2_RX'], ['purple', 'SBUS'], ['gray', 'GND'],
    ],
  },
]
</script>

<template>
  <div class="cable-reference">
    <figure v-for="cable in cables" :key="cable.name" class="cable">
      <figcaption>
        <strong>{{ cable.name }}</strong>
        <a :href="cable.anchor">{{ text('板端针脚表', 'Board pinout') }}</a>
      </figcaption>
      <div class="drawings">
        <div>
          <span>{{ text('板端对接面', 'Board face') }}</span>
          <img :src="cable.face" :alt="cable.name + ' · VIEW A'" />
        </div>
        <div>
          <span>{{ text('调试线 A 端与 B 端分支', 'Breakout cable and branches') }}</span>
          <img :src="cable.diagram" :alt="cable.name + text(' 调试线，A 端接机器人，B 端分为三个分支', ' breakout cable with three branches at end B')" />
        </div>
      </div>
      <dl>
        <dt>① {{ text('以太网', 'Ethernet') }}</dt>
        <dd>T-568B</dd>
        <template v-for="group in ['power', 'signals']" :key="group">
          <dt>{{ group === 'power' ? text('② 电源', '② Power') : text('③ 信号', '③ Signal') }}</dt>
          <dd>
            <span v-for="[color, signal] in cable[group]" :key="signal">
              <i :style="{ backgroundColor: wires[color][2] }" aria-hidden="true"></i>
              {{ text(wires[color][0], wires[color][1]) }}
              <code>{{ signal }}</code>
            </span>
          </dd>
        </template>
      </dl>
    </figure>
  </div>
</template>

<style scoped>
.cable-reference { container-type: inline-size; }
.cable {
  margin: 18px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
  font-size: 14px;
}
.cable figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--vp-c-bg-soft);
}
.cable a { font-size: 13px; }
.drawings {
  display: grid;
  grid-template-columns: 22% minmax(0, 1fr);
  gap: 10px;
  padding: 12px;
  background: #fff;
  color: #374151;
  text-align: center;
  font-size: 12px;
}
.drawings div { display: grid; grid-template-rows: auto 1fr; align-items: center; }
.drawings img { max-height: 144px; object-fit: contain; margin: 0 auto; }
.cable dl {
  display: grid;
  grid-template-columns: auto 1fr;
  padding: 0 15px;
  margin: 0;
  font-size: 13px;
}
.cable dt, .cable dd { border-top: 1px solid var(--vp-c-divider); padding: 8px 0; margin: 0; }
.cable dt { padding-right: 20px; font-weight: 600; }
.cable dd { display: flex; flex-wrap: wrap; gap: 5px 13px; }
.cable dd span { display: inline-flex; align-items: center; gap: 5px; }
.cable i { width: 12px; height: 12px; border: 1px solid #8887; border-radius: 50%; }
@container (max-width: 450px) {
  .drawings { grid-template-columns: minmax(0, 1fr); }
  .drawings img { max-height: 124px; }
  .cable dl { grid-template-columns: 1fr; }
  .cable dt { padding-bottom: 0; }
  .cable dd { border-top: 0; }
}
</style>
