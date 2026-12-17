import { statSync } from 'node:fs'

const variants = [
  { model: 'L2', folder: 'genisom_l2', cad: 'l2-exterior-model.stp' },
  { model: 'L2-W', folder: 'genisom_l2_w' },
  { model: 'L2-W Ultra', folder: 'genisom_l2_w_ultra', cad: 'l2-w-ultra-exterior-model.stp' },
]

function modelFiles({ model, folder, cad }) {
  const repository = 'https://github.com/zsibot/genisom_model'
  const urdf = {
    model,
    zh: 'URDF 模型',
    en: 'URDF model',
    filename: folder + '.urdf',
    url: repository + '/tree/main/' + folder,
    fileUrl: repository + '/blob/main/' + folder + '/urdf/' + folder + '.urdf',
  }
  if (!cad) return [urdf]
  const exterior = {
    model,
    zh: '外观模型',
    en: 'Exterior CAD model',
    ...fileInfo('downloads/' + cad),
  }
  return [exterior, urdf]
}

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
      models: variants.flatMap(modelFiles),
      images: variants.map(({ model }) => {
        const path = 'product/' + model.toLowerCase().replace(' ', '-') + '.png'
        return { model, thumbnail: path, ...fileInfo(path) }
      }),
    }
  },
}
