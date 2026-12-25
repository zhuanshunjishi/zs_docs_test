import { catalog } from '../../../.vitepress/downloads/catalog.mjs'

const models = [
  ['L1', 'images/dimensions/zsl-1-dimensions.png', '尺寸与安装孔位图', 'Dimensions and mounting holes'],
  ['L1', 'downloads/zsl-1-payload-design-reference.pdf', '负载能力设计参考', 'Payload design reference'],
  ['L1', 'downloads/zsl-1-exterior-model.stp', '外观模型', 'Exterior CAD model'],
  ['L1', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l1', 'URDF 模型', 'URDF model'],
  ['L1-W', 'downloads/l1-w-exterior-model.zip', '外观模型（内含 STP）', 'Exterior CAD model (STP inside)'],
  ['L1-W', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l1_w', 'URDF 模型', 'URDF model'],
  ['L1 EDU', 'downloads/l1-edu-exterior-model.step', '外观模型', 'Exterior CAD model'],
  ['L1 EDU', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l1_edu', 'URDF 模型', 'URDF model'],
  ['L1-W EDU', 'https://github.com/zsibot/genisom_model/tree/main/genisom_l1_w_edu', 'URDF 模型', 'URDF model'],
]

const documents = [
  ['maker', 'L1 Maker', 'l1-maker-brochure', '产品单页', 'Product brochure'],
  ['maker', 'L1 Maker', 'l1-maker-manual', '整机操作手册', 'Robot user manual'],
]

export default {
  load() {
    return catalog('L1', documents, models)
  },
}
