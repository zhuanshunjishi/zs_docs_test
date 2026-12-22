import { cp } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { docsBase } from '../../.vitepress/docs-base.mjs'
import { docsNav } from '../../.vitepress/docs-nav.mjs'
import { buildLinkPreviews } from '../../.vitepress/build-link-previews.mjs'
import { buildArchive } from '../../.vitepress/build-archive.mjs'
import previews from './theme/LinkPreviewPages.json'

// Both languages use the same assets, including Windows checkouts without symlinks.
const assets = fileURLToPath(new URL('../assets/', import.meta.url)).replaceAll('\\', '/')

export default defineConfig({
  lang: 'zh-CN',
  title: '智身钢镚L1 SDK 开发文档',
  description: '钢镚L1 系列的使用指南、SDK 开发说明和接口参考',
  base: docsBase('l1'),
  vite: {
    resolve: {
      alias: [{ find: /^(?:\.\/)?\.{1,2}\/assets\/images\//, replacement: assets + 'images/' }],
    },
  },
  // 中英文原稿保留在本地，站点构建及搜索排除这两篇。
  srcExclude: ['md/l1-zero-case.md', 'md/11-l1-base-secondary-development.md'],
  markdown: {
    codeTransformers: [{
      name: 'l1-code-contrast',
      preprocess(_code, options) {
        options.colorReplacements = {
          'github-light': { '#d73a49': '#B42335', '#6a737d': '#59636E' },
          'github-dark': { '#6a737d': '#9EA7B3' },
        }
      },
    }],
  },
  async buildEnd(config) {
    const { outDir } = config
    // 保留直接下载和点击产品图时使用的原文件路径。
    await Promise.all(
      ['downloads', 'images/products'].map((directory) =>
        cp(join(assets, directory), join(outDir, 'assets', directory), {
          recursive: true,
        }),
      ),
    )
    await buildLinkPreviews(config, previews[config.site.lang === 'en' ? 'l1-en' : 'l1'])
    await buildArchive(config)
  },
  themeConfig: {
    nav: docsNav('l1'),
    sidebar: [
      { text: 'L1 文档首页', link: '/', docFooterText: '首页' },
      {
        text: '产品与配件',
        items: [
          { text: '产品规格对比', link: '/md/01-product-specifications' },
          { text: '配件列表', link: '/md/02-accessories' },
          { text: '下载汇总', link: '/md/downloads' },
        ],
      },
      {
        text: '上手与操作',
        items: [
          { text: '设备操作、遥控器与 App', link: '/md/05-device-controller-and-app-guide' },
        ],
      },
      {
        text: 'SDK 开发',
        items: [
          { text: 'SDK 开发概述', link: '/md/sdk-overview' },
          { text: '硬件、软件与结构架构', link: '/md/03-system-architecture' },
          {
            text: 'HighLevel 开发',
            collapsed: false,
            items: [
              { text: 'SDK 开发与运行指南', link: '/md/08-sdk-development-guide' },
              { text: '官方示例使用说明', link: '/md/09-official-examples' },
              { text: '本体相机视频流', link: '/md/07-onboard-camera-stream' },
            ],
          },
          {
            text: 'LowLevel 开发',
            collapsed: false,
            items: [
              { text: 'LowLevel 开发概述与环境准备', link: '/md/lowlevel-overview' },
              { text: '工程目录与核心文件', link: '/md/lowlevel-files' },
              { text: '关节映射、状态读取与零位测定', link: '/md/joint-map' },
              { text: '常见问题', link: '/md/lowlevel-faq' },
            ],
          },
        ],
      },
      {
        text: '接口参考',
        items: [
          { text: '二次开发硬件接口', link: '/md/04-hardware-interfaces' },
          {
            text: 'SDK 软件服务接口（HighLevel）',
            link: '/md/06-sdk-service-interfaces',
            collapsed: false,
            items: [
              { text: '控制指令', link: '/md/06-01-control-commands' },
              { text: '传感器实时上报', link: '/md/06-02-real-time-sensor-data' },
              { text: '心跳检测', link: '/md/06-03-heartbeat' },
              { text: 'WiFi 热点配置', link: '/md/06-04-wifi-hotspot-configuration' },
              { text: '故障信息查询', link: '/md/06-05-fault-information' },
            ],
          },
        ],
      },
    ],
    outline: { label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '文档目录',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清除搜索',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关内容',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
  },
})
