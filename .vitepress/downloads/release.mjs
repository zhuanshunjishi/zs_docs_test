import { existsSync, readFileSync, statSync } from 'node:fs'

export const releaseTag = 'docs-assets-v1.0'
export const assetFolder = new URL('../../release-assets/' + releaseTag + '/', import.meta.url)
export const pdfSizes = JSON.parse(readFileSync(new URL('./pdf-sizes.json', import.meta.url), 'utf8'))

// The local review uses the same filenames as the separately published release.
export const localPdfs = existsSync(assetFolder) && process.env.GITHUB_ACTIONS !== 'true' && !process.env.DOCS_DOWNLOAD_BASE_URL
const release = 'https://github.com/zsibot/genisom_docs/releases/download/' + releaseTag
const downloads = process.env.DOCS_DOWNLOAD_BASE_URL || (localPdfs ? 'release-assets/' + releaseTag : release)
const previews = process.env.DOCS_PDF_PREVIEW_BASE_URL || downloads

export function pdfLocation(filename) {
  if (localPdfs) {
    const { size } = statSync(new URL(filename, assetFolder))
    if (size !== pdfSizes[filename]) throw new Error('Check PDF size for ' + filename)
  }
  return {
    path: downloads.replace(/\/$/, '') + '/' + filename,
    preview: previews.replace(/\/$/, '') + '/' + filename,
  }
}
