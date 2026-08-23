# 模板格式（高级）

<div class="docs-meta"><span>类型：TemplateDocument</span><span>schemaVersion：2</span><span>普通接入无需手写</span></div>

只有自定义仓储、直接加载模板或构建模板管理后台时才需要了解本页。优先使用设计器和 `createBlankTemplateDocument()` 产生模板，不要从零拼接 JSON。

## 顶层结构

```ts
interface TemplateDocument {
  schemaVersion: 2
  id: string
  meta: TemplateMeta
  pageSettings: TemplatePageSettings
  pages: TemplatePage[]
}
```

| 字段 | 类型 | 规则 |
| --- | --- | --- |
| `schemaVersion` | `2` | 必须是数字 2，不自动迁移其他版本 |
| `id` | `string` | 仓储中的模板标识 |
| `meta` | `TemplateMeta` | 名称、单位和时间 |
| `pageSettings` | `TemplatePageSettings` | 纸张、边距、背景和打印标记 |
| `pages` | `TemplatePage[]` | 至少包含一个设计页 |

## `meta`

```ts
interface TemplateMeta {
  name: string
  unit: 'mm'
  createdAt: string
  updatedAt: string
}
```

模板几何值统一使用毫米。时间字段使用可解析的字符串，仓储保存时应返回最终更新时间。

## 页面设置

```ts
interface TemplatePageSettings {
  paper: {
    preset: string
    widthMm: number
    heightMm: number
    orientation: 'portrait' | 'landscape'
  }
  margin: { top: number; right: number; bottom: number; left: number }
  background: string
  cornerMarks?: { visible: boolean }
  headerLine?: { visible: boolean; offsetMm: number }
  footerLine?: { visible: boolean; offsetMm: number }
  printMarks?: { visible: boolean }
}
```

边距共同定义内容安全区。背景色是否落到纸面还取决于浏览器“背景图形”设置。

## 设计页

```ts
interface TemplatePage {
  id: string
  title: string
  elements: TemplateElement[]
  groups: TemplateGroup[]
}
```

设计页与运行时打印页不同。一个设计页中的自动分页表格可以生成多个运行页。

## 元素结构

```ts
interface TemplateElement {
  id: string
  pageId: string
  type: PrintElementType
  name: string
  x: number
  y: number
  width: number
  height: number
  content: string
  variable: string
  visible: boolean
  printable: boolean
  locked: boolean
  repeatPerPage: boolean
  rotation: number
  zIndex: number
  props: Record<string, unknown>
  style: Record<string, string | number | undefined>
}
```

元素专属字段位于 `props`，视觉属性位于 `style`。完整可编辑字段见各[元素参考](/elements/)，不要向模板写入函数、DOM、Vue 响应式代理或循环引用。

## 分组

```ts
interface TemplateGroup {
  id: string
  name: string
  elementIds: string[]
}
```

分组只引用同一设计页中的元素 ID。删除元素时必须同步清理组引用。

## 创建和校验

```ts
import {
  createBlankTemplateDocument,
  validateTemplateDocument,
} from '@squirtles331/vue3-plugin-print'

const document = createBlankTemplateDocument({
  meta: { name: '销售订单', unit: 'mm' },
})

const result = validateTemplateDocument(untrustedInput)
if (!result.valid || !result.document) {
  console.error(result.issues)
  return
}
```

校验返回规范克隆，不会把字符串版本号、旧字段或任意属性自动改名。

## 入口一致性

以下入口使用相同模板校验：

- `template` prop；
- `loadTemplate()`；
- 仓储 `get()` 与 `save()`；
- 设计器模板文件导入。

导入文件还需要本设计器导出的文件信封；裸 `TemplateDocument` JSON 不是可导入文件。

## 表格约束

- 每个设计页最多一个 `props.autoPaginate: true` 表格；
- `dataVariable` 和 `footerDataVariable` 是运行数据数组路径；
- 列格式化使用安全配置对象，不执行函数；
- `transform` 只接受支持的排序或等值过滤配置；
- `summaryFields` 使用相对字段路径：

```json
{
  "summaryFields": {
    "quantityPath": "metrics.qty",
    "amountPath": "metrics.amount"
  }
}
```

## 版本策略

当前公开格式固定为 `schemaVersion: 2`。文档只维护当前稳定版 v1；未来若格式变化，应通过明确的版本迁移工具处理，不在读取时静默猜测。
