import { statSync } from 'node:fs'
import { pdfSizes, pdfLocation } from './release.mjs'

function sizeLabel(bytes) {
  return bytes < 1e6 ? Math.round(bytes / 1000) + ' KB' : (bytes / 1e6).toFixed(1) + ' MB'
}

function document([group, model, stem, zh, en, editions = { zh: [], en: [] }]) {
  const versions = Object.entries(editions).map(([language, models]) => {
    const filename = stem + '-' + language + '.pdf'
    const bytes = pdfSizes[filename]
    if (!bytes) throw new Error('Missing download metadata for ' + filename)
    return { filename, language, models, size: sizeLabel(bytes), ...pdfLocation(filename) }
  })
  return { group, models: model ? [model].flat() : [], zh, en, versions }
}

// Only the public model drawings and CAD files already shipped with the site live under assets.
export function catalog(series, documents, resources) {
  const assets = new URL('../../' + series.toLowerCase() + '/assets/', import.meta.url)
  const models = resources.map(([model, path, zh, en]) => {
    if (path.startsWith('https://')) return { model, zh, en, url: path }
    const { size } = statSync(new URL(path, assets))
    const filename = path.split('/').pop()
    const format = filename.split('.').pop().toUpperCase()
    return { model, zh, en, path, filename, format, size: sizeLabel(size) }
  })
  return { series, documents: documents.map(document), models }
}
