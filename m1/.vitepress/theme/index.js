import { seriesTheme } from './series.js'
import { data as pages } from './preview-pages.data.js'
import { modelPreview } from './resources.js'
import image from '../../../pages/assets/m1-preview.webp'
import '../../../.vitepress/theme/compact-nav.css'

export default seriesTheme(pages, { name: 'M1', image, modelPreview })
