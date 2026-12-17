<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const { lang } = useData()
const en = computed(() => lang.value === 'en')
const model = ref('')
const query = ref('')

const devices = ['M1', 'M1F', 'M1-Pro', 'M1F-Pro', 'M1-Ultra', 'M1F-Ultra']
const groups = [
  ['06-01-connection-and-device-info', 'sdkclient',
    ['SDKClient', '~SDKClient']],
  ['06-01-connection-and-device-info', 'connect',
    ['Connect']],
  ['06-01-connection-and-device-info', 'disconnect',
    ['Disconnect']],
  ['06-01-connection-and-device-info', 'isconnected',
    ['IsConnected']],
  ['06-01-connection-and-device-info', 'getconnectionstate',
    ['GetConnectionState']],
  ['06-03-data-reporting', ['回调设置', 'callback-settings'],
    ['SetControlCallback', 'SetDataCallback']],
  ['06-01-connection-and-device-info', ['版本和设备信息', 'version-and-device-information'],
    ['Version', 'ProtocolVersion', 'SystemVersion', 'GetDeviceInfo']],
  ['06-02-robot-control', 'softemergencystop',
    ['SoftEmergencyStop']],
  ['06-02-robot-control', ['姿态控制', 'posture-control'],
    ['StandUp', 'Walk', 'BalanceStandUp', 'LieDown', 'Stair', 'Crawl', 'CrawlWalk', 'Climb', 'Gait', 'Slim', 'PosControl', 'ReverseHeadTail']],
  ['06-02-robot-control', 'setspeed',
    ['SetSpeed']],
  ['06-02-robot-control', ['姿态控制', 'posture-control'],
    ['Locked', 'SkWalk', 'Sand']],
  ['06-05-peripherals-and-camera', ['灯光与感知开关', 'lights-and-sensor-switches'],
    ['FrontLight', 'BackLight', 'AutoModeLight', 'ObstacleAvoidance']],
  ['06-02-robot-control', null,
    ['PosMove', 'Move', 'MoveVelocity', 'Turn', 'ControlHead', 'HighLowStance']],
  ['06-03-data-reporting', ['数据上报配置', 'data-reporting-configuration'],
    ['SetImuConfig', 'SetLuxConfig', 'SetMcConfig', 'SetSpeedReportConfig', 'SetJointStateConfig']],
  ['06-02-robot-control', null,
    ['TakeControl', 'ReleaseControl']],
  ['06-05-peripherals-and-camera', 'updatecamerabitrate',
    ['UpdateCameraBitrate']],
  ['06-04-dock-and-tasks', ['任务和机器状态', 'task-and-robot-states'],
    ['StartRechargeTask', 'StopRechargeTask', 'StartUnDockTask', 'StopUnDockTask']],
  ['05-sdk-control-flow-and-task-handling', ['远程和空闲状态切换', 'switching-between-remote-and-idle-states'],
    ['SwitchIdleState', 'SwitchRemoteState']],
  ['06-05-peripherals-and-camera', null,
    ['SetPeriphPower', 'GetPeriphPower', 'SetLedAutoMode', 'GetLedAutoMode', 'SetLedCommand']],
  ['09-lowlevel', 'session',
    ['EnterLowlevel', 'QueryLowlevelState', 'ExitLowlevel', 'JointControl', 'OnLowlevelStateData']],
]
const entries = groups.flatMap(([page, heading, methods]) =>
  methods.map(name => ({ page, heading, name })))

const filtered = computed(() => {
  const phrase = query.value.trim().replace(/\(\)$/, '').toLowerCase()
  return entries.filter(item => item.name.toLowerCase().includes(phrase))
})
const columns = computed(() => model.value ? [model.value] : devices)

function destination({ page, heading, name }) {
  const fragment = Array.isArray(heading) ? heading[en.value ? 1 : 0] : heading
  return withBase('/md/' + page + '.html#' + (fragment || name.toLowerCase()))
}

</script>

<template>
  <section class="m1-capabilities" :aria-label="en ? 'Model support' : '机型支持情况'">
    <div class="tools">
      <select v-model="model" :aria-label="en ? 'Device type' : '选择设备类型'">
        <option value="">{{ en ? 'All device types' : '全部设备类型' }}</option>
        <option v-for="device in devices" :key="device" :value="device">{{ device }}</option>
      </select>
      <input v-model="query" type="search" :aria-label="en ? 'Filter by API name' : '按接口名筛选'"
        :placeholder="en ? 'Filter APIs, e.g. BackLight' : '筛选接口，例如 BackLight'">
      <span role="status">{{ filtered.length }} / {{ entries.length }}</span>
    </div>
    <div v-if="filtered.length" class="matrix" tabindex="0" :aria-label="en ? 'API support by device' : '按设备查看接口能力'">
      <table>
        <thead>
          <tr>
            <th scope="col">{{ en ? 'API' : '接口' }}</th>
            <th v-for="device in columns" :key="device" scope="col">{{ device }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in filtered" :key="entry.name">
            <th scope="row">
              <a :href="destination(entry)">{{ entry.name }}()</a>
            </th>
            <td v-for="device in columns" :key="device">
              <span class="yes" :aria-label="en ? 'Supported' : '支持'">✓</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else>{{ en ? 'No matching API. Clear the filter to see all entries.' : '没有匹配的接口，清空搜索框可查看全部。' }}</p>
  </section>
</template>

<style scoped>
.m1-capabilities { margin: 18px 0 26px; }
.tools { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
.tools :is(select, input) {
  min-width: 0;
  max-width: 100%;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 7px 10px;
  font: inherit;
  font-size: 14px;
}
select { appearance: auto; }
input { flex: 1 1 175px; }
.tools span { font-size: 13px; color: var(--vp-c-text-2); }
.matrix { max-height: min(58vh, 500px); overflow: auto; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.m1-capabilities :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: -2px; }
.matrix table { display: table; width: 100%; margin: 0; border-collapse: separate; border-spacing: 0; }
.matrix :is(td, th) { padding: 6px 10px; white-space: nowrap; text-align: center; border-width: 0 1px 1px 0; font-size: 13px; }
.matrix th { position: sticky; background: var(--vp-c-bg-soft); }
.matrix thead th { top: 0; z-index: 2; }
.matrix th:first-child { left: 0; text-align: left; }
.matrix thead th:first-child { z-index: 3; }
.matrix tbody th { font: 12px/1.7 var(--vp-font-family-mono); z-index: 1; background: var(--vp-c-bg); }
.matrix .yes { color: var(--vp-c-green-1); font-weight: 600; }
@media (max-width: 520px) {
  .tools input { order: 3; flex-basis: 100%; }
  .tools span { margin-left: auto; }
  .matrix tbody th { min-width: 148px; font-size: 11.5px; }
}
</style>
