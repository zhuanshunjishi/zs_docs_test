const sdkVersions = { m1: '1.0.1', l2: '1.0.1' }

export function docsNav(product, english = false) {
  const nav = [
    { component: 'DocsVersion', props: { docsVersion: 'V1.0', sdkVersion: sdkVersions[product], english } },
    { text: english ? 'Docs Home' : '文档首页', link: '/' },
    { text: english ? 'Documentation Site Home' : '总文档站首页', link: english ? '/../en/' : '/../', target: '_self' },
    { text: english ? '中文' : 'English', link: `/../${english ? product : `${product}-en`}/`, target: '_self' },
  ]

  nav.push({ text: 'GitHub', link: 'https://github.com/zsibot/genisom_docs' })
  return nav
}
