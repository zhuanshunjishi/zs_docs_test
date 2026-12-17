<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { lang } = useData()
const t = (zh, en) => lang.value === 'en' ? en : zh
const selected = ref('StandUp')
const states = [
  ['StandUp', 'WALK'], ['Walk', 'WALK'], ['BalanceStandUp', 'BALANCE_STAND'],
  ['LieDown', 'LIE_DOWN'], ['Stair', 'STAIR'], ['Crawl', 'CRAWL'],
  ['CrawlWalk', 'CRAWL_WALK'], ['Climb', 'CLIMB'], ['Gait', 'GAIT'],
  ['Slim', 'SLIM'], ['PosControl', 'POS_CONTROL'], ['Locked', 'LOCKED'],
  ['SkWalk', 'SK_WALK'], ['Sand', 'SAND'],
]
const status = computed(() => states.find(([name]) => name === selected.value)[1])
const hint = computed(() => {
  switch (selected.value) {
    case 'StandUp':
      return t('起立过程中可见 STAND_UP。确认新状态为 WALK 后，再检查移动条件。',
        'STAND_UP marks an ongoing transition. Wait for a fresh WALK report before checking readiness to move.')
    case 'BalanceStandUp':
      return t('平衡站立时可调整机身横滚、探头和站姿高度。', 'Balance stand allows roll, head movement, and stance height adjustments.')
    case 'PosControl':
      return t('位控姿态下通过 PosMove() 设置目标位姿。', 'Use PosMove() to set the body pose in position control mode.')
    case 'LieDown':
    case 'Crawl':
      return t('当前为静止姿态。使用移动命令前需要切换到支持移动的姿态。', 'This posture is stationary. Switch to a mobile posture before requesting motion.')
    case 'Locked':
      return t('锁定时维持当前关节位置，切换到其他姿态时解除。', 'Locking holds joint positions. Switching to another posture releases the lock.')
    case 'SkWalk':
      return t('同膝姿态的返回路径受限，按当前固件核对可用切换。', 'Check the supported return transition for this firmware before leaving the matching-knee posture.')
    default:
      return t('确认本次姿态、控制权、故障与急停状态后再继续操作。', 'Check the current posture, ownership, faults, and stop states before proceeding.')
  }
})
const reference = withBase('/md/07-callbacks-data-types-and-status-reference.html')
</script>

<template>
  <figure id="motion-guide" class="motion-guide">
    <label>
      <strong>{{ t('查询姿态切换结果', 'Look up a posture transition') }}</strong>
      <select v-model="selected">
        <option v-for="[name] in states" :key="name" :value="name">{{ name }}()</option>
      </select>
    </label>
    <div aria-live="polite">
      <div class="sequence">
        <div><small>DogHandler</small><code>{{ selected }}()</code></div>
        <span aria-hidden="true">→</span>
        <div><small>IDogControlCallback</small><a :href="reference + '#idogcontrolcallback'">On{{ selected }}()</a></div>
        <span aria-hidden="true">→</span>
        <div><small>RobotState.motion_status</small><a :href="reference + '#motionstatus'">MOTION_STATUS_{{ status }}</a></div>
      </div>
      <p>{{ hint }}</p>
    </div>
    <figcaption>{{ t('选择接口只切换示意图。实际完成情况请读取设备新上报的状态。', 'This selector updates the diagram only. Verify the result using a fresh device report.') }}</figcaption>
  </figure>
</template>

<style scoped>
.motion-guide { border: 1px solid var(--vp-c-divider); border-radius: 10px; padding: 14px; font-size: 14px; margin: 18px 0; }
label, .sequence { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; justify-content: space-between; }
select { appearance: auto; color: var(--vp-c-text-1); background: var(--vp-c-bg-soft); border-radius: 5px; padding: 7px 8px; max-width: 100%; }
select:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.sequence { margin: 18px 0; text-align: center; font-size: 13px; }
.sequence div { display: grid; gap: 6px; flex: 1 1 0; min-width: 0; overflow-wrap: anywhere; }
.sequence div:last-child { flex-grow: 1.55; }
.sequence small, figcaption { color: var(--vp-c-text-2); font-size: 12px; }
.sequence a { font-family: var(--vp-font-family-mono); }
.sequence span { color: var(--vp-c-green-1); font-size: 18px; }
.motion-guide p { margin: 0 0 8px; background: var(--vp-c-brand-soft); padding: 9px 12px; line-height: 1.6; border-radius: 6px; }
@media (max-width: 680px) {
  .sequence { flex-direction: column; gap: 4px; }
  .sequence span { transform: rotate(90deg); }
  .sequence div { gap: 2px; }
}
</style>
