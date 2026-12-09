**开发者文档**

[文档站主页](https://zsibot.github.io/genisom_docs/) · [智身钢镚L1文档](https://zsibot.github.io/genisom_docs/l1/) · [智身铜锤 M1文档](https://zsibot.github.io/genisom_docs/m1/) · [智身钢镚 L2 文档](https://zsibot.github.io/genisom_docs/l2/)

[English homepage](https://zsibot.github.io/genisom_docs/en/) · [L1 English docs](https://zsibot.github.io/genisom_docs/l1-en/) · [M1 English docs](https://zsibot.github.io/genisom_docs/m1-en/) · [Genisom L2 English docs](https://zsibot.github.io/genisom_docs/l2-en/)

# 产品开发文档

查看智身钢镚L1、智身铜锤 M1 和智身钢镚 L2 的设备使用指南、SDK 开发流程与接口参考。

## 选择产品

### 智身钢镚L1

<img src="./pages/assets/l1.png" alt="智身钢镚L1" width="320">

四足机器人系列

[查看文档 →](https://zsibot.github.io/genisom_docs/l1/)

### 智身铜锤 M1

<img src="./pages/assets/m1.png" alt="智身铜锤 M1" width="320">

轮足机器人系列

[查看文档 →](https://zsibot.github.io/genisom_docs/m1/)

### 智身钢镚L2

<img src="./pages/assets/l2.png" alt="智身钢镚L2" width="320">

[查看文档 →](https://zsibot.github.io/genisom_docs/l2/)

## 构建 L1 文档与悬浮预览

```bash
npm ci
npm exec -- playwright-core install --only-shell chromium
npm run docs:build
npm run docs:l1-en:build
```

中英文 L1 构建会生成深浅两套悬浮预览图。发布时从构建结果取图，本地开发使用 `public/link-previews/` 中的生成缓存。新增或重命名需要预览的章节时，请同步更新 [预览索引](./l1/.vitepress/theme/LinkPreviewPages.json)。
