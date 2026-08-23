# 模板格式（高级）

只有需要自定义仓储、从业务系统直接加载模板或构建模板管理后台时，才需要了解本页内容。普通组件使用者不需要手工创建 JSON。

## 文档标记

完整模板是 `TemplateDocument`，顶层 `schemaVersion` 必须严格等于数字 `2`。字符串 `"2"`、其他数字、缺失标记和已移除字段都会返回校验错误，不会自动转换。

```ts
interface TemplateDocument {
  schemaVersion: 2
  id: string
  meta: TemplateMeta
  pageSettings: TemplatePageSettings
  pages: TemplatePage[]
}
```

使用 `createBlankTemplateDocument()` 创建新模板，使用 `validateTemplateDocument(input)` 校验外部输入：

```ts
const result = validateTemplateDocument(input)
if (!result.valid || !result.document) {
  console.error(result.issues)
  return
}
```

## 入口一致性

以下入口使用相同校验规则：

- 组件 `template` prop；
- 实例 `loadTemplate()`；
- 仓储完整文档的读取和保存；
- “导入设计器模板文件”。

导入文件还必须包含本设计器导出的文件信封。直接上传裸模板 JSON 会被拒绝。

每个设计页最多包含一个 `props.autoPaginate: true` 的表格。`allowIncomplete` 不能放宽模板结构或属性错误。

## 表格摘要

表格可通过 `props.summaryFields` 配置安全的相对字段路径：

```json
{
  "summaryFields": {
    "quantityPath": "metrics.qty",
    "amountPath": "metrics.amount"
  }
}
```

未配置时默认使用 `qty` 和 `total`。分页摘要令牌读取当前分页片段，总计令牌读取全部行。
