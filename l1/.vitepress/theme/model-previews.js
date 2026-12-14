import { withBase } from 'vitepress'
import l1Cad from '../../assets/images/model-previews/l1-cad.webp'
import l1WCad from '../../assets/images/model-previews/l1-w-cad.webp'
import l1EduCad from '../../assets/images/model-previews/l1-edu-cad.webp'
import l1Urdf from '../../assets/images/model-previews/l1-urdf.webp'
import l1WUrdf from '../../assets/images/model-previews/l1-w-urdf.webp'

// Static renders of the linked STEP geometry and the URDF visual meshes.
const cad = {
  'zsl-1-exterior-model.stp': { name: 'L1', image: l1Cad },
  'l1-w-exterior-model.zip': { name: 'L1-W', image: l1WCad },
  'l1-edu-exterior-model.step': { name: 'L1 EDU', image: l1EduCad, expansion: true },
}

const repository = 'https://github.com/zsibot/genisom_model'
const urdf = {
  'zsl-1': { name: 'L1', image: l1Urdf, filename: 'ZSL-1.urdf' },
  'zsl-1w': { name: 'L1-W', image: l1WUrdf, filename: 'ZSL-1W.urdf' },
}

export function modelPreview(url, lang) {
  const english = lang === 'en'
  const downloads = withBase('/assets/downloads/')
  if (url.origin === window.location.origin && url.pathname.startsWith(downloads)) {
    const filename = url.pathname.slice(downloads.length)
    if (!Object.hasOwn(cad, filename)) return null

    const model = cad[filename]
    const description = model.expansion
      ? (english ? 'Expansion module' : '上装模型')
      : (english ? 'Exterior CAD model' : '外观模型')
    return { title: model.name + ' · ' + description, detail: filename, models: [model] }
  }

  const address = url.origin + url.pathname.replace(/\/$/, '')
  if (address === repository) {
    return {
      title: 'Genisom Model',
      detail: english ? 'GitHub · URDF and meshes' : 'GitHub · URDF 与配套网格',
      models: Object.values(urdf),
    }
  }

  const directory = repository + '/tree/main/'
  if (!address.startsWith(directory)) return null
  const folder = address.slice(directory.length)
  if (!Object.hasOwn(urdf, folder)) return null

  const model = urdf[folder]
  return {
    title: model.name + (english ? ' · URDF model' : ' · URDF 模型'),
    detail: 'GitHub · ' + model.filename,
    models: [model],
  }
}
