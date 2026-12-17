<script setup>
import { computed, inject } from 'vue'
import { useData } from 'vitepress'
import StepDiagram from './StepDiagram.vue'

const props = defineProps({ lowlevel: Boolean })
const { lang } = useData()
const edition = inject('m1Edition')
const t = (zh, en) => lang.value === 'en' ? en : zh

// Lanes represent the application thread, SDK, and M1. Arrows show who initiates each event.
const connection = [
  ['handler', 0, 1, 'GetDogHandler()', '取得接口', 'Get handler',
    '创建 SDKClient，取得 DogHandler。此时尚未发起网络连接。',
    'Create SDKClient and obtain DogHandler. The network connection starts later.'],
  ['register', 0, 1, 'SetDataCallback()', '注册回调', 'Register',
    '在连接前注册 IDogDataCallback，准备接收首帧状态。',
    'Register IDogDataCallback before connecting so the first report can be delivered.'],
  ['connect', 1, 2, 'Connect(ip, port, true)', '发起握手', 'Connect',
    '示例通过 UDP 8082 连接运控主机，主线程等待握手结束。',
    'The example contacts the motion host on UDP 8082. The caller waits for the handshake.'],
  ['device', 2, 1, 'DeviceInfo', '确认设备', 'Identify',
    '握手成功后用 GetDeviceInfo() 核对设备类型和序列号。连接失败时先查错误码。',
    'On success, read the device type and serial number. On failure, inspect the error code.'],
  ['state', 2, 0, 'OnRobotStateData()', '接收首帧', 'First state',
    '首帧由回调通知。quick_start 在握手后最多等 5 秒，超时会打印警告。',
    'The callback reports the first state. quick_start waits up to five seconds after the handshake.'],
  ['disconnect', 0, 1, 'Disconnect(true)', '断开连接', 'Disconnect',
    '检查断开结果和程序退出码。正常断开后仍要核对是否收到首帧。',
    'Check the disconnect result, first state report, and process exit code.'],
]
const session = [
  ['enter', 0, 2, 'EnterLowlevel(request_id)', '申请会话', 'Request',
    '同一次申请和重试使用相同的 request_id。方法返回值反映提交或发送结果。',
    'Use the same request_id on a retry. Check admission separately from the send result.'],
  ['grant', 2, 1, 'granted · session_id', '设备准入', 'Admission',
    'SDK 根据设备回复更新 IsLowlevelActive() 并缓存会话标识。未获准时停止在这一步。',
    'The SDK caches the session ID and updates IsLowlevelActive(). Wait here until admitted.'],
  ['layout', 1, 0, 'GetLowlevelMetadata()', '读取布局', 'Read layout',
    '应用读取本次协商的关节与 IMU 名称。重入会话时重新建立映射。',
    'Read the negotiated joint and IMU names. Rebuild the map on each new session.'],
  ['baseline', 2, 0, 'UDP 8084 · OnLowlevelStateData()', '校验反馈', 'Feedback',
    '收到有效首帧后，按名称、顺序和实际反馈核对全部关节。没有新鲜反馈时暂停。',
    'Validate the first frame against the joint layout and measured state. Pause on stale data.'],
  ['targets', 0, 2, 'JointControl() · UDP 8083', '目标与反馈', 'Targets',
    'SDK 发送完整关节集合。控制帧无逐帧应答，持续检查 8084 的实测状态。',
    'The SDK sends the full joint set. Monitor measured feedback on 8084. There are no per-frame ACKs.'],
  ['exit', 0, 2, 'ExitLowlevel()', '退出会话', 'Exit',
    '先停止发送，再退出会话。确认状态失效，清除本地缓存。主连接恢复后重新申请。',
    'Stop sending before exiting. Confirm deactivation, clear local targets, and request a new session after recovery.'],
]
const name = computed(() => props.lowlevel ? 'lowlevel-session' : 'first-connection')
const title = computed(() => props.lowlevel
  ? t('Lowlevel 会话时序', 'Lowlevel session sequence')
  : t('首次连接时序', 'First connection sequence'))
