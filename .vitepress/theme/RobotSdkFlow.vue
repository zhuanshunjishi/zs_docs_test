<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const en = computed(() => lang.value.startsWith('en'))
</script>

<template>
  <figure id="sdk-migration-flow" class="robot-flow" aria-labelledby="call-paths">
    <div class="step setup">
      <strong>{{ en ? 'Register callbacks before connecting' : '连接前注册回调' }}</strong>
      <samp>auto dog = client.GetDogHandler();</samp>
      <span>{{ en ? 'Data' : '数据回调' }} <samp>dog-&gt;SetDataCallback(data)</samp></span>
      <span>{{ en ? 'For control requests' : '控制应答回调（按需）' }} <samp>dog-&gt;SetControlCallback(ctrl)</samp></span>
    </div>
    <div class="step handshake">
      <strong>{{ en ? 'Connection handshake' : '连接握手' }}</strong>
      <samp>client.Connect(ip, port, true)</samp>
      <span>{{ en ? 'On error, log the error code and exit.' : '握手失败 → 记录错误码并退出' }}</span>
    </div>
    <div class="fork">
      <span>{{ en ? 'Handshake successful' : '握手成功' }}</span>
    </div>
    <div class="paths">
      <section class="path read">
        <strong>{{ en ? 'Read-only example' : '只读示例' }}</strong>
        <div class="step">
          <span>{{ en ? 'Wait up to 5 s for the first state' : '等待首帧状态，最多 5 秒' }}</span>
          <samp>OnRobotStateData()</samp>
        </div>
        <div class="step">
          <span>{{ en ? 'Disconnect on receipt or timeout' : '收到首帧或等待超时后断开' }}</span>
          <samp>client.Disconnect(true)</samp>
        </div>
        <div class="step">
          <span>{{ en ? 'Check the exit code' : '核对程序退出码' }}</span>
          <span><samp>0</samp> → {{ en ? 'State received and disconnected' : '收到首帧且正常断开' }}</span>
          <span><samp>1</samp> → {{ en ? 'Timeout or disconnect error' : '等待超时或断开失败' }}</span>
        </div>
      </section>
      <section class="path request">
        <strong>{{ en ? 'Observer requests control' : '观察方申请控制权' }}</strong>
        <div class="step">
          <span>{{ en ? 'Wait for control to become available' : '等待控制权可用通知' }}</span>
          <samp>OnControlAvailable()</samp>
        </div>
        <div class="step">
          <span>{{ en ? 'Request on a worker thread' : '由工作线程发起申请' }}</span>
          <samp>dog-&gt;TakeControl()</samp>
          <span>{{ en ? 'Send failed → stay an observer' : '发送失败 → 继续观察' }}</span>
        </div>
        <div class="step">
          <span>{{ en ? 'Request sent → check the acknowledgment' : '发送成功 → 检查申请应答' }}</span>
          <samp>OnTakeControlAck(ack)</samp>
          <span><samp>ack.error_code == 0</samp> <span>→ {{ en ? 'Granted' : '获得控制权' }}</span></span>
          <span><samp>ack.error_code != 0</samp> <span>→ {{ en ? 'Denied' : '继续观察' }}</span></span>
        </div>
      </section>
    </div>
  </figure>
</template>

<style scoped>
.robot-flow {
  --wire: var(--vp-c-text-3);
  --gap: 20px;
  container-type: inline-size;
  margin: 20px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.55;
  text-align: center;
  overflow-wrap: anywhere;
}

.robot-flow samp {
  font: 500 0.92em/1.5 var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

.step {
  position: relative;
  display: grid;
  gap: 3px;
  padding: 10px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
}

.setup, .handshake {
  max-width: 460px;
  margin-inline: auto;
}

.setup span {
  display: flex;
  align-items: baseline;
  justify-content: center;
  flex-wrap: wrap;
  column-gap: 8px;
}

.step span span { display: inline-block; }
.step strong { color: var(--vp-c-text-1); }
.step + .step { margin-top: var(--gap); }

.step + .step::before, .path::before, .fork::before {
  content: '';
  position: absolute;
  left: 50%;
  width: 1.5px;
  height: var(--gap);
  top: calc(-1 * var(--gap));
  background: var(--wire);
}

.step + .step::after, .path::after {
  content: '';
  position: absolute;
  left: calc(50% - 3px);
  top: -9px;
  width: 6px;
  height: 6px;
  border-right: 1.5px solid var(--wire);
  border-bottom: 1.5px solid var(--wire);
  transform: rotate(45deg);
}

.fork {
  position: relative;
  padding: 7px 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.fork::before { top: 0; height: 100%; }
.fork span { position: relative; padding: 2px 8px; background: var(--vp-c-bg); }

.paths {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--gap);
  padding-top: var(--gap);
}

.paths::before {
  content: '';
  position: absolute;
  inset: 0 calc(25% - var(--gap) / 4) auto;
  border-top: 1.5px solid var(--wire);
}

.path { position: relative; }
.path strong { display: block; margin-bottom: 8px; }
.read strong { color: var(--vp-c-green-1); }
.request strong { color: var(--vp-c-brand-1); }
.read .step { border-color: var(--vp-c-green-3); }
.request .step { border-color: var(--vp-c-brand-3); }

@media (max-width: 480px) {
  .robot-flow { padding-inline: 10px; }
}

@container (max-width: 400px) {
  .setup span samp { flex-basis: 100%; }
  .setup samp, .handshake samp { font-size: 12px; }
}

@container (max-width: 520px) {
  .paths {
    grid-template-columns: 1fr;
    padding: 0 0 0 16px;
    gap: 16px;
  }
  .paths::before {
    left: 0;
    right: 50%;
    height: 12px;
    border-left: 1.5px solid var(--wire);
  }
  .path::before {
    top: 12px;
    left: -16px;
    width: 12px;
    height: 1.5px;
  }
  .path::after {
    left: -11px;
    top: 9px;
    transform: rotate(-45deg);
  }
  .path:first-child strong::before {
    content: '';
    position: absolute;
    left: -16px;
    top: 12px;
    height: calc(100% + 16px);
    border-left: 1.5px solid var(--wire);
  }
  .path strong { text-align: left; }
}
</style>
