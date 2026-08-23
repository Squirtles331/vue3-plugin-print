# 仓储接口

<div class="docs-meta"><span>接口：TemplateRepository</span><span>内置：本地与 REST</span><span>调用：异步</span></div>

模板仓储连接设计器顶部“新建、打开、保存、删除”操作。所有方法处理完整 `TemplateDocument`，不处理运行数据或元素预设。

## 接口索引

```ts
interface TemplateRepository {
  create?: (overrides?: Partial<TemplateDocument>) => Promise<TemplateDocument>
  list: () => Promise<TemplateSummary[]>
  get: (id: string) => Promise<TemplateDocument | null>
  save: (document: TemplateDocument) => Promise<TemplateDocument>
  delete: (id: string) => Promise<boolean>
  clear?: () => Promise<void>
}
```

| 方法 | 用途 | 成功结果 | 失败处理 |
| --- | --- | --- | --- |
| `create` | 创建新模板草稿 | 完整模板 | 可省略，设计器使用内置创建器 |
| `list` | 加载模板库摘要 | 按更新时间显示的摘要数组 | 触发 `REPOSITORY_FAILED` |
| `get` | 打开模板 | 完整模板或 `null` | 无效模板或请求错误触发错误 |
| `save` | 新建或覆盖保存 | 后端最终模板 | 校验、权限或冲突错误 |
| `delete` | 删除模板 | 是否删除 | 请求错误触发错误 |
| `clear` | 清空仓储 | 无 | 可省略，普通 UI 不依赖 |

## `TemplateSummary`

```ts
interface TemplateSummary {
  id: string
  name: string
  updatedAt: string
}
```

摘要只用于列表。`get()` 和 `save()` 必须返回完整、可通过 `validateTemplateDocument()` 的模板。

## 本地仓储

```ts
import { createLocalTemplateRepository } from '@squirtles331/vue3-plugin-print'

const repository = createLocalTemplateRepository({
  key: 'my-app:tenant-east:templates',
})
```

| 选项 | 类型 | 默认值 | 影响 |
| --- | --- | --- | --- |
| `storage` | `Storage \| null` | 当前 `localStorage` | 注入自定义浏览器存储 |
| `key` | `string` | 内置默认键 | 决定模板集合存储位置 |

存储不可用、JSON 损坏或容量不足时方法会拒绝，组件转换为 `REPOSITORY_FAILED`。

## REST 仓储

```ts
const repository = createRestTemplateRepository({
  baseUrl: '/api/print',
  getHeaders: () => ({ Authorization: `Bearer ${token}` }),
})
```

| 选项 | 类型 | 默认值 | 必填 |
| --- | --- | --- | --- |
| `baseUrl` | `string` | 无 | 是 |
| `fetchImpl` | `typeof fetch` | `globalThis.fetch` | 否 |
| `getHeaders` | `() => Record<string, string>` | 空对象 | 否 |

### HTTP 契约

| 请求 | 响应 |
| --- | --- |
| `GET /templates` | `TemplateSummary[]` |
| `GET /templates/:id` | `TemplateDocument`、`null` 或 404 错误 |
| `PUT /templates/:id` | 保存后的 `TemplateDocument` |
| `DELETE /templates/:id` | 204 或其他成功响应 |

所有请求使用 JSON。409 和 412 被解释为模板更新冲突；无效 JSON、非成功状态和模板校验失败都会拒绝 Promise。

## 自定义实现示例

```ts
const repository: TemplateRepository = {
  async list() {
    return api.getTemplateSummaries()
  },
  async get(id) {
    return api.getTemplate(id)
  },
  async save(document) {
    return api.saveTemplate(document.id, document)
  },
  async delete(id) {
    await api.deleteTemplate(id)
    return true
  },
}
```

多租户挂载策略见[仓储与多租户](/guide/repository-and-tenancy)。