const actors = computed(() => [t('用户程序', 'Application'), 'Robot SDK', t(edition.name + ' 运控主机', edition.name + ' motion host')])
const steps = computed(() => (props.lowlevel ? session : connection).map(
  ([id, from, to, method, zh, en, note, hint]) => ({
    id, from, to, method, label: t(zh, en), note: t(note, hint),
    start: 142 + from * 318,
    end: 142 + to * 318,
    reverse: from > to,
  })))
</script>

<template>
  <StepDiagram :name="name" :title="title" :steps="steps" v-slot="{ index, expanded, select }">
    <div v-if="!expanded" class="narrow-steps">
      <button v-for="(step,n) in steps" :key="step.id" type="button"
        :aria-pressed="index === n" :class="{ reply: step.reverse }" @click="select(n)">
        <span>{{ n + 1 }}</span>
        <span>
          <small>{{ actors[step.from] }} → {{ actors[step.to] }}</small>
          <b>{{ step.method }}</b>
        </span>
      </button>
    </div>
    <svg viewBox="0 0 920 566" role="img" :aria-label="title">
      <title>{{ title }}</title>
      <desc>{{ steps.map(step => step.method).join(' → ') }}</desc>
      <g v-for="(actor, lane) in actors" :key="actor" :transform="'translate(' + (142 + lane * 318) + ',0)'">
        <rect x="-122" y="20" width="244" height="56" rx="10" class="actor" />
        <text y="49" class="lane">{{ actor }}</text>
        <path d="M0 76V546" class="lifeline" />
      </g>
      <g v-for="(step, n) in steps" :key="step.id"
        :transform="'translate(0,' + (136 + n * 77) + ')'"
        :class="{ active: index === n, reply: step.reverse }">
        <rect v-if="index === n" x="22" y="-46" width="876" height="68" rx="10" class="highlight" />
        <text :x="(step.start + step.end)/2" y="-23" class="method">{{ step.method }}</text>
        <path :d="'M' + step.start + ' 0 H' + step.end" class="line" />
        <circle :cx="step.start" cy="0" r="5" class="tip" />
        <path :transform="'translate(' + step.end + ' 0) scale(' + (step.reverse ? -1 : 1) + ' 1)'"
          d="M0 0 L-15 -8 L-15 8 Z" class="tip" />
      </g>
    </svg>
  </StepDiagram>
</template>

<style scoped>
svg {
  display: block; width: 100%;
  text-anchor: middle;
  dominant-baseline: central;
  fill: var(--vp-c-text-1);
  font-size: 23px;
}
.actor { fill: var(--vp-c-bg-soft); stroke: var(--vp-c-divider); }
.lane { font-weight: 650; }
.lifeline { stroke: var(--vp-c-divider); stroke-width: 2; stroke-dasharray: 6 6; }
.method { font: 500 19px var(--vp-font-family-mono); }
.line { stroke: var(--vp-c-text-3); stroke-width: 2; }
.tip { fill: var(--vp-c-text-3); }
.active { --ink: var(--vp-c-brand-1); }
.active.reply { --ink: var(--vp-c-green-1); }
.highlight { fill: var(--vp-c-brand-soft); }
.reply .highlight { fill: var(--vp-c-green-soft); }
.active :is(.method, .tip) { fill: var(--ink); font-weight: 700; }
.active .line {
  stroke: var(--ink); stroke-width: 3; stroke-dasharray: 11 6;
  animation: travel .85s linear infinite;
  animation-play-state: var(--play, paused);
}
@keyframes travel { to { stroke-dashoffset: -34; } }
.narrow-steps { display: none; }
@container (max-width: 530px) {
  .narrow-steps { display: grid; gap: 4px; padding: 8px; }
  .narrow-steps + svg { display: none; }
  .narrow-steps button {
    display: grid; grid-template-columns: 22px 1fr; align-items: center;
    gap: 7px; text-align: left; padding: 8px 6px; border-radius: 6px;
  }
  .narrow-steps button span:first-child { text-align: center; }
  .narrow-steps small { display: block; color: var(--vp-c-text-2); font-size: 12px; }
  .narrow-steps b { display: block; font: 550 12px/1.6 var(--vp-font-family-mono); overflow-wrap: anywhere; }
  .narrow-steps button[aria-pressed=true] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
  .narrow-steps button.reply[aria-pressed=true] { background: var(--vp-c-green-soft); color: var(--vp-c-green-1); }
  .narrow-steps button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
}
</style>
