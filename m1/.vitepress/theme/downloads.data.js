import { catalog } from '../../../.vitepress/downloads/catalog.mjs'

const models = [
  ['M1', 'product/m1-dimensions.png', '外形尺寸图', 'Dimension drawing'],
  ['M1', 'downloads/m1-mounting-space-reference.pdf', '上装空间推荐示意图', 'Payload mounting space'],
  ['M1', 'downloads/m1-payload-design-reference.pdf', '负载能力设计参考', 'Payload capacity reference'],
  ['M1', 'downloads/m1-exterior-model.zip', '外观模型（含 STP）', 'Exterior model (STP)'],
  ['M1', 'https://github.com/zsibot/genisom_model/tree/main/genisom_m1', 'URDF 模型', 'URDF model'],
]

const documents = [
  // The English brochure lists M1 and M1 Pro. Only the Chinese edition includes Ultra.
  ['products', null, 'm1-brochure', '产品单页', 'Product brochure', { zh: [], en: ['M1', 'M1 Pro'] }],
  ['guides', 'M1', 'm1-manual', '整机操作手册', 'Robot user manual'],
  ['guides', 'M1 Pro', 'm1-pro-manual', '整机操作手册', 'Robot user manual'],
  ['guides', 'M1 Ultra', 'm1-ultra-manual', '整机操作手册', 'Robot user manual'],
  ['models', ['M1 Pro', 'M1 Ultra'], 'm1-pro-ultra-payload', '负载能力设计参考', 'Payload capacity reference', { zh: [] }],
  ['models', ['M1 Pro', 'M1 Ultra'], 'm1-pro-ultra-mounting', '上装空间推荐图', 'Payload mounting space', { zh: [] }],
]

export default {
  load() {
    return catalog('M1', documents, models)
  },
}
