# Vue 3 打印模板设计器

基于 [vue-plugin-hiprint 0.0.62](https://github.com/CcSimple/vue-plugin-hiprint) 的可视化设计器。前端负责拖放排版、绑定字段、预览和浏览器打印。后端返回字段字典和单据数据，保存原生 hiprint JSON，管理草稿和已发布版本。

[打开业务演示](https://squirtles331.github.io/vue3-plugin-print/demo/?scenario=ERP_SALES_ORDER) · [本地设计器](https://squirtles331.github.io/vue3-plugin-print/demo/) · [完整文档](https://squirtles331.github.io/vue3-plugin-print/) · [GitHub](https://github.com/Squirtles331/vue3-plugin-print) · [Gitee](https://gitee.com/songtonngxue/vue3-plugin-print) · [OpenAPI 3.0](docs/public/print-api.yaml)

![销售订单设计器，顶部可选择业务单据并查看草稿与发布版本](docs/public/business-studio.png)

**按使用场景选择入口**

| 需求 | 前端 | 后端 |
| --- | --- | --- |
| 独立设计、导入和导出模板 | [PrintTemplateStudio](#只在浏览器中设计) | 无需服务端 |
| 在系统中维护单据模板、保存、发布 | [PrintBusinessStudio](#前端接入业务设计器) | [五个 JSON 接口](#后端实现五个接口) |
| 已有单据列表，增加一个打印按钮 | [createPrintApi + printTemplate](#在单据列表中打印) | 只需查询正式单据的接口 |

> v2 已移除旧设计器。已有 `TemplateDocument` 文件的项目请先备份模板并阅读[迁移指南](docs/hiprint/migration.md)。新版接受 hiprint 的 `panels` 格式，不能直接读取旧的 `pages` 数据。

## 先跑通一张单据

从 [GitHub](https://github.com/Squirtles331/vue3-plugin-print) 或 [Gitee](https://gitee.com/songtonngxue/vue3-plugin-print) 克隆代码。建议使用 Node.js 24.15+ 运行仓库开发工具。

```bash
npm ci
npm run dev
```

打开 [仓库出库单](http://localhost:5173/?scenario=WMS_OUTBOUND)，或在 [本地设计器](http://localhost:5173/) 中点 **业务场景**。

1. 选中标题，调整字号。点 **预览** 看当前编辑结果。
2. 点 **保存草稿**。首次修改后页面显示“草稿 v2 · 已发布 v1”。这时 **正式单据预览** 仍然读取 v1。
3. 点 **发布草稿** 并确认。再次打开 **正式单据预览**，核对出库单号 `CK20261216001`、两行物料和新字号，再点 **打印**。

开发服务器同时提供 HTTP Mock。浏览器开发者工具的网络面板可查看完整请求和响应。服务重启后恢复初始版本。静态演示使用相同的 Mock 路由，将修改保存在当前浏览器的 `localStorage` 中。Mock 使用演示数据，没有生产环境的身份验证和持久化保障。

| 场景 | 单据一 | 单据二 |
| --- | --- | --- |
| 采购 | [采购订单](src/printTemplate/contract/ERP_PURCHASE_ORDER) `ERP_PURCHASE_ORDER` | [采购退货单](src/printTemplate/contract/ERP_PURCHASE_RETURN) `ERP_PURCHASE_RETURN` |
| 销售 | [销售订单](src/printTemplate/contract/ERP_SALES_ORDER) `ERP_SALES_ORDER` | [销售退货单](src/printTemplate/contract/ERP_SALES_RETURN) `ERP_SALES_RETURN` |
| OA | [备用金报销单](src/printTemplate/contract/OA_PETTY_CASH_EXPENSE) `OA_PETTY_CASH_EXPENSE` | [请假申请单](src/printTemplate/contract/OA_LEAVE_REQUEST) `OA_LEAVE_REQUEST` |
| 仓库 | [仓库入库单](src/printTemplate/contract/WMS_INBOUND) `WMS_INBOUND` | [仓库出库单](src/printTemplate/contract/WMS_OUTBOUND) `WMS_OUTBOUND` |
| 生产 | [生产工单](src/printTemplate/contract/MES_WORK_ORDER) `MES_WORK_ORDER` | [生产领料单](src/printTemplate/contract/MES_MATERIAL_PICK) `MES_MATERIAL_PICK` |

每个目录里的 `fields.json` 是字段字典，`sample.json` 是脱敏样例，`template.json` 是可直接编辑的模板。要新增一种单据，在后台登记新的 `code`，提供这三份内容，并在列表接口返回它即可。模板中心还提供发票和合格证，适合本地试排。

## 前端接入业务设计器

宿主项目使用 Vue `^3.5.13`。当前源码可以先打包，在业务项目里安装生成的文件。

```bash
# 设计器仓库
npm run build
npm pack

# 将 tgz 复制到业务项目根目录后，在业务项目执行
npm install ./squirtles331-vue3-plugin-print-2.0.0.tgz
```

npm 发布 v2 后也可用 `npm install @squirtles331/vue3-plugin-print@^2.0.0`。组件局部引入 Element Plus，样式只需导入一次。包内已经接入 hiprint、jQuery 和打印样式，无需添加 CDN 脚本或安装本地打印客户端。

```vue
<script setup lang="ts">
import { PrintBusinessStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

function onError(error: Error) {
  console.error(error.message)
}
</script>

<template>
  <PrintBusinessStudio
    api-base="/api/print"
    initial-code="ERP_SALES_ORDER"
    height="100dvh"
    @error="onError"
  />
</template>
```

组件会查询场景列表、加载草稿和字段、保存、发布，并按 `documentId` 请求正式单据。省略 `initial-code` 时加载列表第一项。接口需要鉴权时，可通过 `:request` 传入符合 Fetch API 的函数，保留原始 URL、方法和请求体，返回 `Response`。支持传入完整的 API 地址。

**用仓库演示连接自己的服务**。在根目录 `.env.local` 写入 `VITE_PRINT_API_BASE=https://your-host.example/api/print`，重启 `npm run dev`，打开业务场景。配置后会直接请求该服务。跨域时需要服务端允许演示页面的来源。发布到 npm 的组件只使用宿主传入的接口，不会自动回退到 Mock。

### 在单据列表中打印

业务页面只需传场景编码和当前单号。后端按权限查询实际记录，返回已发布模板和真实数据。无需挂载设计器。

```ts
import { createPrintApi, printTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const api = createPrintApi('/api/print')

export async function printOrder(documentId: string) {
  const { template, printData } = await api.getDocument('ERP_SALES_ORDER', documentId)
  await printTemplate(template, printData)
}
```

在打印按钮的点击事件中调用 `printOrder(row.documentNo)`。函数返回表示已发起浏览器打印，请勿据此将业务状态更新为已出纸。

### 只在浏览器中设计

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { makeEmptyTemplate, PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const template = shallowRef(makeEmptyTemplate())
const data = shallowRef({ documentNo: 'SO20261214001', customerName: '示例设备有限公司' })
</script>

<template>
  <PrintTemplateStudio
    v-model:template="template"
    v-model:runtime-data="data"
    storage-key="sales-order-design"
    :height="760"
  />
</template>
```

拖一个文本元素到纸张，点击右侧属性里的字段输入框，选择 `documentNo`，再点 **预览**。本地保存会同时存储模板和预览数据，导出 JSON 只包含模板。组件还提供 `getTemplate()`、`preview()`、`print()` 和 `markSaved(template)`，请在 `ready` 后调用。[查看详细 API](docs/hiprint/api.md)

## 后端实现五个接口

**直接导入 [OpenAPI 文件](docs/public/print-api.yaml)** 即可查看每个接口的参数、响应和错误码。可运行的参考实现见 [Mock 路由](demo/mock.ts) 和 [HTTP 中间件](demo/mockServer.ts)。后端可使用任意语言，响应统一为 JSON。默认地址前缀为 `/api/print`。

| 方法与路径 | 请求 | 成功响应的 `data` |
| --- | --- | --- |
| `GET /scenarios` | 无 | 场景数组，每项含 `code, name, category, documentId` |
| `GET /scenarios/{code}` | 无 | 场景信息、字段、样例、最新草稿及两个版本号 |
| `PUT /scenarios/{code}/draft` | `{ "expectedRevision": 1, "template": {...} }` | `{ "revision": 2, "publishedRevision": 1 }` |
| `POST /scenarios/{code}/publish` | `{ "expectedRevision": 2 }` | `{ "revision": 2, "publishedRevision": 2 }` |
| `GET /scenarios/{code}/documents/{documentId}` | 无 | `{ "template": {...}, "printData": {...}, "revision": 2 }`，仅返回已发布版本 |

### 第一步，返回场景和模板

`GET /api/print/scenarios` 的最小响应

```json
{
  "data": [
    { "code": "ERP_SALES_ORDER", "name": "销售订单", "category": "销售", "documentId": "SO20261214001" }
  ]
}
```

`GET /api/print/scenarios/ERP_SALES_ORDER` 的最小可编辑响应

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

这里的模板只显示单号，`items` 留给设计者拖入表格后绑定。文本的 `options.field` 对应 `fields[].key` 和 `sample` 中的同名值。表格绑定数组 `items`，列绑定 `children` 中的 `name`、`quantity`。纸张宽高用 mm，元素位置和宽高用 pt。完整订单可直接使用 [字段](src/printTemplate/contract/ERP_SALES_ORDER/fields.json)、[样例](src/printTemplate/contract/ERP_SALES_ORDER/sample.json) 和 [模板](src/printTemplate/contract/ERP_SALES_ORDER/template.json)。

### 第二步，保存和发布

首次使用预置模板时将草稿和正式版初始化为同一版本。为每个租户和场景单独保存记录。`template` 是 JSON 对象，完整保存其 `panels`、元素和选项。接口返回对象，避免重复 JSON 编码。

- **保存草稿**。在事务中比较 `expectedRevision` 与当前 `revision`。一致时写入草稿，版本加一，保留原正式版。
- **发布**。再次比较版本，把当前草稿复制为正式快照，并将 `publishedRevision` 设为当前 `revision`。
- **冲突**。版本不一致时返回 HTTP 409 和 `{"message":"模板版本已更新，请重新加载后再操作"}`，保留已有记录。参数缺失、找不到单据、模板校验失败分别返回 400、404、422，错误体使用相同的 `message` 格式。

### 第三步，查询正式单据

收到 `GET /api/print/scenarios/ERP_SALES_ORDER/documents/SO20261214001` 时，读取已发布的模板快照，按单号查询实际业务数据。返回的 `revision` 是正式版版本号。`printData` 的键和明细结构与设计时的 `sample` 一致。以下命令可在本地服务运行时直接查看完整返回值。

```bash
curl http://localhost:5173/api/print/scenarios
curl http://localhost:5173/api/print/scenarios/ERP_SALES_ORDER
curl http://localhost:5173/api/print/scenarios/ERP_SALES_ORDER/documents/SO20261214001
```

## 上线前检查

- hiprint 支持 HTML 与可执行格式化函数。只允许可信模板和数据进入渲染流程。业务模式会校验字段、限制脚本，服务端仍需做鉴权、租户隔离、模板选项白名单和资源地址检查。详见[安全策略](SECURITY.md)。
- 设计器在浏览器运行，SSR 项目请放在客户端页面。建议在桌面 Chrome、Edge 中试印。选择匹配的纸张，按实际大小打印并关闭浏览器页眉和页脚。
- 运行 `npm run verify` 检查代码、类型、单元测试、文档构建、打包和隔离安装。运行 `npm run build:demo` 后使用 `npm run test:browser` 做 Chrome 流程验收，测试会拦截实际打印。

本仓库的原创代码采用 MIT 许可。上游文档单独列出了底层 jQuery Hiprint 的 LGPL 或商业授权说明，分发前请查阅[上游说明](https://github.com/CcSimple/vue-plugin-hiprint#开源使用说明)。

[贡献指南](CONTRIBUTING.md) · [版本记录](CHANGELOG.md) · [第三方声明](THIRD_PARTY_NOTICES.md) · [MIT 许可证](LICENSE)
