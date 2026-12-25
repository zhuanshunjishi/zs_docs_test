import { link, mkdir, copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assetFolder, localPdfs, pdfSizes, releaseTag } from './release.mjs'

// Windows can check out the English assets link as a text file. Resolve both sites to the same files.
export function downloadVite(product) {
  const assets = fileURLToPath(new URL('../../' + product + '/assets/', import.meta.url)).replaceAll('\\', '/')
  return {
    resolve: {
      alias: [{ find: /^(?:\.\/)?\.{1,2}\/assets\//, replacement: assets }],
    },
    plugins: [{
      name: 'product-downloads',
      configureServer(server) {
        const prefix = server.config.base + 'assets/'
        const pdfPrefix = server.config.base + 'release-assets/' + releaseTag + '/'
        server.middlewares.use((request, _response, next) => {
          if (localPdfs && request.url?.startsWith(pdfPrefix)) {
            const name = request.url.slice(pdfPrefix.length).split('?')[0]
            if (Object.hasOwn(pdfSizes, name) && name.startsWith(product + '-')) {
              const path = fileURLToPath(new URL(name, assetFolder)).replaceAll('\\', '/')
              request.url = server.config.base + '@fs/' + path
            }
          } else if (request.url?.startsWith(prefix)) {
            const name = request.url.slice(prefix.length)
            if (/^downloads\/[\w-]+\.(pdf|zip|rar|stp|step)(?:\?.*)?$/i.test(name)) {
              request.url = server.config.base + '@fs/' + assets + name
            }
          }
          next()
        })
      },
    }],
  }
}

// VitePress preview serves only the built directory. Link local files into that directory
// so both languages share the same bytes. Production builds use the release URLs.
export async function linkLocalPdfs(outDir, product) {
  if (!localPdfs) return
  const folder = join(outDir, 'release-assets', releaseTag)
  await mkdir(folder, { recursive: true })
  const names = Object.keys(pdfSizes).filter(name => name.startsWith(product + '-'))
  for (const name of names) {
    const source = new URL(name, assetFolder)
    const target = join(folder, name)
    try {
      await link(source, target)
    } catch (error) {
      if (!['EXDEV', 'EPERM', 'ENOTSUP'].includes(error.code)) throw error
      await copyFile(source, target)
    }
  }
}
