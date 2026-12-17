import { withBase } from 'vitepress'
import dimensions from '../../assets/product/m1-dimensions.png'
import urdfImage from '../../assets/product/m1-urdf.png'
import product from '../../../pages/assets/m1.png'
import thumbnail from '../../../pages/assets/m1-preview.webp'

export function asset(path) {
  if (path === 'product/m1-dimensions.png') return dimensions
  if (path === 'm1.png') return product
  if (path === 'm1-preview.webp') return thumbnail
  return withBase('/assets/' + path)
}

const urdfDirectory = 'https://github.com/zsibot/genisom_model/tree/main/genisom_m1'
const exteriorModel = 'm1-exterior-model.zip'

export function modelPreview(url, lang) {
  const english = lang === 'en'
  if (url.origin + url.pathname.replace(/\/$/, '') === urdfDirectory) {
    return {
      title: english ? 'M1 · URDF model' : 'M1 · URDF 模型',
      detail: 'GitHub · genisom_m1.urdf',
      models: [{ name: 'M1', image: urdfImage }],
    }
  }

  if (url.origin !== window.location.origin || url.pathname !== withBase('/assets/downloads/' + exteriorModel)) return
  return {
    title: english ? 'M1 · Exterior CAD model' : 'M1 · 外观模型',
    detail: (english ? 'Product illustration · ' : '产品示意图 · ') + exteriorModel,
    models: [{ name: 'M1', image: thumbnail }],
  }
}
