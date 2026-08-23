# 组件 API（高级）

普通接入只需 `PrintTemplateStudio`、`runtimeData` 和可选仓储。本页集中说明高级受控同步与公开实例能力。

<div class="docs-meta"><span>6 个 Props</span><span>5 个 Events</span><span>5 个实例方法</span></div>

## API 索引

### Props

| 名称 | 类型 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `runtimeData` | `Record<string, unknown>` | 未传 | 单向业务数据；未传时启用本机测试数据草稿。 |
| `repository` | `TemplateRepository \| null` | `null` | 模板仓储；未传时使用内置本机仓储。 |
| `storageNamespace` | `string` | `default` | 共同隔离模板库、元素预设和测试数据草稿。 |
| `height` | `string \| number` | `720` | 设计器高度；数字按像素处理。 |
| `printPolicy` | `PrintPolicy` | `{}` | 配置打印预检是否允许不完整内容。 |
| `template` | `TemplateDocument \| null` | `null` | 高级完全受控模板输入。 |

### Events

| 事件 | 载荷 | 触发时机 |
| --- | --- | --- |
| `ready` | `PrintTemplateStudioEditorInstance` | 内部编辑器挂载并可调用时。 |
| `template-change` | `TemplateDocument` | 当前有效模板发生变化时。 |
| `update:template` | `TemplateDocument` | 为 `v-model:template` 同步模板时。 |
| `update:runtimeData` | `Record<string, unknown>` | 设计器修改可编辑运行数据时。 |
| `error` | `PrintTemplateStudioErrorPayload` | 模板、仓储、数据、预检或打印资源失败时。 |

### Exposed methods

| 方法 | 返回值 | 用途 |
| --- | --- | --- |
| `whenReady()` | `Promise<PrintTemplateStudioEditorInstance>` | 等待内部编辑器可用。 |
| `loadTemplate(document, options?)` | `Promise<TemplateLoadResult \| null>` | 校验并加载完整模板。 |
| `getTemplate()` | `TemplateResult` | 获取当前模板及校验问题。 |
| `setRuntimeData(data)` | `void` | 持续替换当前预览数据。 |
| `print(data?)` | `Promise<void>` | 预检并调用浏览器原生打印。 |

## Props 说明

### `runtimeData`

正式业务数据推荐使用单向传入：

```vue
<PrintTemplateStudio :runtime-data="orderData" />
```

值必须是对象。更新 prop 会更新预览，不会写入本机测试数据草稿。要允许设计器反向修改宿主状态时使用 `v-model:runtime-data`。

### `repository` 与 `storageNamespace`

`repository` 决定模板列表、读取、保存和删除。`storageNamespace` 只为内置模板库、元素预设和测试草稿划分范围，不是模板 ID。

两者在本次组件挂载期间固定。切换租户或工作区时同时更改 Vue `key`：

```vue
<PrintTemplateStudio
  :key="tenantId"
  :repository="tenantRepository"
  :storage-namespace="tenantId"
/>
```

### `height`

数字会转换为像素；字符串会直接作为 CSS 高度。空字符串回退到 `720px`。

```vue
<PrintTemplateStudio :height="720" />
<PrintTemplateStudio height="calc(100vh - 64px)" />
```

### `printPolicy`

```ts
interface PrintPolicy {
  allowIncomplete?: boolean
}
```

`allowIncomplete` 默认是 `false`。设为 `true` 只放宽缺失绑定、空值和安全区问题；模板结构、无效属性和资源加载错误仍会阻止打印。

### `template`

`template` 是高级完全受控输入，用于宿主自行持久化每一次模板变更。使用时配合 `v-model:template`：

```vue
<PrintTemplateStudio v-model:template="controlledDocument" />
```

不要与“打开仓储中的模板再点击保存”的默认流程混用，否则宿主和仓储会形成两个模板真源。外部模板必须通过完整校验；无效输入触发 `TEMPLATE_INVALID`。

