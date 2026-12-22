import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { build } from 'vitepress'

// Original product manuals, tagged v0.0.1 in Git and labelled V0.1 on the site.
const revision = 'e0ee852611baefcf936d9c8377cb53bfc29e245d'

function archiveEntry(latest, translation) {
  if (!history.state?.openDocsArchive) {
    location.replace(latest)
    return
  }
  history.replaceState({}, '')
  // Changing language is a continuation of the current reading session.
  document.addEventListener('click', event => {
    const link = event.target.closest('a')
    if (!link || link.origin !== location.origin || link.pathname !== translation) return
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    history.pushState({ openDocsArchive: true }, '', translation)
    location.reload()
  })
}

export async function buildArchive({ srcDir, outDir, site }) {
  const root = resolve(srcDir, '..')
  const section = site.base.split('/').at(-2)
  const product = section.replace(/-en$/, '')
  const english = section !== product
  const other = english ? product : product + '-en'
  const translation = site.base.slice(0, -section.length - 1) + other + '/v0.1/'
  const cache = join(root, '.vitepress/cache')
  await mkdir(cache, { recursive: true })
  const stage = await mkdtemp(join(cache, 'archive-'))
  try {
    const sources = ['.vitepress', 'pages/assets/genisomai-logo.png', 'pages/assets/genisomai-logo-en.png',
      product, ':(exclude)' + product + '/assets/downloads']
    if (english) sources.push(section + '/.vitepress', section + '/index.md', section + '/md', section + '/diagrams')
    const tar = join(stage, 'source.tar')
    execFileSync('git', ['archive', '--format=tar', '--output', tar, revision, '--', ...sources], { cwd: root })
    execFileSync('tar', ['-xf', tar], { cwd: stage })
    const docs = join(stage, section)
    const assets = join(stage, product, 'assets')
    if (english) await cp(assets, join(docs, 'assets'), { recursive: true })
    await cp(join(root, '.vitepress/theme/DocsVersion.vue'), join(stage, '.vitepress/theme/DocsVersion.vue'))

    // Both editions use the same download files. Avoid packaging each large CAD model twice.
    const chapters = join(docs, 'md')
    for (const name of await readdir(chapters)) {
      if (!name.endsWith('.md')) continue
      const file = join(chapters, name)
      const source = await readFile(file, 'utf8')
      const linked = source.replaceAll('../assets/downloads/', '../../assets/downloads/')
      if (linked !== source) await writeFile(file, linked)
    }

    await build(docs, {
      base: site.base + 'v0.1/',
      outDir: join(outDir, 'v0.1'),
      onAfterConfigResolve(config) {
        const nav = config.site.themeConfig.nav
        nav[2].link = english ? '/../../en/' : '/../../'
        nav[3].link = '/../../' + other + '/v0.1/'
        config.site.head.unshift(['script', {}, '(' + archiveEntry.toString() + ')(' +
          JSON.stringify(site.base) + ',' + JSON.stringify(translation) + ')'])
        config.site.head.push(['meta', { name: 'robots', content: 'noindex' }])
        config.buildEnd = async ({ outDir }) => {
          if (product === 'l1') {
            await cp(join(assets, 'images/products'), join(outDir, 'assets/images/products'), { recursive: true })
          }
        }
      },
    })
  } finally {
    await rm(stage, { recursive: true, force: true, maxRetries: 3 })
  }
}
