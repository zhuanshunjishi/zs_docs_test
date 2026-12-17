import { resolve } from 'node:path'
import { createServer } from 'vitepress'
import { docsBase } from '../../.vitepress/docs-base.mjs'

// Serve both languages on the same development origin as in Pages.
export function seriesDev() {
  const servers = new Map()

  async function closeSite(name) {
    const pending = servers.get(name)
    servers.delete(name)
    if (!pending) return
    const child = await pending
    await child.waitForRequestsIdle()
    await child.close()
  }

  return {
    name: 'm1-series-dev',
    apply: 'serve',
    // Load modules on request. Speculative transforms in another root can keep
    // Vite waiting for its dependency optimizer while the server is closing.
    config() {
      return { server: { preTransformRequests: false } }
    },
    configureServer({ config, middlewares, httpServer }) {
      if (!httpServer) return // A mounted edition shares the parent HTTP server.

      const siblings = ['m1', 'm1-en']
        .map(name => ({ name, base: docsBase(name) }))
        .filter(({ base }) => base !== config.base && !config.server.proxy?.[base])

      middlewares.use(async (req, res, next) => {
        const site = siblings.find(({ base }) => req.url?.startsWith(base))
        if (!site) return next()

        const { name } = site
        if (!servers.has(name)) {
          const root = resolve(config.root, '..', name)
          const options = { middlewareMode: true, hmr: { server: httpServer } }
          const pending = createServer(root, options, () => closeSite(name))
          servers.set(name, pending)
        }
        try {
          const child = await servers.get(name)
          child.middlewares(req, res, next)
        } catch (error) {
          servers.delete(name)
          next(error)
        }
      })
    },
    async closeBundle() {
      await Promise.allSettled([...servers.keys()].map(closeSite))
    },
  }
}
