<p align="center">
  <img src="./docs/public/logo.svg" width="88" height="88" alt="Vue3 打印模板设计器 Logo">
</p>

<h1 align="center">Vue3 打印模板设计器</h1>

<p align="center">
  <code>@squirtles331/vue3-plugin-print</code>
</p>

<p align="center">
  面向 Vue 3 的可视化打印模板设计器。让开发者快速接入打印能力，让业务操作员自行维护订单、出库单、标签和长表格模板。
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@squirtles331/vue3-plugin-print"><img src="https://img.shields.io/npm/v/@squirtles331/vue3-plugin-print?color=409eff&label=npm" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@squirtles331/vue3-plugin-print"><img src="https://img.shields.io/npm/dm/@squirtles331/vue3-plugin-print?color=42b883&label=downloads" alt="npm downloads"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-42b883" alt="MIT License"></a>
  <a href="https://github.com/Squirtles331/vue3-plugin-print/actions/workflows/ci.yml"><img src="https://github.com/Squirtles331/vue3-plugin-print/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <img src="https://img.shields.io/badge/Vue-3.5%2B-42b883" alt="Vue 3.5+">
</p>

<p align="center">
  <a href="https://gitee.com/songtonngxue/vue3-plugin-print">国内入口</a> ·
  <a href="https://squirtles331.github.io/vue3-plugin-print/">完整文档</a> ·
  <a href="https://squirtles331.github.io/vue3-plugin-print/demo/">在线演示</a> ·
  <a href="https://squirtles331.github.io/vue3-plugin-print/guide/quick-start">快速开始</a> ·
  <a href="https://squirtles331.github.io/vue3-plugin-print/api/component">API</a> ·
  <a href="./CHANGELOG.md">更新日志</a>
</p>

## 访问入口

根据当前网络环境选择入口。GitHub Pages 提供完整的 VitePress 站点和在线场景；Gitee 用于国内直连源码与 Markdown 文档。

