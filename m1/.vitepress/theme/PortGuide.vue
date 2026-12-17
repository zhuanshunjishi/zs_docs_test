<script setup>
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import power from '../../assets/product/connector-pinouts/power-connector.png'
import ethernet from '../../assets/product/connector-pinouts/ethernet-connector.png'
import serial from '../../assets/product/connector-pinouts/serial-connector.png'
import usb from '../../assets/product/connector-pinouts/usb-connector.png'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const selected = ref(0)
const panels = computed(() => [
  {
    label: t('① ② 电源', '① ② Power'), image: power, anchor: 'power-pins',
    title: t('四针电源 · 板端视图', 'Power · 4 pins, board side'),
    detail: t('① 与 ② 的额定电压不同。4 号针脚在图和表中的标识有差异，接线前按交付图纸确认。',
      'Check the different voltage ratings for ① and ②. Confirm pin 4 against the supplied drawing because the diagram and table use different labels.'),
  },
  {
    label: t('③ ④ 网口', '③ ④ LAN'), image: ethernet, anchor: 'ethernet-pins',
    title: t('电源和千兆网口 · 十二针', 'Power and gigabit Ethernet · 12 pins'),
    detail: t('按接口编号分别查阅 ③ 和 ④ 两列，再按针脚表核对供电与 A、B、C、D 四组差分信号。',
      'Choose column ③ or ④ by the port number. Check the power pins and the four differential pairs A–D.'),
  },
  {
    label: t('⑤ 串口', '⑤ Serial'), image: serial, anchor: 'serial-pins',
    title: t('串口与同步信号 · 八针', 'Serial and timing signals · 8 pins'),
    detail: t('按针号对应 PPS、SBUS、RS485 和 RS232 信号。软件接入时再根据硬件版本选设备路径。',
      'Identify PPS, SBUS, RS485, and RS232 by pin number. Choose the software device path for your hardware revision.'),
  },
  {
    label: '⑥ ⑦ USB', image: usb, anchor: 'usb-pins',
    title: t('USB 3.0 · 板端视图', 'USB 3.0 · board side'),
    detail: t('两个端口共用同一型号的板端接口图。逐针定义请查阅交付线束图。',
      'The same connector drawing applies to both ports. See the supplied cable drawing for individual pin assignments.'),
  },
])
const panel = computed(() => panels.value[selected.value])
</script>

<template>
  <figure class="connectors">
    <div role="group" :aria-label="t('按扩展仓编号查看板端图', 'Choose a port by the number in the drawing')">
      <button v-for="(item, i) in panels" :key="item.anchor" :aria-pressed="selected === i"
        type="button" @click="selected = i">{{ item.label }}</button>
    </div>
    <div class="content" aria-live="polite">
      <a :href="'#' + panel.anchor"><img :src="panel.image" :alt="panel.title"></a>
      <div>
        <strong>{{ panel.title }}</strong>
        <p>{{ panel.detail }}</p>
        <a :href="'#' + panel.anchor">{{ t('查看对应接口定义', 'Open port reference') }} ↓</a>
        <a v-if="panel.anchor === 'serial-pins'" href="#serial-paths">{{ t('查看设备路径', 'Device paths') }} ↓</a>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.connectors { margin: 18px auto; padding: 12px; border: 1px solid var(--vp-c-divider); border-radius: 10px; font-size: 14px; }
[role="group"] { display: flex; flex-wrap: wrap; gap: 6px; }
button { flex: 1 1 105px; min-height: 36px; border-radius: 6px; font-weight: 550; background: var(--vp-c-bg-soft); }
button[aria-pressed=true] { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.content { display: grid; grid-template-columns: minmax(130px, 36%) 1fr; gap: 18px; padding: 14px 2px 0; align-items: center; }
.content img { width: 100%; height: 132px; object-fit: contain; padding: 6px; background: white; border-radius: 6px; }
.content p { margin: 6px 0; color: var(--vp-c-text-2); line-height: 1.65; }
.content a + a { margin-left: 14px; }
@media (max-width: 540px) { .content { grid-template-columns: 1fr; gap: 10px; } }
</style>
