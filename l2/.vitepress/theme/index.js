import { Fragment, h } from 'vue'
import SharedTheme from '../../../.vitepress/theme/index.js'
import LinkPreview from '../../../.vitepress/theme/LinkPreview.vue'
import { data as pages } from './preview-pages.data.js'
import { modelPreview } from './model-previews.js'
import SdkCommunication from './SdkCommunication.vue'
import CableReference from './CableReference.vue'
import SdkFlow from './SdkFlow.vue'
import '../../../.vitepress/theme/compact-nav.css'
import './style.css'

export default {
  ...SharedTheme,
  enhanceApp(context) {
    SharedTheme.enhanceApp(context)
    context.app.component('SdkFlow', SdkFlow)
    context.app.component('SdkCommunication', SdkCommunication)
    context.app.component('CableReference', CableReference)
  },
  Layout: () => h(Fragment, null, [h(SharedTheme.Layout), h(LinkPreview, { pages, modelPreview })]),
}
