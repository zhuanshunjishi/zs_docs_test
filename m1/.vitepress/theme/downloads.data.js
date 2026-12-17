import { statSync } from 'node:fs'

const resources = [
  ['product/m1-dimensions.png', '外形尺寸图', 'Dimension drawing'],
  ['downloads/m1-mounting-space-reference.pdf', '上装空间推荐示意图', 'Payload mounting space'],
  ['downloads/m1-payload-design-reference.pdf', '负载能力设计参考', 'Payload capacity reference'],
  ['downloads/m1-exterior-model.zip', '外观模型（含 STP）', 'Exterior model (STP)'],
  ['https://github.com/zsibot/genisom_model/tree/main/genisom_m1', 'URDF 模型', 'URDF model'],
]

function fileInfo(path) {
  const base = path === 'm1.png' ? '../../../pages/assets/' : '../../assets/'
  const { size } = statSync(new URL(base + path, import.meta.url))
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
      models: resources.map(([path, zh, en]) => {
        const resource = path.startsWith('https://') ? { url: path } : fileInfo(path)
        return { model: 'M1', zh, en, ...resource }
      }),
      images: [{ model: 'M1', thumbnail: 'm1-preview.webp', ...fileInfo('m1.png') }],
    }
  },
}
