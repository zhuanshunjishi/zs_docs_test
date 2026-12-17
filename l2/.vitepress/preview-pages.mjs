import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'

// The client and screenshot builder must use the same heading order and VitePress IDs.
export async function readPreviewPages(root) {
  const md = await createMarkdownRenderer(root)
  const chapters = (await readdir(join(root, 'md'))).filter(name => name.endsWith('.md'))
  const pages = {}
  for (const filename of ['index.md', ...chapters.map(name => 'md/' + name)]) {
    const source = await readFile(join(root, filename), 'utf8')
    const tokens = md.parse(source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ''), {})
    const anchors = {}
    const topics = []
    let title
    let count = 0
    for (const [index, token] of tokens.entries()) {
      if (token.type !== 'heading_open') continue
      const id = token.attrGet('id')
      const heading = tokens[index + 1].children
        .filter(child => child.type === 'text' || child.type === 'code_inline')
        .map(child => child.content).join('').trim()
      if (token.tag === 'h1') title = heading
      if (token.tag === 'h2' && topics.length < 3) topics.push(heading)
      const entry = { title: heading, index: count++ }
      anchors[id] = entry
      // Legacy bookmarks sometimes use an empty anchor immediately above a heading.
      const preceding = tokens[index - 2]?.content
      const alias = preceding?.match(/^<a id="([^"]+)"><\/a>$/)
      if (alias) anchors[alias[1]] = entry
    }
    const columns = Math.ceil(Math.sqrt(count))
    const sectionGrid = { columns, rows: Math.ceil(count / columns) }
    pages[filename.slice(0, -3)] = { title, topics, anchors, sectionGrid }
  }
  return pages
}
