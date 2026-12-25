import { catalog } from '../../../.vitepress/downloads/catalog.mjs'

const models = [
  ['L2', 'downloads/l2-exterior-model.stp', '外观模型', 'Exterior CAD model'],
  ['L2', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l2', 'URDF 模型', 'URDF model'],
  ['L2-W', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l2_w', 'URDF 模型', 'URDF model'],
  ['L2-W Ultra', 'downloads/l2-w-ultra-exterior-model.stp', '外观模型', 'Exterior CAD model'],
  ['L2-W Ultra', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l2_w_ultra', 'URDF 模型', 'URDF model'],
]

const documents = [
  ['products', null, 'l2-brochure', '产品单页', 'Product brochure'],
  ['guides', null, 'l2-manual', '整机操作手册', 'Robot user manual', { zh: [] }],
  ['drawings', null, 'l2-payload-mounting', '背载加装尺寸图', 'Payload mounting dimensions', { zh: [] }],
]

export default {
  load() {
    return catalog('L2', documents, models)
  },
}
