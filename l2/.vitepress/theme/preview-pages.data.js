import { fileURLToPath } from 'node:url'
import { readPreviewPages } from '../preview-pages.mjs'

export default {
  watch: ['../l2/index.md', '../l2/md/*.md', '../l2-en/index.md', '../l2-en/md/*.md'],
  async load() {
    const pages = {}
    for (const site of ['l2', 'l2-en']) {
      pages[site] = await readPreviewPages(fileURLToPath(new URL('../../../' + site + '/', import.meta.url)))
    }
    return pages
  },
}
