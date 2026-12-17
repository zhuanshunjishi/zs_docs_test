<script setup>
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const english = computed(() => lang.value === 'en')
const selected = ref(1)
const cases = [
  {
    zh: '连接与握手', en: 'Connection',
    old: 'client.Connect(ip, port, true)',
    next: 'client.Connect(ip, port, true)',
    note: '建立连接、查询设备信息和断开连接仍由 SDKClient 负责。获取 DogHandler 后，应用仍需调用 Connect() 完成握手。',
    detail: 'SDKClient still connects, queries device information, and disconnects. After obtaining the handler, call Connect() to establish the connection and complete the handshake.',
  },
  {
    zh: '数据回调', en: 'Data callbacks',
    old: 'client.SetDataCallback(data_cb)',
    next: 'dog->SetDataCallback(data_cb)',
    note: '数据回调由 DogHandler 注册。四足应用的回调类继承 IDogDataCallback，控制应答类继承 IDogControlCallback。',
    detail: 'Register the callback on DogHandler. For a quadruped, derive your data and acknowledgment callbacks from IDogDataCallback and IDogControlCallback.',
  },
  {
    zh: '控制权申请', en: 'Control requests',
    old: 'client.TakeControl()',
    next: 'dog->TakeControl()',
    note: '控制权请求由 DogHandler 发出。应用在 OnTakeControlAck() 中检查 ack.error_code，值为 0 表示申请成功。',
    detail: 'DogHandler sends the request. In OnTakeControlAck(), check ack.error_code. A value of 0 confirms that control was granted.',
  },
]
const item = computed(() => cases[selected.value])
</script>

<template>
  <figure class="migration">
    <div class="choice" role="group" :aria-label="english ? 'Compare SDK calls' : '选择要对比的调用'">
      <button v-for="(option, index) in cases" :key="option.en" type="button"
        :aria-pressed="selected === index" @click="selected = index">
        {{ english ? option.en : option.zh }}
      </button>
    </div>
    <div class="paths" aria-live="polite">
      <section v-for="version in ['old', 'next']" :key="version">
        <strong>{{ version === 'old' ? 'v0.2.3' : 'v1.0.1' }}</strong>
        <div class="node client">SDKClient</div>
        <div class="connector" :class="{ direct: !selected || version === 'old' }">
          <template v-if="selected && version === 'next'">
            <span>GetDogHandler()</span>
            <div class="node handler">DogHandler</div>
          </template>
          <span v-else>{{ english ? 'Direct call' : '直接调用' }}</span>
        </div>
        <code>{{ item[version] }}</code>
      </section>
    </div>
    <figcaption>{{ english ? item.detail : item.note }}</figcaption>
  </figure>
</template>

<style scoped>
.migration {
  margin: 20px 0;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.choice {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}
.choice button {
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
}
.choice button:hover { background: var(--vp-c-brand-soft); }
.choice button[aria-pressed="true"] {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}
.choice button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.paths {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 22px 0 16px;
  text-align: center;
}
.paths section { padding: 0 12px; }
.paths section + section { border-inline-start: 1px solid var(--vp-c-divider); }
.paths strong { font-size: 15px; }
.node {
  margin: 8px auto 0;
  padding: 5px 12px;
  width: fit-content;
  font: 600 14px/1.6 var(--vp-font-family-mono);
  border-radius: 6px;
}
.client { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.handler { color: var(--vp-c-green-1); background: var(--vp-c-green-soft); margin-top: 2px; }
.connector {
  min-height: 105px;
  padding: 6px 0 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.connector::after {
  content: '↓';
  position: absolute;
  bottom: 1px;
  font-size: 18px;
  color: var(--vp-c-text-2);
}
.connector.direct::before {
  content: '';
  position: absolute;
  inset: 4px auto 16px;
  border-left: 1px solid var(--vp-c-divider);
}
.connector span {
  position: relative;
  background: var(--vp-c-bg);
  padding: 2px 4px;
}
.paths code {
  display: inline-block;
  font-size: 13px;
  overflow-wrap: anywhere;
  line-height: 1.65;
}
figcaption {
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.75;
}
@media (max-width: 620px) {
  .migration { padding: 12px; }
  .paths { grid-template-columns: 1fr; gap: 14px; margin: 12px 0; }
  .paths section + section {
    border-inline-start: 0;
    border-top: 1px solid var(--vp-c-divider);
    padding-top: 12px;
  }
  .choice button { padding: 5px 8px; font-size: 13px; }
  .connector.direct { min-height: 55px; }
  .paths section { padding-inline: 0; }
}
</style>
