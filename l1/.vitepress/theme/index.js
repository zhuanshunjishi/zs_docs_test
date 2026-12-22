import { Fragment, h } from 'vue'
import SharedTheme from '../../../.vitepress/theme/index.js'
import LinkPreview from '../../../.vitepress/theme/LinkPreview.vue'
import pages from './LinkPreviewPages.json'
import { modelPreview } from './model-previews.js'
import { useSpecificationTableDrag } from './specification-table-drag.js'
import '../../../.vitepress/theme/compact-nav.css'
import './style.css'

export default {
  ...SharedTheme,
  Layout: {
    setup() {
      useSpecificationTableDrag()
      return () => h(Fragment, null, [h(SharedTheme.Layout), h(LinkPreview, { pages, modelPreview })])
    },
  },
}
