# 组件 API（高级）

普通接入只需 `PrintTemplateStudio`、`runtimeData` 和可选仓储。此页包含受控同步与底层实例能力。

## Props

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `runtimeData` | `Record<string, unknown>` | 未传 | 单向业务数据；未传时启用本机测试数据草稿。 |
| `repository` | `TemplateRepository \| null` | `null` | 模板仓储；未传时使用内置本机仓储。 |
| `storageNamespace` | `string` | `default` | 模板库、元素预设和测试数据草稿的共同命名空间。 |
| `height` | `string \| number` | `720` | 设计器高度。数字按像素处理。 |
| `printPolicy` | `{ allowIncomplete?: boolean }` | `{}` | 是否放宽缺数据、空值和安全区问题。 |
| `template` | `TemplateDocument \| null` | `null` | 高级完全受控模板输入。仓储场景通常不应传入。 |

`repository` 与 `storageNamespace` 在本次挂载期间固定。需要切换时更改 Vue `key` 重新挂载。

## 双向绑定

`v-model:runtime-data` 允许设计器修改宿主运行数据，只应在业务明确授权时使用。

`v-model:template` 是高级完全受控模式，用于宿主自行持久化每次模板变更的场景。不要与“打开仓储中的模板再点击保存”的默认流程混用，否则容易形成两个并行的模板真源。

## Events

| 事件 | 载荷 |
| --- | --- |
| `ready` | 内部编辑器实例。 |
| `template-change` | 当前有效模板。 |
| `update:template` | 高级受控模板同步。 |
| `update:runtimeData` | 设计器修改后的运行数据。 |
| `error` | `PrintTemplateStudioErrorPayload`。 |

错误载荷：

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

## Exposed methods

| 方法 | 说明 |
| --- | --- |
| `whenReady()` | 等待内部编辑器挂载完成。 |
| `loadTemplate(document, { force? })` | 校验并加载完整模板；有未保存修改时默认确认。 |
| `getTemplate()` | 返回 `{ valid, document, issues }`。 |
| `setRuntimeData(data)` | 持续更新当前预览数据。 |
| `print(data?)` | 预检并打印；参数仅用于本次打印。 |

## 根包导出

根包提供主组件、默认插件、仓储工厂、运行数据草稿仓储、公开类型，以及 `createBlankTemplateDocument()`、`validateTemplateDocument()`。

序列化细节、发布载荷辅助函数和模板格式常量不是公开 API。模板 JSON 约束见[模板格式](/api/template-format)。
