import { createReadStream } from 'node:fs'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path'

const mimeTypes = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

async function serveBuild(outDir, base) {
  const root = resolve(outDir)
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname)
      if (!pathname.startsWith(base)) return response.writeHead(404).end()

      const name = pathname.slice(base.length)
      const file = resolve(root, pathname.endsWith('/') ? name + 'index.html' : name)
      const route = relative(root, file)
      if (route === '..' || route.startsWith('..' + sep) || isAbsolute(route)) {
        return response.writeHead(404).end()
      }

      const entry = await stat(file)
      if (!entry.isFile()) return response.writeHead(404).end()
      response.writeHead(200, {
        'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream',
        'Content-Length': entry.size,
      })
      if (request.method === 'HEAD') return response.end()

      const stream = createReadStream(file)
      stream.on('error', () => response.destroy())
      response.on('close', () => stream.destroy())
      stream.pipe(response)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise((ready, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', ready)
  })
  return server
}

async function launchBrowser() {
  const { chromium } = await import('playwright-core')
  try {
    return await chromium.launch()
  } catch (error) {
    if (!error.message.includes("Executable doesn't exist")) throw error
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ channel })
      } catch {}
    }
    throw new Error('Install Chromium with "npm exec -- playwright-core install --only-shell chromium".', { cause: error })
  }
}

