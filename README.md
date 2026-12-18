<p align="center">
  <a href="https://squirtles331.github.io/vue3-plugin-print/">
    <img src="https://squirtles331.github.io/vue3-plugin-print/logo.svg" width="76" height="76" alt="Vue3 Plugin Print">
  </a>
</p>

<h1 align="center">Vue3 Plugin Print</h1>

<p align="center">
  Vue 3 可视化打印模板设计器，支持拖拽排版、业务字段绑定和浏览器打印。
</p>

<p align="center">
  <a href="https://github.com/Squirtles331/vue3-plugin-print/actions/workflows/ci.yml"><img src="https://github.com/Squirtles331/vue3-plugin-print/actions/workflows/ci.yml/badge.svg?branch=master" alt="持续集成"></a>
  <a href="https://www.npmjs.com/package/@squirtles331/vue3-plugin-print"><img src="https://img.shields.io/npm/v/@squirtles331/vue3-plugin-print" alt="npm 最新版本"></a>
  <a href="https://vuejs.org/"><img src="https://img.shields.io/badge/Vue-3.5.13%2B-42b883?logo=vuedotjs" alt="Vue 3.5.13+"></a>
  <a href="https://github.com/Squirtles331/vue3-plugin-print/blob/master/LICENSE"><img src="https://img.shields.io/badge/License-MIT-0f766e" alt="MIT 许可证"></a>
</p>

<p align="center">
  <a href="https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_SALES_ORDER"><strong>在线体验</strong></a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#前端接入">前端接入</a> ·
  <a href="#后端接入">后端接入</a> ·
  <a href="https://squirtles331.github.io/vue3-plugin-print/">中文文档</a> ·
  <a href="https://github.com/Squirtles331/vue3-plugin-print">GitHub</a> ·
  <a href="https://gitee.com/songtonngxue/vue3-plugin-print">Gitee</a>
</p>

