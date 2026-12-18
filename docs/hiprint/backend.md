# 业务接口

<script setup>
import { withBase } from 'vitepress'
import SalesOrderFiles from '../.vitepress/theme/components/SalesOrderFiles.vue'

const demoUrl = import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/')
const specUrl = withBase('/print-api.yaml')
</script>

本包是基于 `vue-plugin-hiprint` 的 Vue 3 业务打印封装。上游引擎负责模板设计、渲染和浏览器打印。本项目的 `PrintBusinessStudio` 和 `createPrintApi` 通过下面五个接口与业务后端约定如何保存模板、管理版本和查询单据。

<a :href="specUrl" download="print-api.yaml">下载 OpenAPI 3.0.3 文件</a> · <a :href="demoUrl + '?scenario=ERP_SALES_ORDER'" target="_blank" rel="noopener noreferrer">打开销售订单示例 ↗</a> · [只接打印按钮](/hiprint/print)

## 用销售订单验证发布流程 {#先确认草稿与正式打印的区别}

示例场景是 `ERP_SALES_ORDER`，单号为 `SO20261214001`。首次打开时，草稿和已发布模板都是 v1。若之前改过模板，以页面顶部的版本号为准。

1. 拖动“销售订单”标题，点击设计器的 **预览**。应看到新位置和 `sample` 中的样例数据。
2. 点击 **保存草稿** 或按 `Ctrl+S`。顶部变为“草稿 v2 · 已发布 v1”。
3. 点击 **正式单据预览**。标题仍在原位，单据使用已发布的 v1。
4. 关闭预览，点击 **发布草稿 → 确认发布**，再次打开 **正式单据预览**。确认标题已移动，版本为 v2，再点击 **打印**。

**发布草稿** 需要先保存所有修改。草稿与已发布版本相同时，发布按钮也会禁用。其他单据可在[业务示例](/playground)中试用。

## 接入组件

按[快速开始](/hiprint/quick-start)安装后，在 Vue 页面中挂载业务设计器。组件先请求场景列表，再加载 `initial-code` 指定的场景。省略该属性时打开列表第一项。