| 访问方式 | 文档地址 | 演示地址 | 源码地址 |
| --- | --- | --- | --- |
| 国内直接访问 | [Gitee 中文文档源码](https://gitee.com/songtonngxue/vue3-plugin-print/tree/master/docs) | [从 Gitee 克隆后本地运行](#本地运行演示)，地址为 `http://localhost:5173` | [Gitee](https://gitee.com/songtonngxue/vue3-plugin-print) |
| 国内可能需要代理 | [VitePress 完整文档](https://squirtles331.github.io/vue3-plugin-print/) | [在线场景演示](https://squirtles331.github.io/vue3-plugin-print/demo/) | [GitHub](https://github.com/Squirtles331/vue3-plugin-print) |

> Gitee Pages 镜像当前尚未发布，因此这里不放置会返回 404 的伪在线地址。国内用户可以直接阅读 Gitee 文档源码，或按下方命令启动完整设计器；正式在线文档和演示以 GitHub Pages 为准。

## 为什么使用它

- **完整设计器直接嵌入：** 一个 Vue 组件提供模板库、画布、属性面板、数据绑定、预览和打印流程。
- **业务人员可维护模板：** 支持拖放、缩放、复制、组合、图层、对齐、快捷键和元素预设。
- **10 种打印元素：** 文本、图片、表格、条码、二维码、页码、线条、矩形、圆形和多标签。
- **真实业务数据驱动：** 标量和数组字段可绑定到订单、出库单、商品标签及表格明细。
- **长表格与标签场景：** 支持表格分页、重复表头/表脚、汇总和多行多列标签。
- **仓储可替换：** 默认使用浏览器本地仓储，也可以接入业务系统自己的模板仓储或 REST 接口。
- **预览与打印一致：** 预览、分页、预检和浏览器原生打印共用同一套运行时渲染逻辑。
- **宿主依赖清晰：** 无需安装 Element Plus 等第三方 UI 组件库，不会污染宿主组件注册与主题变量。

## 界面预览

<p align="center">
  <img src="./docs/public/manual/designer-overview.png" alt="Vue3 打印模板设计器界面总览" width="1100">
</p>

## 安装

项目需要 Vue 3.5 或更高版本。

```bash
npm install @squirtles331/vue3-plugin-print
```

国内安装较慢时可以临时使用 npmmirror：

```bash
npm install @squirtles331/vue3-plugin-print --registry=https://registry.npmmirror.com
```

## 快速开始

推荐局部引入主组件，并始终引入组件样式：

```vue
<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const orderData = {
  orderNo: 'SO-2026-001',
  customer: { name: '示例客户' },
  items: [
    { sku: 'SKU-001', name: '标签纸', qty: 2, price: 19.9 },
  ],
}

function handleError(payload: unknown) {
  console.error('打印设计器错误：', payload)
}
</script>

<template>
  <PrintTemplateStudio
    :runtime-data="orderData"
    storage-namespace="sales-order"
    :height="720"
    @error="handleError"
  />
</template>
```

运行后按以下顺序完成第一次打印：

1. 点击“新建”，选择起始模板或空白页面。
2. 插入元素，在数据面板绑定 `orderNo`、`customer.name` 或 `items`。
3. 点击“保存”，将模板写入当前模板仓储。
4. 打开“预览”检查数据、分页和安全区。
5. 点击“打印”，在浏览器对话框中选择“实际大小”并关闭页眉页脚。

也可以全局安装插件：

```ts
import { createApp } from 'vue'
import PrintTemplateStudioPlugin from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
import App from './App.vue'

createApp(App)
  .use(PrintTemplateStudioPlugin)
  .mount('#app')
```

默认插件安装方式只会全局注册 `PrintTemplateStudio`，不会向宿主应用注册设计器内部组件。

## 文档地图

| 你想完成的任务 | 推荐文档 |
| --- | --- |
| 5 分钟完成安装、设计、预览和打印 | [快速开始](https://squirtles331.github.io/vue3-plugin-print/guide/quick-start) |
| 学习创建模板、绑定字段和打印校准 | [业务操作手册](https://squirtles331.github.io/vue3-plugin-print/manual/overview) |
| 选择局部/全局安装及运行数据模式 | [开发者指南](https://squirtles331.github.io/vue3-plugin-print/guide/usage) |
| 查询 10 种元素的属性与打印注意事项 | [元素参考](https://squirtles331.github.io/vue3-plugin-print/elements/) |
| 查看订单、出库单、长表格和标签案例 | [场景手册](https://squirtles331.github.io/vue3-plugin-print/recipes/) |
| 查询 Props、Events 和实例方法 | [组件 API](https://squirtles331.github.io/vue3-plugin-print/api/component) |
| 接入本地仓储、REST 仓储和多租户 | [模板仓储](https://squirtles331.github.io/vue3-plugin-print/examples/repository) |
| 根据错误码定位模板、仓储或打印问题 | [错误码](https://squirtles331.github.io/vue3-plugin-print/api/errors) |
| 查看升级要求与浏览器兼容范围 | [升级与兼容](https://squirtles331.github.io/vue3-plugin-print/resources/compatibility) |
| 快速排查常见使用问题 | [FAQ](https://squirtles331.github.io/vue3-plugin-print/resources/faq) |

## 典型场景

| 场景 | 关键能力 | 示例 |
| --- | --- | --- |
| 销售订单 | 标量字段、明细数组、金额与单页版式 | [订单模板](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=order-template) |
| 出库单 | 商品明细、追踪编号和 CODE128 条码 | [出库单与条码](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=dispatch-barcode) |
| 长表格 | 自动分页、重复表头、表脚与汇总 | [长表格分页](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=long-table) |
| 货架标签 | 数组绑定、多行多列和标签分页 | [货架标签](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=shelf-labels) |
| 企业模板库 | 自定义仓储、命名空间和租户隔离 | [仓储示例](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=repository) |
| 生产排错 | 预检、稳定错误码和宿主错误提示 | [错误处理](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=error-handling) |

## 兼容性与能力边界

| 项目 | 支持范围 |
| --- | --- |
| Vue | Vue 3.5+ |
| 浏览器 | 当前桌面版 Chrome、Edge |
| 输出方式 | 模板驱动预览与浏览器原生打印 |
| 开发环境 | Node.js 20+ |
| 模板仓储 | 浏览器本地仓储、自定义仓储、REST 仓储 |

当前版本不提供以下能力：

- React、Vue 2 或原生 Web Component 接入。
- 对任意 DOM 节点或已有网页内容直接打印。
- PDF 或图片导出。
- 静默打印、云打印、打印客户端或设备级打印机控制。
- SSR；组件只能在浏览器客户端挂载。
- 组件挂载期间热切换仓储或命名空间；切换租户时需要通过 Vue `key` 重新挂载。

在生产环境使用前，请完整阅读[能力与边界](https://squirtles331.github.io/vue3-plugin-print/guide/capabilities)和[浏览器兼容说明](https://squirtles331.github.io/vue3-plugin-print/guide/typescript-and-compatibility)。

## 本地运行演示

国内网络推荐从 Gitee 克隆：

```bash
git clone https://gitee.com/songtonngxue/vue3-plugin-print.git
cd vue3-plugin-print
npm install --registry=https://registry.npmmirror.com
npm run dev
```

打开 <http://localhost:5173> 即可使用原始全屏打印设计器。

文档站和独立场景演示使用单独的开发命令：

```bash
npm run docs:dev
```

- VitePress 文档：<http://localhost:5173>
- 文档场景 Demo：<http://localhost:5174>

## 项目开发

```bash
npm ci
npm run dev              # 原始全屏打印设计器
npm run docs:dev         # VitePress 与独立文档 Demo
npm run typecheck        # 应用、文档与示例类型检查
npm test                 # 单元测试与文档契约测试
npm run build:library    # 构建 npm 发布产物
npm run verify           # 完整发布前校验
```

完整命令和贡献要求请阅读[贡献指南](./CONTRIBUTING.md)。

## 参与贡献

欢迎提交 Bug 修复、功能改进、文档修订和打印机兼容反馈。开始前请先阅读：

- [贡献指南](./CONTRIBUTING.md)
- [行为准则](./CODE_OF_CONDUCT.md)
- [安全策略](./SECURITY.md)
- [更新日志](./CHANGELOG.md)

Bug 和功能建议可提交到 [GitHub Issues](https://github.com/Squirtles331/vue3-plugin-print/issues)。安全漏洞请不要公开披露，按照[安全策略](./SECURITY.md)中的方式联系维护者。

## License

[MIT](./LICENSE) © songTongxue

---

## English

`@squirtles331/vue3-plugin-print` is an embeddable visual print-template designer for Vue 3.5+. It provides template authoring, runtime JSON bindings, browser/local or custom template repositories, preview, preflight validation, and browser-native printing for current desktop Chrome and Edge.

```bash
npm install @squirtles331/vue3-plugin-print
```

```ts
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
```

See the [documentation](https://squirtles331.github.io/vue3-plugin-print/) and [online demo](https://squirtles331.github.io/vue3-plugin-print/demo/). PDF/image export, silent/cloud printing, SSR, React, Vue 2, and Web Components are outside the current scope.
