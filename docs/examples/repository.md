# 模板仓储

<div class="docs-meta"><span>保留的原有入口</span><span>教程型示例</span><span>完整契约见 API</span></div>

## 内置仓储

不传 `repository` 时使用本机模板库：

```vue
<PrintTemplateStudio storage-namespace="warehouse-label" />
```

相同 `storageNamespace` 会主动共享模板库、元素预设和测试数据草稿。模板仍需点击“保存”才会进入模板库。

## 自定义仓储契约

```ts
interface TemplateSummary {
  id: string
  name: string
  updatedAt: string
}

interface TemplateRepository {
  list(): Promise<TemplateSummary[]>
  get(id: string): Promise<TemplateDocument | null>
  save(document: TemplateDocument): Promise<TemplateDocument>
  delete(id: string): Promise<boolean>
  create?(overrides?: Partial<TemplateDocument>): Promise<TemplateDocument>
  clear?(): Promise<void>
}
```

列表只返回公开摘要；`get` 和 `save` 必须使用完整且有效的模板。界面统一显示“模板库”“保存成功”“删除模板”等中性文案，不假设仓储位于浏览器或服务器。

## REST 仓储

```ts
import { createRestTemplateRepository } from '@squirtles331/vue3-plugin-print'

const repository = createRestTemplateRepository({
  baseUrl: '/api/print',
  getHeaders: () => ({ Authorization: `Bearer ${authStore.token}` }),
})
```

`getHeaders()` 在每次请求前调用，因此令牌刷新不需要重建仓储。

### `GET /templates`

响应：

```json
[
  { "id": "invoice", "name": "发票", "updatedAt": "2026-08-23T10:00:00.000Z" }
]
```

### `GET /templates/:id`

响应为完整 `TemplateDocument`；不存在时可由业务服务按自身约定返回相应 HTTP 状态。

### `PUT /templates/:id`

请求体和成功响应都必须是完整 `TemplateDocument`。`409` 或 `412` 会作为更新冲突抛出。

### `DELETE /templates/:id`

任意成功的空响应或 JSON 响应都视为删除成功。

仓储和命名空间固定于本次挂载。切换租户时更改组件 `key`，而不是热替换仓储 prop。

完整方法、选项和失败行为见[仓储接口](/api/repository)，多租户挂载策略见[仓储与多租户](/guide/repository-and-tenancy)。
