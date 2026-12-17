import { Fragment, h } from 'vue'
import SharedTheme from '../../../.vitepress/theme/index.js'
import LinkPreview from '../../../.vitepress/theme/LinkPreview.vue'
import SdkFlow from './SdkFlow.vue'
import './style.css'

export function seriesTheme(pages, { name, image, modelPreview }) {
  return {
    ...SharedTheme,
    enhanceApp(context) {
      SharedTheme.enhanceApp(context)
      context.app.provide('m1Edition', { name, image })
      context.app.component('SdkFlow', SdkFlow)
    },
    Layout: () => h(Fragment, null, [
      h(SharedTheme.Layout),
      h(LinkPreview, { pages, modelPreview }),
    ]),
  }
}
