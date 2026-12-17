<script setup>
import { useData } from 'vitepress'
import SdkMigration from './SdkMigration.vue'

defineProps({ variant: { type: String, required: true } })
const { lang } = useData()
const flows = {
  recovery: [
    { title: ['逻辑会话失效', 'Logical session lost'], steps: [
      ['session_recovery.enabled', '默认开启，在原通道重新握手', 'On by default. Reuse the existing transport.'],
      ['HANDSHAKING', '重新握手并等待新的有效状态', 'Repeat the handshake and await a fresh state report.'],
    ], error: 'SessionLost · 10005' },
    { title: ['传输通道故障', 'Transport failure'], steps: [
      ['auto_reconnect', '默认关闭，开启后尝试重建通道', 'Off by default. Enable to rebuild the transport.'],
      ['RECONNECTING', '重建后重新握手并等待新的有效状态', 'Reconnect, repeat the handshake, and await fresh state.'],
    ], error: 'TransportLost · 10006' },
  ],
  levels: [
    { title: ['整机控制', 'High-level control'], steps: [
      ['SDKClient', '连接后核对新状态和控制权', 'Check fresh state and control ownership'],
      ['DogHandler', '按当前模式提交姿态、速度或任务请求', 'Choose a command for the current mode'],
      ['WriteHandler / error_code', '异步检查发送回调，同步检查返回值', 'Check the async send callback or sync return value'],
      ['RobotState / TaskStateInfo', '结合应答和状态确认执行结果', 'Verify the outcome with state or task reports'],
    ] },
    { title: ['关节控制', 'Lowlevel control'], steps: [
      ['EnterLowlevel() → granted', '核对本次会话的关节和 IMU 名称', 'Check the negotiated joint and IMU names'],
      ['OnLowlevelStateData()', '先核验首帧，按实测状态初始化全部目标', 'Validate the first frame and initialize all targets'],
      ['JointControl() ↔ LowlevelStateData', '8083 发送目标，8084 持续收反馈。无逐帧应答', 'Send to 8083 and monitor 8084. No per-frame ACK.'],
      ['ExitLowlevel()', '停止发送后退出。断连或失效时清除缓存', 'Stop sending, then exit. Clear targets on loss.'],
    ] },
  ],

  tasks: [
    { title: ['回充 · RECHARGING', 'Recharge · RECHARGING'], steps: [
      ['STARTING', '开始回充任务', 'The recharge task starts'],
      ['RUNNING', '观察回充进度与充电反馈，充电期间可持续运行', 'Monitor progress and charging feedback. The task can remain active while charging.'],
    ] },
    { title: ['离桩 · UNDOCK', 'Undock · UNDOCK'], steps: [
      ['STARTING → RUNNING', '离桩任务开始执行', 'Undocking is in progress'],
      ['SUCCESS', '离桩任务正常完成', 'Undocking completed successfully'],
    ] },
  ],
  callbacks: [
    { title: ['配置应答', 'Configuration acknowledgment'], steps: [
      ['SetSpeedReportConfig()', '应用提交速度上报配置', 'Submit speed reporting settings'],
      ['OnSpeedReportConfig()', '控制应答返回开关和频率', 'Read the acknowledged switch and frequency'],
    ] },
    { title: ['实际数据', 'Measurements'], steps: [
      ['OnSpeedData()', '每收到一份速度报告，计数加一', 'Count each speed report on arrival'],
      ['ΔN / Δt', '采样计数增量除以观测时长（秒）', 'Divide the count change by elapsed seconds'],
    ] },
  ],
}
</script>

<template>
  <SdkMigration v-if="variant === 'migration'" />
  <div v-else class="sdk-flow">
    <div v-for="lane in flows[variant]" :key="lane.title[0]" class="lane">
      <strong>{{ lane.title[lang === 'en' ? 1 : 0] }}</strong>
      <div v-for="step in lane.steps" :key="step[0]" class="step">
        <code>{{ step[0] }}</code>
        <span>{{ step[lang === 'en' ? 2 : 1] }}</span>
      </div>
      <div v-if="lane.error" class="failure">
        {{ lang === 'en' ? 'Disabled or failed' : '已关闭或最终失败' }} · {{ lane.error }}
      </div>
    </div>
    <div v-if="variant === 'recovery'" class="success">
      {{ lang === 'en' ? 'Both recovery paths require a successful handshake ACK and a fresh RobotState before CONNECTED.' : '两条恢复路径都要收到成功的握手应答和新的有效 RobotState，才能回到 CONNECTED。' }}
    </div>
  </div>
</template>

<style scoped>
.sdk-flow {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin: 20px 0;
  line-height: 1.55;
  font-size: 14px;
}
.lane {
  padding: 15px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
.lane strong { display: block; margin-bottom: 12px; font-size: 16px; }
.step {
  position: relative;
  padding: 10px 12px;
  background: var(--vp-c-bg-soft);
  border-radius: 6px;
  overflow-wrap: anywhere;
}
.lane:nth-child(2) .step { background: var(--vp-c-brand-soft); }
.sdk-flow .step code {
  display: block;
  padding: 0;
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 600;
  background: transparent;
}
.step span { display: block; color: var(--vp-c-text-2); margin-top: 4px; }
.step + .step { margin-top: 24px; }
.step + .step::before {
  position: absolute;
  top: -24px;
  left: 16px;
  content: '↓';
  font-size: 16px;
  color: var(--vp-c-text-2);
}
.failure { background: var(--vp-c-warning-soft); margin-top: 12px; padding: 8px; border-radius: 6px; }
.success {
  grid-column: 1 / -1;
  border-left: 3px solid var(--vp-c-green-1);
  background: var(--vp-c-green-soft);
  padding: 10px 14px;
}
@media (max-width: 660px) {
  .sdk-flow { grid-template-columns: minmax(0, 1fr); }
}
</style>
