import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createMarkdownRenderer } from 'vitepress'

// Use the same Markdown renderer for heading IDs in the client index and screenshot grid.
export async function readPreviewPages(root) {
  const renderer = await createMarkdownRenderer(root)
  const chapters = (await readdir(join(root, 'md'))).filter(file => file.endsWith('.md'))
  const pages = {}
  for (const file of ['index.md', ...chapters.map(name => 'md/' + name)]) {
    const source = await readFile(join(root, file), 'utf8')
    const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    const tokens = renderer.parse(body, {})
    const headings = []
    const aliases = []
    for (const [index, token] of tokens.entries()) {
      // Old bookmarks placed immediately before a heading share its preview tile.
      if (token.type === 'inline' || token.type === 'html_block') {
        const alias = token.content.trim().match(/^<a id="([^"]+)"><\/a>$/)
        if (alias) aliases.push(alias[1])
        else aliases.length = 0
      }
      if (token.type !== 'heading_open') continue
      const title = tokens[index + 1].children
        .filter(child => child.type === 'text' || child.type === 'code_inline')
        .map(child => child.content).join('').trim()
      headings.push({ id: token.attrGet('id'), aliases: aliases.splice(0), level: token.tag, title })
    }

    const columns = Math.ceil(Math.sqrt(headings.length))
    pages[file.slice(0, -3)] = {
      title: headings[0].title,
      topics: headings.filter(item => item.level === 'h2').slice(0, 3).map(item => item.title),
      anchors: Object.fromEntries(headings.flatMap(({ id, aliases, title }, index) =>
        [id, ...aliases].map(key => [key, { title, index }]))),
      sectionGrid: { columns, rows: Math.ceil(headings.length / columns) },
    }
  }
  return pages
}

// Each language pair gets a separate index for article and section previews.
export function previewData(product) {
  const sites = [product, product + '-en']
  return {
    watch: sites.flatMap(site => [`../../../${site}/index.md`, `../../../${site}/md/*.md`]),
    async load() {
      const pages = {}
      for (const site of sites) {
        pages[site] = await readPreviewPages(fileURLToPath(new URL('../../' + site + '/', import.meta.url)))
      }
      return pages
    },
  }
}
