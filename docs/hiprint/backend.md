# 业务场景与后端接口

<script setup>
import { withBase } from 'vitepress'

const demoUrl = import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/')
const specUrl = withBase('/print-api.yaml')
</script>

`PrintBusinessStudio` 把场景选择、字段绑定、草稿保存、发布和正式单据预览接到同一组接口。可以先用 <a :href="demoUrl + '?scenario=ERP_SALES_ORDER'" target="_blank" rel="noopener noreferrer">销售订单示例</a> 体验，再把请求地址切换到自己的服务。

<a :href="specUrl" download="print-api.yaml">下载 OpenAPI 3.0.3 文件（print-api.yaml）</a>

## 先确认草稿与正式打印的区别

1. 打开销售订单，拖动标题或调整字号，点击设计器中的 **预览**。这里显示当前编辑的版式和 `sample` 样例数据。
2. 选择 **保存草稿** 或按 Ctrl+S。以初始演示数据为例，保存后显示“草稿 v2 · 已发布 v1”。
3. 点击 **正式单据预览**，查看单号 `SO20261214001` 的已发布版式。此时仍然使用 v1。
4. 点击 **发布草稿** 并确认，再次打开 **正式单据预览**。这次使用 v2。检查明细和合计后可点击 **打印**。

演示中的正式单据也使用脱敏数据。生产环境应按实际单据编号查询 `printData`，以服务端返回的已发布模板和正式数据为准。

## 接入组件

后端提供下表中的五个接口后，在 Vue 页面中挂载组件即可。`initial-code` 用于首次加载，省略时选择列表的第一项。

```vue
<script setup lang="ts">
import { PrintApiError, PrintBusinessStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

function handleError(error: Error) {
  if (error instanceof PrintApiError && error.status === 409) {
    console.warn('请先导出本地修改，再重新加载最新模板。')
    return
  }
  console.error(error.message)
}
</script>

<template>
  <PrintBusinessStudio
    api-base="/api/print"
    initial-code="ERP_SALES_ORDER"
    height="100dvh"
    @error="handleError"
  />
</template>
```

## 五个 HTTP 接口

默认服务根路径为 `/api/print`。客户端自动拼接 `/scenarios`，并对 `code` 和 `documentId` 分别做 URL 编码。请求体使用 JSON。成功响应统一返回 `{ "data": ... }`，下表最后一列是 `data` 的内容。

| 调用方式 | HTTP 请求 | 请求体 | 返回内容 |
| --- | --- | --- | --- |
| `list()` | `GET /api/print/scenarios` | 无 | 场景数组，每项有 `code`、`name`、`category`、`documentId` |
| `load(code)` | `GET /api/print/scenarios/{code}` | 无 | 场景摘要、`fields`、`sample`、`template`、`revision`、`publishedRevision` |
| `saveDraft(code, template, expectedRevision)` | `PUT /api/print/scenarios/{code}/draft` | `{ template, expectedRevision }` | `{ revision, publishedRevision }` |
| `publish(code, expectedRevision)` | `POST /api/print/scenarios/{code}/publish` | `{ expectedRevision }` | `{ revision, publishedRevision }` |
| `getDocument(code, documentId)` | `GET /api/print/scenarios/{code}/documents/{documentId}` | 无 | `{ template, printData, revision }`，版本号对应本次使用的已发布模板 |

`template` 是包含 `panels` 的 hiprint 对象。`fields` 中每个字段有 `key`、`label` 和 `type`。例如商品明细使用 `type: 'array'`，`children` 定义名称、数量等列。`sample` 仅用于设计时预览。

### 版本与并发修改

场景详情中的 `revision` 表示当前草稿版本，`publishedRevision` 表示正式版本。演示初始值均为 1。保存时带上**读取草稿时的版本号**，成功后服务端增加 `revision`，保留正式版本。发布时带上**最近保存成功后的版本号**，服务端将对应模板保存为正式版本。

服务端应在同一次写入操作中核对 `expectedRevision`。如果其他人已保存新版本，返回 HTTP 409。操作员应先导出当前修改，点击 **重新加载**，核对最新版后再应用自己的修改。切勿直接改写版本号并重试。

接口失败时返回非 2xx 状态和 `{ "message": "错误原因" }`。客户端通过 `PrintApiError.status` 区分状态。演示使用 400 表示请求参数无效，404 表示场景或单据不存在，409 表示版本冲突，422 表示模板或字段校验失败。

## 在业务单据页直接打印

已知业务编号时，可直接请求已发布模板和正式数据。下例适合由用户点击打印按钮触发，不需要先挂载设计器。

```ts
import { createPrintApi, printTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const api = createPrintApi('/api/print')

export async function printSalesOrder(documentId: string) {
  const { template, printData } = await api.getDocument('ERP_SALES_ORDER', documentId)
  await printTemplate(template, printData)
}
```

若加载失败，请向用户提示错误并停止打印。正式业务不能回退到 `sample`。所有正式请求均应在服务端检查用户、组织、单据权限和已发布版本。

## 从演示切换到自己的服务

| 运行方式 | 请求如何处理 | 状态保存位置 |
| --- | --- | --- |
| 仓库执行 `npm run dev` | Vite 中间件实际接收 `/api/print` 的 HTTP 请求 | 开发服务器内存，重启后重置 |
| GitHub Pages 等静态演示 | 浏览器通过内置函数模拟相同的五个接口 | 按场景存入 `localStorage`，当前浏览器无法访问存储时可退回内存 |
| 业务项目安装组件包 | 使用 `api-base` 和 `request`，默认走浏览器 `fetch` | 由业务服务管理 |

要让**仓库演示应用**连接真实服务，可在仓库根目录的 `.env.local` 中设置以下变量，将地址换成实际接口根路径。重新启动开发服务器，静态部署则重新构建。配置后演示会关闭模拟接口，保存和发布也会写入所配置的服务。

```dotenv
VITE_PRINT_API_BASE=https://example.com/api/print
```

安装 npm 包的项目请直接传 `api-base`。若需附加鉴权信息，可传入兼容 `fetch` 的 `request`，保留已有的请求方法、头和 JSON 请求体。前端环境变量只放服务地址，勿提供密钥。

本仓库的 `demo/mockServer.ts` 负责 HTTP 转接，`demo/mock.ts` 负责模拟路由和版本管理，`demo/scenarios.ts` 汇集 10 组模板、字段与数据。模拟接口用于演示。生产服务还需实现持久化、权限检查和业务模板校验。
