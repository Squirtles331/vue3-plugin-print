# 错误码

<div class="docs-meta"><span>事件：error</span><span>6 个公开错误码</span><span>面向生产排错</span></div>

```ts
interface PrintTemplateStudioErrorPayload {
  code: PrintTemplateStudioErrorCode
  scope: string
  message: string
  issues?: TemplateIssue[]
  cause?: unknown
}
```

## 错误码矩阵

| 错误码 | 发生阶段 | 常见原因 | 操作员处理 | 开发者检查 |
| --- | --- | --- | --- | --- |
| `TEMPLATE_INVALID` | 加载或读取模板 | 版本、页面、元素或属性无效 | 保留当前模板，联系维护人员 | `issues.path`、模板来源 |
| `IMPORT_INVALID` | 导入文件 | 文件信封、JSON 或模板无效 | 重新选择设计器导出的文件 | 文件类型、导出来源、issues |
| `REPOSITORY_FAILED` | 列表、打开、保存、删除 | 网络、权限、冲突、存储损坏 | 保留编辑内容并重试 | 请求状态、租户、存储容量 |
| `RUNTIME_DATA_INVALID` | 设置运行数据 | 根值不是普通对象或结构不可用 | 刷新业务数据 | 数据序列化、字段类型 |
| `PRINT_PREFLIGHT_FAILED` | 预览或打印 | 缺字段、越界、空图片/机器码 | 按问题列表逐项修复 | `issues.elementId`、binding |
| `PRINT_RESOURCE_FAILED` | 打印资源准备 | 图片、条码或二维码加载失败 | 检查内容或稍后重试 | URL、跨域、编码格式、网络 |

## `TemplateIssue`

```ts
interface TemplateIssue {
  code?: string
  path: string
  message: string
  severity: 'warning' | 'error'
  elementId?: string
  binding?: string
}
```

- `path`：模板或数据中的定位路径；
- `elementId`：问题所属元素，存在时可用于设计器定位；
- `binding`：相关绑定路径；
- `severity`：错误会阻止严格打印，警告用于风险提示。

## 处理示例

```ts
function handleError(payload: PrintTemplateStudioErrorPayload) {
  operatorToast(payload.message)

  appLogger.error('print-template-studio', {
    code: payload.code,
    scope: payload.scope,
    issues: payload.issues,
  })
}
```

## `allowIncomplete`

```vue
<PrintTemplateStudio :print-policy="{ allowIncomplete: true }" />
```

它只允许部分运行数据不完整时继续，不会放宽损坏模板、无效属性或不可生成的资源。生产环境默认保持严格模式。

面向操作员的逐步处理见[故障排查](/manual/troubleshooting)。
