import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { englishConfig } from '../../.vitepress/english.mjs'
import chineseConfig from '../../l2/.vitepress/config.mjs'

const config = englishConfig(
  chineseConfig,
  'l2',
  'User guides, SDK development, and API reference for the Genisom L2 series.',
  {
    '首页': 'Home',
    'L2 文档首页': 'L2 Docs Home',
    '下载汇总': 'Downloads',
    '产品与设备': 'Product and Operation',
    '产品介绍与规格': 'Product Introduction and Specifications',
    '配件与设备组成': 'Accessories and Components',
    '首次使用': 'First Use',
    '硬件接口与系统架构': 'Hardware Interfaces and System Architecture',
    'L2 设备操作与安全使用': 'Operation and Safety',
    'L2 日常维护、存放与故障排查': 'Maintenance, Storage, and Troubleshooting',
    '智航 Pro 软件使用': 'RoamerX Pro User Guide',
    'SDK 开发': 'SDK Development',
    'L2 系统与 SDK 版本兼容性': 'Genisom L2 System and SDK Version Compatibility',
    '快速开始': 'Quickstart',
    'L2 SDK 控制流程': 'Genisom L2 SDK Control Workflow',
    '接口参考': 'API Reference',
    '连接与设备信息': 'Connection and Device Information',
    '机器人控制': 'Robot Control',
    '数据上报': 'Data Reporting',
    '充电桩与任务': 'Charging Dock and Tasks',
    '外设与相机': 'Peripherals and Cameras',
    '数据读取': 'Data Access',
    '相机节点与 Topic 配置': 'Camera Nodes and Topic Configuration',
    '回调、数据类型与状态': 'Callbacks, Data Types, and Status',
    '示例程序与故障排查': 'Examples and Troubleshooting',
  },
)

// On Windows, Git can check out the assets symlink as a plain text file.
const assets = fileURLToPath(new URL('../../l2/assets/', import.meta.url)).replaceAll('\\', '/')
export default defineConfig({
  ...config,
  vite: {
    resolve: {
      alias: [{ find: /^(?:\.\/)?\.{1,2}\/assets\//, replacement: assets }],
    },
  },
})
