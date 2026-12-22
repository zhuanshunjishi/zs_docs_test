<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'

const props = defineProps({
  docsVersion: { type: String, required: true },
  sdkVersion: String,
  screenMenu: Boolean,
  english: Boolean,
})
const route = useRoute()
const picker = ref(null)
const trigger = ref(null)
const open = ref(false)
const latest = withBase('/').replace(/v0\.1\/$/, '')

function selectVersion(version) {
  close()
  if (version === props.docsVersion) return
  if (version === 'V1.0') {
    window.location.assign(latest)
    return
  }
  // The archive consumes this history entry once, before its first paint.
  history.pushState({ openDocsArchive: true }, '', latest + 'v0.1/')
  window.location.reload()
}

function dismiss() {
  open.value = false
}

function close() {
  dismiss()
  trigger.value?.focus()
}

function outside(event) {
  if (!picker.value?.contains(event.target)) dismiss()
}

function toggle() {
  open.value = !open.value
}

watch(() => route.path, dismiss)
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <div ref="picker" class="docs-version picker" :class="{ 'screen-menu': screenMenu }"
       @keydown.esc.stop.prevent="close">
    <button ref="trigger" type="button" class="version-trigger" :aria-expanded="open"
            :aria-label="(english ? 'Documentation version ' : '文档版本 ') + docsVersion"
            @click="toggle">
      {{ docsVersion }} <span :class="open ? 'vpi-chevron-up' : 'vpi-chevron-down'" aria-hidden="true" />
    </button>
    <span v-if="sdkVersion" class="sdk">SDK {{ sdkVersion }}</span>
    <div v-if="open" class="versions">
      <div class="caption">{{ english ? 'Documentation version' : '文档版本' }}</div>
      <button v-for="version in ['V1.0', 'V0.1']" :key="version" type="button"
              :aria-current="docsVersion === version ? 'true' : undefined" @click="selectVersion(version)">
        {{ version }}<span v-if="docsVersion === version" class="check" aria-hidden="true"></span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.docs-version {
  display: flex;
  align-items: center;
  padding: 0 12px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.screen-menu {
  min-height: 49px;
  padding: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.picker { position: relative; gap: 8px; }
.picker .version-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  height: 32px;
  color: var(--vp-c-text-1);
  font-weight: 600;
  border-radius: 7px;
}
.sdk, .caption { font-size: 12px; color: var(--vp-c-text-2); }
.picker button:hover { background: var(--vp-c-bg-soft); }
.picker button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.picker button[aria-expanded="true"], .versions button[aria-current] {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.version-trigger :is(.vpi-chevron-down, .vpi-chevron-up) { font-size: 14px; }
.versions {
  position: absolute;
  z-index: 5;
  top: calc(50% + 24px);
  left: 4px;
  min-width: 166px;
  padding: 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
}
.caption { padding: 4px 10px 6px; line-height: 20px; }
.versions button {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  padding: 0 11px;
  height: 38px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.versions button + button { margin-top: 3px; }
.check {
  width: 11px;
  height: 6px;
  border: solid currentColor;
  border-width: 0 0 2px 2px;
  transform: rotate(-45deg);
}
.picker.screen-menu { flex-wrap: wrap; padding: 6px 0; }
.screen-menu .version-trigger { min-height: 40px; }
.screen-menu .versions { position: static; width: 100%; box-shadow: none; }
.screen-menu .versions button { height: 44px; }
@media (min-width: 768px) and (max-width: 819px) {
  .picker:not(.screen-menu) .sdk { display: none; }
}
</style>