[![销售订单设计器，左侧为元素库，中间为 A4 画布，右侧为属性面板](https://squirtles331.github.io/vue3-plugin-print/business-studio.png)](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_SALES_ORDER)

## 特性

基于 [vue-plugin-hiprint](https://github.com/CcSimple/vue-plugin-hiprint) 构建，直接读写 hiprint 原生 `panels` 模板。

- **可视化设计** · 拖入文本、图片、条形码、二维码和表格，支持对齐、撤销、重做和多页排版。
- **业务字段绑定** · 从字段字典选择订单号、客户等字段，明细表按数组逐行填充。
- **草稿与发布** · 设计时用样例数据预览，业务打印始终读取已发布的模板。
- **独立打印** · 在已有单据页添加一个打印按钮即可调用浏览器打印，无需安装本地客户端。

## 在线示例

点击单据名称即可打开设计器。十个示例都带有[字段字典、脱敏数据和模板](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract)。

| 业务 | 单据示例 |
| --- | --- |
| 采购 | [采购订单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_PURCHASE_ORDER) · [采购退货单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_PURCHASE_RETURN) |
| 销售 | [销售订单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_SALES_ORDER) · [销售退货单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_SALES_RETURN) |
| OA | [备用金报销单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=OA_PETTY_CASH_EXPENSE) · [请假申请单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=OA_LEAVE_REQUEST) |
| 仓库 | [仓库入库单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=WMS_INBOUND) · [仓库出库单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=WMS_OUTBOUND) |
| 生产 | [生产工单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=MES_WORK_ORDER) · [生产领料单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=MES_MATERIAL_PICK) |

试试[销售订单](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_SALES_ORDER)。调整标题字号，点 **保存草稿**，此时 **正式单据预览** 仍显示原版。点 **发布草稿** 并确认，再次预览即可看到新版。在线演示使用 Mock，修改保存在当前浏览器中。

## 安装

需要 Node.js 20+ 和 Vue `^3.5.13`。本文对应 **v2**，从旧版 `pages` 模板升级前请先备份并阅读[迁移指南](https://squirtles331.github.io/vue3-plugin-print/hiprint/migration)。

如果 [npm](https://www.npmjs.com/package/@squirtles331/vue3-plugin-print) 上的最新版本仍为 0.x 或 1.x，请从源码打包。

```bash
git clone https://github.com/Squirtles331/vue3-plugin-print.git
cd vue3-plugin-print
npm ci
npm run build
npm pack
```

将生成的 `.tgz` 复制到业务项目根目录，在该目录安装。

```bash
npm install ./squirtles331-vue3-plugin-print-2.0.0.tgz
```

npm 提供 v2 后，可直接运行 `npm install @squirtles331/vue3-plugin-print@^2.0.0`。

## 快速开始

把下面的代码放进一个 Vue 页面，即可在浏览器中编辑和预览订单，无需后端。[打开独立设计器](https://squirtles331.github.io/vue3-plugin-print/demo/)

```vue
<script setup>
import { shallowRef } from 'vue'
import { makeEmptyTemplate, PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const order = shallowRef({ documentNo: 'SO20261214001' })
const template = shallowRef(makeEmptyTemplate())
template.value.panels[0].printElements = [{
  printElementType: { type: 'text', title: '文本' },
  options: {
    title: '订单编号', field: 'documentNo',
    left: 30, top: 30, width: 240, height: 24,
  },
}]
</script>

<template>
  <PrintTemplateStudio
    v-model:template="template"
    v-model:runtime-data="order"
    height="100dvh"
  />
</template>
```

点击 **预览**，纸上会显示 `SO20261214001`。修改 `order` 中的单号即可复用同一张模板。[继续学习如何绑定明细表](https://squirtles331.github.io/vue3-plugin-print/hiprint/design)

项目中只需引入一次 `style.css`。组件已集成 hiprint、jQuery 和打印样式。SSR 项目请在客户端加载组件。

## 前端接入

### 在业务系统中管理模板

用 `PrintBusinessStudio` 加载后端提供的单据类型、字段和草稿。组件负责保存、发布和正式单据预览。

```vue
<script setup>
import { PrintBusinessStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintBusinessStudio
    api-base="/api/print"
    initial-code="ERP_SALES_ORDER"
    height="100dvh"
    @error="console.error($event)"
  />
</template>
```

`api-base` 填服务根路径，组件会自动追加 `/scenarios`。省略 `initial-code` 时默认打开第一项。需要鉴权时，通过 `:request` 传入兼容 `fetch` 的函数并返回原始 `Response`。[查看组件属性与事件](https://squirtles331.github.io/vue3-plugin-print/hiprint/api)

### 在订单列表中打印

已有模板时，页面只需查询正式单据。把示例单号换成当前行的 `documentId` 即可。

```vue
<script setup>
import { createPrintApi, printTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const api = createPrintApi('/api/print')

async function printOrder(documentId) {
  const { template, printData } = await api.getDocument('ERP_SALES_ORDER', documentId)
  await printTemplate(template, printData)
}
</script>

<template>
  <button type="button" @click="printOrder('SO20261214001')">打印销售订单</button>
</template>
```

`printTemplate()` 完成表示浏览器已收到打印请求，无法确认打印机是否出纸。

## 后端接入

将 [OpenAPI 3.0.3 文件](https://squirtles331.github.io/vue3-plugin-print/print-api.yaml) 导入接口工具即可查看请求与响应示例。后端负责存储模板、管理版本和查询单据，排版与打印由前端完成。**只接打印按钮时，实现最后一个接口即可。**

默认前缀为 `/api/print`。成功响应统一为 `{ "data": ... }`，下表列出 `data` 的内容。

| 方法与路径 | 请求体 | 返回内容 |
| --- | --- | --- |
| `GET /scenarios` | 无 | 场景数组，每项含 `code`、`name`、`category`、`documentId` |
| `GET /scenarios/{code}` | 无 | 场景信息、`fields`、`sample`、`template`、`revision`、`publishedRevision` |
| `PUT /scenarios/{code}/draft` | `{ "expectedRevision": 1, "template": {...} }` | `{ "revision": 2, "publishedRevision": 1 }` |
| `POST /scenarios/{code}/publish` | `{ "expectedRevision": 2 }` | `{ "revision": 2, "publishedRevision": 2 }` |
| `GET /scenarios/{code}/documents/{documentId}` | 无 | 已发布的 `template`、正式单据 `printData` 和发布版本号 `revision` |

<details>
<summary><strong>展开销售订单的两个最小 JSON 响应</strong></summary>

**场景列表**　`GET /api/print/scenarios`

```json
{
  "data": [
    { "code": "ERP_SALES_ORDER", "name": "销售订单", "category": "销售", "documentId": "SO20261214001" }
  ]
}
```

**场景详情**　`GET /api/print/scenarios/ERP_SALES_ORDER`

```json
{
  "data": {
    "code": "ERP_SALES_ORDER",
    "name": "销售订单",
    "category": "销售",
    "documentId": "SO20261214001",
    "revision": 1,
    "publishedRevision": 1,
    "fields": [
      { "key": "documentNo", "label": "订单编号", "type": "string" },
      { "key": "items", "label": "商品明细", "type": "array", "children": [
        { "key": "name", "label": "品名", "type": "string" },
        { "key": "quantity", "label": "数量", "type": "decimal" }
      ] }
    ],
    "sample": {
      "documentNo": "SO20261214001",
      "items": [{ "name": "深沟球轴承", "quantity": 20 }]
    },
    "template": {
      "panels": [{
        "index": 0, "name": "销售订单", "paperType": "A4",
        "width": 210, "height": 297,
        "printElements": [{
          "printElementType": { "type": "text", "title": "文本" },
          "options": { "title": "订单编号", "field": "documentNo", "left": 30, "top": 30, "width": 240, "height": 20 }
        }]
      }]
    }
  }
}
```

这个最小模板只打印单号。文本元素的 `options.field` 对应 `fields[].key`，预览时从 `sample.documentNo` 取值。要打印明细，将表格绑定到 `items`，两列分别绑定 `name` 和 `quantity`。

</details>

### 新增单据类型

参考销售订单的 [fields.json](https://github.com/Squirtles331/vue3-plugin-print/blob/master/src/printTemplate/contract/ERP_SALES_ORDER/fields.json)、[sample.json](https://github.com/Squirtles331/vue3-plugin-print/blob/master/src/printTemplate/contract/ERP_SALES_ORDER/sample.json) 和 [template.json](https://github.com/Squirtles331/vue3-plugin-print/blob/master/src/printTemplate/contract/ERP_SALES_ORDER/template.json)，准备字段、样例和初始模板。在列表中返回新的 `code`，并提供对应的详情，设计器就能加载这类单据。

首次接入时，用初始模板同时建立草稿和已发布快照，将 `revision` 和 `publishedRevision` 都设为 1。

- **保存草稿**时，原样保存 `template` JSON 对象，将 `revision` 加一，保留已发布快照。
- **发布草稿**时，将当前草稿复制为正式快照，令 `publishedRevision` 等于 `revision`。保存与发布都要在事务中比较 `expectedRevision` 和当前版本。若冲突，返回 HTTP 409 和 `{"message":"模板版本已更新，请重新加载后再操作"}`。
- **正式打印**时，按 `documentId` 查询有权访问的单据。`printData` 与 `sample` 使用相同的字段和明细结构。

[后端实现指南](https://squirtles331.github.io/vue3-plugin-print/hiprint/backend) · [Mock 路由源码](https://github.com/Squirtles331/vue3-plugin-print/blob/master/demo/mock.ts) · [模板存储](https://squirtles331.github.io/vue3-plugin-print/hiprint/storage)

## 本地开发

建议使用 Node.js 24.15+。在仓库根目录运行以下命令，Vite 会同时启动设计器和 HTTP Mock。

```bash
npm ci
npm run dev
```

打开 [本地销售订单](http://127.0.0.1:5173/?scenario=ERP_SALES_ORDER)，端口以终端输出为准。可在另一个终端查看正式打印接口返回的模板和业务数据。

```bash
curl http://127.0.0.1:5173/api/print/scenarios/ERP_SALES_ORDER/documents/SO20261214001
```

重启开发服务器会重置 Mock 数据。要联调真实服务，在仓库根目录的 `.env.local` 中设置 `VITE_PRINT_API_BASE=https://your-host.example/api/print` 并重启。该变量仅供仓库演示使用，业务项目通过 `api-base` 配置服务地址。

## 安全说明

hiprint 模板可能包含 HTML 或格式化函数。请只加载可信模板和数据。后端需校验权限、租户、模板选项和资源地址。漏洞报告请遵循[安全策略](SECURITY.md)。

## 参与贡献

欢迎通过 [Issues](https://github.com/Squirtles331/vue3-plugin-print/issues) 反馈问题，或提交新的单据模板。请提供脱敏样例和复现步骤。提交前请阅读[贡献指南](CONTRIBUTING.md)并运行 `npm run verify`。

[更新日志](CHANGELOG.md) · [行为准则](CODE_OF_CONDUCT.md)

## 许可证

本项目原创代码采用 [MIT](LICENSE) 许可证。感谢 [vue-plugin-hiprint](https://github.com/CcSimple/vue-plugin-hiprint) 提供打印引擎。底层 jQuery Hiprint 的授权说明见[上游项目](https://github.com/CcSimple/vue-plugin-hiprint#开源使用说明)和[第三方声明](THIRD_PARTY_NOTICES.md)。
