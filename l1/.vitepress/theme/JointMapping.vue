<script setup>
import { useData } from 'vitepress'

const { lang } = useData()
const legs = [
  { code: 'FR', zh: '右前腿', en: 'Front right', high: 1, low: 0, key: 'LEG_FRONT_RIGHT' },
  { code: 'FL', zh: '左前腿', en: 'Front left',  high: 0, low: 1, key: 'LEG_FRONT_LEFT' },
  { code: 'RR', zh: '右后腿', en: 'Rear right',  high: 3, low: 2, key: 'LEG_BACK_RIGHT' },
  { code: 'RL', zh: '左后腿', en: 'Rear left',   high: 2, low: 3, key: 'LEG_BACK_LEFT' },
]
</script>

<template>
  <div class="joint-readings">
    <table :aria-label="lang === 'en' ? 'Abduction angle by physical leg, in radians' : '按实体腿查髋外展角，单位为弧度'">
      <thead>
        <tr>
          <th scope="col">{{ lang === 'en' ? 'Physical leg' : '实体腿' }}</th>
          <th scope="col">HighLevel</th>
          <th scope="col">LowLevel</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="leg in legs" :key="leg.code">
          <th scope="row">{{ lang === 'en' ? leg.en : leg.zh }} <span>{{ leg.code }}</span></th>
          <td>
            <span class="mobile-api" aria-hidden="true">HighLevel</span>
            <code>GetLegAbadJoint()[{{ leg.high }}]</code>
          </td>
          <td>
            <span class="mobile-api" aria-hidden="true">LowLevel</span>
            <code>state.legs[{{ leg.low }}].abad.p</code>
            <span class="enum">{{ leg.key }} = {{ leg.low }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.joint-readings {
  container-type: inline-size;
  margin: 16px 0;
}

.joint-readings table {
  display: table;
  width: 100%;
  margin: 0;
  line-height: 1.5;
}

.joint-readings :is(th, td) {
  text-align: left;
  padding: 11px 14px;
}

.joint-readings tbody th {
  white-space: nowrap;
  background: inherit;
  color: var(--vp-c-text-1);
}

.joint-readings th span {
  margin-inline-start: 4px;
  color: var(--vp-c-brand-1);
}

.joint-readings td code {
  padding: 0;
  background: none;
  color: var(--vp-c-text-1);
  font-size: 13px;
  white-space: nowrap;
}

.enum {
  display: block;
  margin-top: 3px;
  color: var(--vp-c-text-2);
  font: 12px/1.5 var(--vp-font-family-mono);
}

.mobile-api { display: none }

@container (max-width: 553px) {
  .joint-readings table, .joint-readings tbody { display: block }
  .joint-readings thead {
    position: absolute;
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
    white-space: nowrap;
  }
  .joint-readings tbody tr {
    display: block;
    background: var(--vp-c-bg);
    border: 1px solid var(--vp-c-divider);
  }
  .joint-readings tr + tr { border-top: 0 }
  .joint-readings tbody th {
    display: block;
    padding: 7px 10px;
    background: var(--vp-c-bg-soft);
    border: 0;
  }
  .joint-readings td {
    display: grid;
    grid-template-columns: 80px 1fr;
    padding: 8px 10px;
    border: 0;
  }
  .joint-readings td + td { padding-top: 0 }
  .mobile-api { display: block; font-size: 13px; color: var(--vp-c-text-2) }
  .enum { grid-column: 2 }
}

@container (max-width: 280px) {
  .joint-readings td { display: block }
  .joint-readings td code { white-space: normal; overflow-wrap: anywhere }
}
</style>