```vue
<script setup lang="ts">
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

`api-base` 只填服务根路径。组件自动追加 `/scenarios`，并分别对 `code` 和 `documentId` 做 URL 编码。若需附加登录凭据，可用 `:request` 传入兼容 `fetch` 的函数，保留请求方法、请求头和正文，返回原始 `Response`。

## 五个 HTTP 接口

下表省略默认前缀 `/api/print`。请求体使用 `application/json`。成功响应统一为 `{ "data": ... }`。调用 [`createPrintApi()` 的方法](/hiprint/api) 时，`await` 得到的就是 `data`。

| 方法与路径 | 请求体 | `data` 的内容 |
| --- | --- | --- |
| `GET /scenarios` | 无 | 场景数组，每项含 `code`、`name`、`category`、`documentId` |
| `GET /scenarios/{code}` | 无 | 场景信息及 `fields`、`sample`、`template`、`revision`、`publishedRevision` |
| `PUT /scenarios/{code}/draft` | `{ template, expectedRevision }` | `{ revision, publishedRevision }` |
| `POST /scenarios/{code}/publish` | `{ expectedRevision }` | `{ revision, publishedRevision }` |
| `GET /scenarios/{code}/documents/{documentId}` | 无 | 已发布的 `template`、单据数据 `printData` 和发布版本号 `revision` |

### 准备一个销售订单场景

先在列表中返回销售订单，再用相同的 `code` 提供详情。下例只在纸上打印单号，保留商品明细字段供设计时添加表格。

::: code-group
```json [场景列表]
{
  "data": [
    {
      "code": "ERP_SALES_ORDER",
      "name": "销售订单",
      "category": "销售",
      "documentId": "SO20261214001"
    }
  ]
}
```

```json [场景详情]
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
      {
        "key": "items",
        "label": "商品明细",
        "type": "array",
        "children": [
          { "key": "name", "label": "名称", "type": "string" },
          { "key": "quantity", "label": "数量", "type": "decimal" }
        ]
      }
    ],
    "sample": {
      "documentNo": "SO20261214001",
      "items": [{ "name": "深沟球轴承", "quantity": "20" }]
    },
    "template": {
      "panels": [{
        "index": 0,
        "name": "销售订单",
        "paperType": "A4",
        "width": 210,
        "height": 297,
        "printElements": [{
          "printElementType": { "type": "text", "title": "文本" },
          "options": {
            "title": "订单编号",
            "field": "documentNo",
            "left": 30,
            "top": 87,
            "width": 242,
            "height": 18
          }
        }]
      }]
    }
  }
}
```
:::

`documentId` 用来查单，`documentNo` 是模板上显示的字段。两者在示例里恰好相同。文本的 `options.field` 对应 `fields[].key`，设计预览读取 `sample.documentNo`。表格绑定 `items` 后，列绑定其 `children` 中的 `name`、`quantity`。

需要完整的销售订单时，下载以下三个文件。将它们按文件名分别赋给场景详情中的 `template`、`sample` 和 `fields` 字段。

<SalesOrderFiles include-fields />

### 版本与并发修改

后端为每个场景分别保存草稿和已发布快照。首次初始化时，两份模板相同，`revision` 和 `publishedRevision` 均为 1。

- **保存草稿** 提交完整的 `template` 和 `expectedRevision: 1`。服务端保存草稿，将 `revision` 加 1，保留已发布快照。返回 `{"data":{"revision":2,"publishedRevision":1}}`。
- **发布草稿** 提交 `{"expectedRevision":2}`。服务端将当前草稿复制为已发布快照，让 `publishedRevision` 等于当前 `revision`。返回 `{"data":{"revision":2,"publishedRevision":2}}`。

每次写入都要在同一事务内完成版本比较和更新。`expectedRevision` 取最近一次加载或保存成功返回的**草稿版本**。若与服务端当前 `revision` 不符，停止写入并返回 HTTP 409。

失败时返回非 2xx 状态和 `{"message":"错误原因"}`。组件会显示错误，并通过 `@error` 传出异常。HTTP 错误可通过 `error instanceof PrintApiError` 和 `error.status` 判断。

| HTTP 状态 | 处理方法 |
| --- | --- |
| 400 | 检查 JSON、请求路径、必填字段及 `expectedRevision` |
| 404 | 确认场景编码和单据编号存在 |
| 409 | 先**导出模板**保留本次修改，再点 **重新加载**，核对新草稿后合并修改 |
| 422 | 按 `message` 检查模板、字段绑定或存储错误 |

## 在业务单据页直接打印

在订单列表中调用 `await api.getDocument('ERP_SALES_ORDER', documentId)` 即可获取打印内容。后端按用户、组织和单据权限查询订单，返回**已发布快照**与该单据的 `printData`。这里的 `revision` 对应已发布版本，即使草稿已更新也不变。

Mock 使用脱敏样例模拟正式单据。生产环境中，`printData` 应与 `sample` 采用相同的字段结构。查询失败时停止打印，避免把样例数据打到真实单据上。[查看打印按钮完整代码](/hiprint/print)

## 从演示切换到自己的服务

仓库根目录执行 `npm ci` 和 `npm run dev` 后，可以直接请求本地 Mock。若 5173 端口被占用，请换成终端显示的端口。

```bash
curl http://127.0.0.1:5173/api/print/scenarios/ERP_SALES_ORDER/documents/SO20261214001
```

| 运行环境 | 请求和存储方式 |
| --- | --- |
| 本地开发服务器 | [Vite 中间件](https://github.com/Squirtles331/vue3-plugin-print/blob/master/demo/mockServer.ts) 接收 HTTP 请求，状态保存在内存中，重启后重置 |
| GitHub Pages 静态演示 | 浏览器调用同一套 [Mock 路由](https://github.com/Squirtles331/vue3-plugin-print/blob/master/demo/mock.ts)，按场景写入 `localStorage`。初始化时无法访问存储则使用内存 |
| 业务项目 | 通过 `api-base` 和 `request` 连接自己的服务，由后端持久化模板和版本 |

如需让**仓库演示**连接自己的服务，在根目录 `.env.local` 中设置服务地址，然后重启开发服务器或重新构建静态站点。

```dotenv
VITE_PRINT_API_BASE=https://example.com/api/print
```

配置生效后，保存和发布会写入指定服务。地址中不要包含密钥。生产服务还需校验编辑与发布权限，并按允许的元素、属性和业务字段检查模板。
