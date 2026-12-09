import { Fragment, h } from 'vue'
import SharedTheme from '../../../.vitepress/theme/index.js'
import LinkPreview from './LinkPreview.vue'
import { useSpecificationTableDrag } from './specification-table-drag.js'
import './style.css'

export default {
  ...SharedTheme,
  Layout: {
    setup() {
      useSpecificationTableDrag()
      return () => h(Fragment, null, [h(SharedTheme.Layout), h(LinkPreview)])
    },
  },
}