## Events 说明

### `ready`

如果逻辑与组件挂载同步，可以直接使用事件载荷：

```vue
<PrintTemplateStudio @ready="editor = $event" />
```

跨组件或异步业务逻辑更适合通过组件 ref 调用 `whenReady()`。

### 模板和运行数据同步事件

`template-change` 用于观察当前有效模板；`update:template` 专用于完全受控模板双向绑定。`update:runtimeData` 只在设计器被允许修改运行数据时使用。

这些事件不表示模板已经写入仓储。默认工作流只有用户点击“保存”后才持久化模板。

### `error`

```ts
interface PrintTemplateStudioErrorPayload {
  code:
    | 'TEMPLATE_INVALID'
    | 'IMPORT_INVALID'
    | 'REPOSITORY_FAILED'
    | 'RUNTIME_DATA_INVALID'
    | 'PRINT_PREFLIGHT_FAILED'
    | 'PRINT_RESOURCE_FAILED'
  scope: string
  message: string
  issues?: TemplateIssue[]
  cause?: unknown
}
```

`message` 可显示给操作员，`code` 和 `scope` 适合分类日志，`issues` 包含字段路径和可选元素 ID，`cause` 保留原始异常。处理建议见[故障排查](/manual/troubleshooting)。

## 实例方法说明

### `whenReady()`

```ts
const editor = await studio.value?.whenReady()
editor?.setRuntimeData(orderData)
```

用于确保内部编辑器已经挂载。返回的编辑器实例提供 `loadTemplate`、`getTemplate`、`setRuntimeData` 和 `print`。

### `loadTemplate(document, options?)`

```ts
await studio.value?.loadTemplate(document)
await studio.value?.loadTemplate(document, { force: true })
```

默认在存在未保存修改时请求操作员确认；`force: true` 跳过确认。方法校验完整模板，成功时返回加载结果，无效模板触发 `TEMPLATE_INVALID`。

### `getTemplate()`

```ts
const result = studio.value?.getTemplate()
if (result?.valid && result.document) {
  await persist(result.document)
}
else {
  console.error(result?.issues)
}
```

始终返回 `{ valid, document, issues }`。不要在 `valid` 为 `false` 时把模板当成成功结果保存或打印。

### `setRuntimeData(data)`

```ts
studio.value?.setRuntimeData(nextOrder)
```

持续更新当前预览数据。参数必须是对象，否则触发 `RUNTIME_DATA_INVALID`。

### `print(data?)`

```ts
await studio.value?.print()
await studio.value?.print(oneTimeOrder)
```

无参数时使用当前预览数据；参数只对本次打印有效。方法依次执行模板校验、打印预检、资源等待和浏览器原生打印。失败通过 `error` 事件报告，Promise 不提供业务结果对象。

## 根包导出

### 运行时值

- 命名组件 `PrintTemplateStudio`；
- 默认插件，用于全局注册 `PrintTemplateStudio`；
- `createBlankTemplateDocument()`；
- `validateTemplateDocument()`；
- `createLocalTemplateRepository()`、`createRestTemplateRepository()`；
- `createLocalRuntimeDataDraftRepository()`。

### 公开类型

`PrintElementType`、`PrintPolicy`、`PrintTemplateStudioEditorInstance`、`PrintTemplateStudioErrorCode`、`PrintTemplateStudioErrorPayload`、`PrintTemplateStudioInstance`、`PrintTemplateStudioProps`、`RuntimeDataDraftRepository`、`TemplateDocument`、`TemplateElement`、`TemplateGroup`、`TemplateIssue`、`TemplateMeta`、`TemplatePage`、`TemplatePageSettings`、`TemplateRepository`、`TemplateResult` 和 `TemplateSummary`。

序列化辅助函数、模板文件信封和内部编辑器组件不是公开 API。模板 JSON 约束见[模板格式](/api/template-format)。
