# 仓储与多租户

<div class="docs-meta"><span>适合：生产集成</span><span>阅读：10 分钟</span><span>重点：挂载时固定</span></div>

模板仓储决定“保存、打开、删除”连接到哪里；命名空间决定本地模板、元素预设和测试数据草稿如何隔离。

## 默认本地仓储

```vue
<PrintTemplateStudio storage-namespace="sales-order" />
```

不传 `repository` 时，模板保存在浏览器 `localStorage`。这适合体验、单机配置和开发环境，不适合需要共享、审计或集中备份的生产系统。

## 注入仓储

```vue
<PrintTemplateStudio
  :repository="templateRepository"
  storage-namespace="tenant-east"
/>
```

仓储必须实现 `list`、`get`、`save`、`delete`，可以实现 `create` 和 `clear`。设计器只依赖该契约，不要求特定后端框架。

## REST 仓储

```ts
import { createRestTemplateRepository } from '@squirtles331/vue3-plugin-print'

const templateRepository = createRestTemplateRepository({
  baseUrl: '/api/print',
  getHeaders: () => ({ Authorization: `Bearer ${authStore.token}` }),
})
```

`getHeaders()` 在每次请求时执行，因此只更新令牌不需要重建仓储。

## 租户切换

`repository` 和 `storageNamespace` 只在内部编辑器挂载时读取。切换租户时用 `key` 创建新实例：

```vue
<PrintTemplateStudio
  :key="tenantId"
  :repository="tenantRepository"
  :storage-namespace="tenantId"
/>
```

这样可以销毁旧租户的编辑器状态，避免模板、预设和测试草稿交叉。

## 生产建议

- 后端按租户和模板 ID 做授权，不要只信任前端命名空间；
- `save()` 返回后端最终保存的完整模板；
- 冲突响应使用 409 或 412，提示用户刷新后重试；
- 日志保留模板 ID、租户、错误码和请求追踪 ID，不记录完整敏感业务数据。

<DocsDemo
  scenario="repository"
  title="仓储与多租户"
  description="注入内存仓储并用命名空间隔离设计器附属数据。"
  image="/manual/starter-template.png"
/>

完整契约与 REST 路由见[仓储接口](/api/repository)。
