import { withBase } from 'vitepress'
import { data } from './downloads.data.js'
import l2 from '../../assets/product/l2.png'
import l2w from '../../assets/product/l2-w.png'
import ultra from '../../assets/product/l2-w-ultra.png'
import l2Cad from '../../assets/model-previews/l2-cad.webp'
import ultraCad from '../../assets/model-previews/l2-w-ultra-cad.webp'
import l2Urdf from '../../assets/model-previews/urdf/genisom_l2.png'
import l2wUrdf from '../../assets/model-previews/urdf/genisom_l2_w.png'
import ultraUrdf from '../../assets/model-previews/urdf/genisom_l2_w_ultra.png'

const products = {
  'product/l2.png': l2,
  'product/l2-w.png': l2w,
  'product/l2-w-ultra.png': ultra,
}

export function asset(path) {
  return products[path] ?? withBase('/assets/' + path)
}

const models = {
  'l2-exterior-model.stp': { name: 'L2', image: l2Cad },
  'l2-w-ultra-exterior-model.stp': { name: 'L2-W Ultra', image: ultraCad },
}

const urdfImages = { 'L2': l2Urdf, 'L2-W': l2wUrdf, 'L2-W Ultra': ultraUrdf }
const urdfFiles = data.models.filter(file => file.url)

export function modelPreview(url, lang) {
  const address = url.origin + url.pathname.replace(/\/$/, '')
  const urdf = urdfFiles.find(file => file.url === address || file.fileUrl === address)
  if (urdf) {
    return {
      title: urdf.model + (lang === 'en' ? ' · URDF model' : ' · URDF 模型'),
      detail: 'GitHub · ' + urdf.filename,
      models: [{ name: urdf.model, image: urdfImages[urdf.model] }],
    }
  }

  const downloads = withBase('/assets/downloads/')
  if (url.origin !== window.location.origin || !url.pathname.startsWith(downloads)) return
  const filename = url.pathname.slice(downloads.length)
  if (!Object.hasOwn(models, filename)) return
  const model = models[filename]
  return {
    title: model.name + (lang === 'en' ? ' · Exterior CAD model' : ' · 外观模型'),
    detail: filename,
    models: [model],
  }
}
