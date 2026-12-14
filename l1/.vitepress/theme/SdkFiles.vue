<script setup>
import { useData } from 'vitepress'

const { lang } = useData()
const t = (zh,en) => lang.value === 'en' ? en : zh

// Each arrow runs from the source of a dependency to the file it references.
function layout(width) {
  const small = width < 500
  const mid = width / 2
  const inset = small ? 7 : 18
  const box = small ? 144 : 237
  const left = inset + box / 2
  const right = width - left
  const half = box / 2
  const h = 64
  const root = 24, target = 148, source = 270, header = 392
  const rootY = root + h / 2, headerY = header + h / 2
  const nodes = [
    { x:left, y:root, name:'CMakeLists.txt', detail:t('根目录', 'SDK root'), step:0 },
    { x:right, y:root, name:'libzsibot.a', detail:'x86_64 / aarch64', step:1 },
    { x:mid, y:target, name:'example/CMakeLists.txt', detail:t('构建两个示例并链接 SDK', 'Build examples and link SDK'), step:2, w:small ? 252 : 297 },
    { x:left, y:source, name:'sdk_control.cpp', detail:'ROLE_SDK', step:3 },
    { x:right, y:source, name:'remote_control.cpp', detail:'ROLE_REMOTE', step:3 },
    { x:left, y:header, name:'zsibot_api.h', detail:'ZsibotExecutor', step:4 },
    { x:right, y:header, name:'zsibot_define.h', detail:'Role · float32_t', step:5 },
  ]
  const leftSide = mid - 36, rightSide = mid + 36
  const arrow = (start, end, label, step, y) => {
    const [x1,y1] = start
    const [x2,y2] = end
    let d, head, lx, ly
    if (y1 === y2) {
      d = `M${x1} ${y1} H${x2}`
      head = `M${x2-6} ${y2-4} l6 4 -6 4`
      lx = mid
      ly = small ? (step === 0 ? 16 : header + h + 16) : y2 - 10
    } else {
      const dir = y2 > y1 ? 1 : -1
      d = `M${x1} ${y1} V${y} H${x2} V${y2}`
      head = `M${x2-4} ${y2-6*dir} l4 ${6*dir} 4 ${-6*dir}`
      lx = (x1+x2) / 2
      ly = y - 8
    }
    return { d, head, lx, ly, label, step }
  }
  const paths = [
    arrow([left+half+3,rootY],[right-half-5,rootY], t('按架构导入','Select by architecture'),0),
    arrow([left,root+h+3],[leftSide,target-5],t('引入示例目录','Add examples'),1,root+96),
    arrow([rightSide,target-3],[right,root+h+5],t('链接静态库','Link library'),2,root+96),
    arrow([leftSide,target+h+3],[left,source-5],t('构建','Build'),2,target+96),
    arrow([rightSide,target+h+3],[right,source-5],t('构建','Build'),2,target+96),
    arrow([left-14,source+h+3],[left-14,header-5],'#include',3,source+100),
    arrow([right,source+h+3],[left+23,header-5],'#include',3,source+100),
    arrow([left+half+3,headerY],[right-half-5,headerY],'#include',4),
  ]
  return {width, height:header+h+(small ? 26 : 17), nodes, paths, box}
}
const layouts = [layout(680),layout(336)]
</script>

<template>
  <figure class="sdk-files" :aria-label="t('SDK 构建、示例和头文件依赖关系','SDK build, example and header dependencies')">
    <svg v-for="plot in layouts" :key="plot.width" :class="plot.width === 680 ? 'wide' : 'narrow'"
         :viewBox="'0 0 ' + plot.width + ' ' + plot.height" role="img">
      <title>{{ t('从 CMake 配置到两个示例的公共接口', 'From CMake to the API shared by both examples') }}</title>
      <desc>{{ t('根工程引入示例目录和静态库。两个示例都包含 zsibot_api.h，后者引用 zsibot_define.h。','CMake imports the library and adds the examples. Both include zsibot_api.h, which includes zsibot_define.h.') }}</desc>
      <g v-for="edge in plot.paths" :key="edge.d" :style="{'--step': edge.step}">
        <path class="wire" :d="edge.d" />
        <path class="tip" :d="edge.head" />
        <path class="pulse" :d="edge.d" pathLength="100" />
        <text class="caption" :x="edge.lx" :y="edge.ly">{{ edge.label }}</text>
      </g>
      <g v-for="node in plot.nodes" :key="node.name" :transform="'translate('+node.x+' '+node.y+')'" :style="{'--step':node.step}">
        <rect class="node" :width="node.w || plot.box" :x="-(node.w || plot.box)/2" height="64" rx="8"/>
        <text class="file" y="26">{{ node.name }}</text>
        <text class="sub" y="47">{{ node.detail }}</text>
      </g>
    </svg>
    <figcaption>
      <code>GetLegAbadJoint()</code>
      <span>→</span>
      <code>abad_joint[1]</code>
      <span>→</span>
      <b>{{ t('右前腿髋外展角', 'Front right ABAD angle') }}</b>
    </figcaption>
  </figure>
</template>

<style scoped>
.sdk-files {
  container-type: inline-size;
  --focus: #345aca;
  --track: #7d8da6;
  --base: var(--vp-c-bg);
  --soft: var(--vp-c-bg-soft);
  background: var(--base);
  margin: 20px 0 24px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
:global(.dark .sdk-files) { --focus: #a5beff; --track: #9ba8c2 }
svg { display: block; width: 100%; font: 14px var(--vp-font-family-base); text-anchor: middle }
.narrow { display: none; max-width: 400px; margin: 0 auto; font-size: 12px }
path { fill:none; stroke:var(--track); stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round }
.tip { stroke-width: 2 }
.node { stroke: var(--vp-c-divider); fill:var(--soft); stroke-width:1.5 }
.file { font: 600 15px var(--vp-font-family-mono); fill:var(--vp-c-text-1) }
.narrow .file { font-size: 12px }
.caption { paint-order:stroke; stroke:var(--base); stroke-width:6px; stroke-linejoin:round; fill:var(--vp-c-text-2) }
.sub { fill:var(--vp-c-text-2) }
.pulse { stroke-width: 4; stroke:var(--focus); stroke-dasharray: 8 112; stroke-dashoffset: 10; opacity:0 }
figcaption { border-top:1px solid var(--vp-c-divider); padding:14px 8px; display:flex; justify-content:center; align-items:center; flex-wrap:wrap; gap:4px 10px; font-size:14px }
figcaption span { color:var(--track) }
figcaption b { color:var(--focus) }
@container (max-width: 547px) {
  .wide { display:none }
  .narrow { display:block }
}
@media screen and (prefers-reduced-motion:no-preference) {
  .node { animation: node-step 10.8s ease infinite; animation-delay:calc(var(--step)*1.8s) }
  .pulse { animation: send-step 10.8s linear infinite; animation-delay:calc(var(--step)*1.8s) }
}
@keyframes send-step {
  0% { stroke-dashoffset: 10; opacity:0 }
  2%,14% { opacity:1 }
  16.6%,100% { stroke-dashoffset:-100; opacity:0 }
}
@keyframes node-step {
  0%,16% { stroke:var(--focus); fill:color-mix(in srgb,var(--focus) 9%,var(--base)) }
  23%,93% { stroke:var(--vp-c-divider); fill:var(--soft) }
}
</style>
