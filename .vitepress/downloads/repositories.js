import { sdkVersions } from '../docs-nav.mjs'

const docs = {
  name: 'genisom_docs',
  title: 'Genisom Docs',
  zh: '智身开发文档的原稿、配图和站点配置。',
  en: 'Documentation source files, illustrations, and site configuration.',
}

const l1Repositories = [
  {
    name: 'genisom_L1_sdk',
    title: 'L1 SDK',
    zh: 'HighLevel 接口、静态库和两个官方示例，以及 LowLevel 头文件和接口文档。',
    en: 'HighLevel API, static libraries and two official examples, plus the LowLevel header and API reference.',
  },
  {
    name: 'genisom_model',
    title: 'Genisom Model',
    zh: 'L1、L1-W、L1 EDU 和 L1-W EDU 的 URDF 描述文件及配套网格。',
    en: 'URDF files and meshes for L1, L1-W, L1 EDU, and L1-W EDU.',
  },
  {
    name: 'genisom_roamerx_open',
    title: 'RoamerX Open',
    zh: '智航 Open，为 L1 EDU 和 L1-W EDU 提供建图、定位和导航。',
    en: 'Mapping, localization, and navigation for L1 EDU and L1-W EDU.',
  },
  docs,
]

export function repositoriesFor(series) {
  if (series === 'L1') return l1Repositories
  const tag = 'v' + sdkVersions[series.toLowerCase()]
  return [
    {
      name: 'genisom_robot_sdk',
      title: 'Genisom Robot SDK ' + tag,
      tag,
      zh: '克隆 ' + tag + ' 标签，获取配套的 C++ 头文件、Linux 动态库和示例。',
      en: 'Clone the ' + tag + ' tag for matching C++ headers, Linux shared libraries, and examples.',
    },
    docs,
  ]
}
