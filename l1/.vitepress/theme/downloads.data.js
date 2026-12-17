import { statSync } from 'node:fs'

// Both language sites publish the same L1 assets. Read sizes from the actual files.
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

function fileInfo(path) {
  const { size } = statSync(new URL('../../assets/' + path, import.meta.url))
  return {
    path,
    filename: path.split('/').pop(),
    format: path.split('.').pop().toUpperCase(),
    size: size < 1e6 ? Math.round(size / 1000) + ' KB' : (size / 1e6).toFixed(1) + ' MB',
  }
}

export default {
  load() {
    return {
      models: models.map(([model, path, zh, en]) => {
        const resource = path.startsWith('https://') ? { url: path } : fileInfo(path)
        return { model, zh, en, ...resource }
      }),
      images: ['L1', 'L1-W', 'L1 EDU', 'L1-W EDU'].map(model => {
        const stem = 'images/products/' + model.toLowerCase().replace(' ', '-')
        return { model, thumbnail: stem + '-thumb.png', ...fileInfo(stem + '.png') }
      }),
    }
  },
}