async function screenshotPage(page, url, article, dark) {
  const response = await page.goto(url, { waitUntil: 'load' })
  if (!response?.ok()) throw new Error('Unable to open the built page ' + url)
  await page.waitForFunction(theme => document.documentElement.classList.contains('dark') === theme, dark)

  const state = await page.evaluate(anchors => {
    const content = document.querySelector('.vp-doc')
    const headingSelector = 'h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]'
    for (const detail of content.querySelectorAll('details')) detail.open = true
    for (const image of content.querySelectorAll('img[loading=lazy]')) image.loading = 'eager'
    window.scrollTo(0, 0)

    // Match the indices used by the hover preview, including aliases of headings.
    const headings = [...content.querySelectorAll(headingSelector)]
    const measure = () => {
      const sections = headings.map(heading => ({
        level: Number(heading.tagName.slice(1)),
        top: heading.getBoundingClientRect().top + window.scrollY,
        index: Object.hasOwn(anchors, heading.id) ? anchors[heading.id].index : null,
      }))
      // Short overviews can use the diagram itself without clipping the lower branches.
      const figure = content.querySelector('figure[data-link-preview-figure]')
      const bounds = (figure ?? content).getBoundingClientRect()
      const x = Math.max(0, Math.floor(bounds.left) - 10)
      const y = Math.max(0, Math.floor(figure ? bounds.top + window.scrollY : sections[0].top) - 12)
      const clip = {
        x,
        y,
        width: Math.min(innerWidth - x, Math.floor(bounds.width) + 20),
        height: Math.ceil(bounds.bottom + window.scrollY) - y,
      }

      const credentials = /(?:密码|口令|密钥|凭据|password|passwd|credentials?|secret[\s_-]*key|api[\s_-]*key|(?:token|pwd)\s*[:=：]|[a-z][\w+.-]*:\/\/[^/\s:@<>"']+:[^/\s@<>"']+@)/i
      for (const element of content.querySelectorAll('tr, pre, p, li')) {
        const containsCredentials = credentials.test(element.textContent) ||
          [...element.querySelectorAll('a[href]')].some(anchor => credentials.test(anchor.getAttribute('href')))
        if (containsCredentials) element.dataset.linkPreviewRedact = 'true'
      }
      const background = getComputedStyle(document.documentElement).getPropertyValue('--vp-c-bg').trim()
      return { clip, sections, background }
    }

    return Promise.all([
      document.fonts.ready,
      ...[...content.querySelectorAll('img')].map(image => image.decode().catch(() => {})),
    ]).then(measure)
  }, article.anchors)

  const { columns, rows } = article.sectionGrid
  const captured = new Set(state.sections.map(section => section.index).filter(Number.isInteger))
  const expected = new Set(Object.values(article.anchors).map(anchor => anchor.index))
  if ([...expected].some(index => !captured.has(index))) {
    console.warn('A section preview is missing a heading in ' + url + '. Check the preview index.')
  }

  // Keep each capture below the browser's maximum texture height.
  const tiles = []
  const tileHeight = 7600
  for (let offset = 0; offset < state.clip.height; offset += tileHeight) {
    const height = Math.min(tileHeight, state.clip.height - offset)
    const image = await page.screenshot({
      fullPage: true,
      clip: { ...state.clip, y: state.clip.y + offset, height },
      type: 'jpeg',
      quality: 94,
      animations: 'disabled',
      mask: [page.locator('[data-link-preview-redact]')],
      maskColor: dark ? '#2c3138' : '#e3e7ed',
    })
    tiles.push({ offset, raw: image.toString('base64') })
  }

  return page.evaluate(async ({ tiles, clip, sections, background, columns, rows }) => {
    const screen = document.createElement('canvas')
    screen.width = clip.width
    screen.height = clip.height
    const source = screen.getContext('2d', { alpha: false, willReadFrequently: true })
    for (const tile of tiles) {
      const image = new Image()
      image.src = 'data:image/jpeg;base64,' + tile.raw
      await image.decode()
      source.drawImage(image, 0, tile.offset)
    }

    const width = 560
    const height = 315
    const scale = width / clip.width
    const screenshotHeight = Math.floor(height / scale)

    const chapter = document.createElement('canvas')
    chapter.width = width
    chapter.height = height
    const chapterContext = chapter.getContext('2d', { alpha: false })
    chapterContext.fillStyle = background
    chapterContext.fillRect(0, 0, width, height)
    const firstScreenHeight = Math.min(screenshotHeight, clip.height)
    chapterContext.drawImage(screen, 0, 0, clip.width, firstScreenHeight, 0, 0, width, Math.round(firstScreenHeight * scale))

    const sheet = document.createElement('canvas')
    sheet.width = columns * width
    sheet.height = rows * height
    const context = sheet.getContext('2d', { alpha: false })
    context.fillStyle = background
    context.fillRect(0, 0, sheet.width, sheet.height)
    context.imageSmoothingQuality = 'high'

    for (const [position, section] of sections.entries()) {
      if (!Number.isInteger(section.index)) continue
      const next = sections.slice(position + 1).find(heading => heading.level <= section.level)
      const top = Math.max(0, Math.floor(section.top) - clip.y - 8)
      const bottom = next ? Math.floor(next.top) - clip.y - 8 : clip.height
      const visible = Math.min(screenshotHeight, bottom - top)
      if (visible <= 0) continue

      const x = (section.index % columns) * width
      const y = Math.floor(section.index / columns) * height
      context.drawImage(screen, 0, top, clip.width, visible, x, y, width, Math.round(visible * scale))
    }
    return {
      chapter: chapter.toDataURL('image/jpeg', 0.84).split(',')[1],
      sheet: sheet.toDataURL('image/webp', 0.83).split(',')[1],
    }
  }, { tiles, ...state, columns, rows })
}

export async function buildLinkPreviews({ srcDir, outDir, site }, articles) {
  const server = await serveBuild(outDir, site.base)
  const origin = 'http://127.0.0.1:' + server.address().port
  const images = new Map()
  let browser

  try {
    browser = await launchBrowser()
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        colorScheme: theme,
        reducedMotion: 'reduce',
      })
      await context.addInitScript(value => localStorage.setItem('vitepress-theme-appearance', value), theme)
      await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort())
      const queue = Object.entries(articles)
      await Promise.all(Array.from({ length: 2 }, async () => {
        const page = await context.newPage()
        try {
          while (queue.length) {
            const [key, article] = queue.shift()
            const slug = key.split('/').pop()
            const url = origin + site.base + (key === 'index' ? '' : key + '.html')
            const { chapter, sheet } = await screenshotPage(page, url, article, theme === 'dark')
            images.set(slug + '-' + theme + '.jpg', Buffer.from(chapter, 'base64'))
            images.set('sections/' + slug + '-' + theme + '.webp', Buffer.from(sheet, 'base64'))
          }
        } finally {
          await page.close()
        }
      }))
      await context.close()
    }
  } finally {
    server.close()
    await browser?.close()
  }

  // Public files are a local dev cache. The distribution gets the current build's screenshots.
  for (const directory of [join(outDir, 'link-previews'), join(srcDir, 'public/link-previews')]) {
    await mkdir(join(directory, 'sections'), { recursive: true })
    await Promise.all([...images].map(([name, data]) => writeFile(join(directory, name), data)))
  }
  console.log('Generated ' + images.size + ' link preview images for ' + site.lang + '.')
}
