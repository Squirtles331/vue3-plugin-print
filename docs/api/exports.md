# 根包导出与公开类型

<div class="docs-meta"><span>入口：包根路径</span><span>样式：style.css</span><span>版本：v1</span></div>

## 运行时值

| 导出 | 类型 | 用途 |
| --- | --- | --- |
| `default` | `Plugin` | 全局安装插件 |
| `PrintTemplateStudio` | Vue 组件 | 推荐局部引入 |
| `createBlankTemplateDocument()` | 函数 | 创建规范空模板 |
| `validateTemplateDocument()` | 函数 | 校验未知模板输入 |
| `createLocalTemplateRepository()` | 函数 | 创建 localStorage 模板仓储 |
| `createRestTemplateRepository()` | 函数 | 创建 REST 模板仓储 |
| `createLocalRuntimeDataDraftRepository()` | 函数 | 创建本机测试数据草稿仓储 |

```ts
import {
  PrintTemplateStudio,
  createBlankTemplateDocument,
  createRestTemplateRepository,
  validateTemplateDocument,
} from '@squirtles331/vue3-plugin-print'
```

## 公开类型

| 分类 | 类型 |
| --- | --- |
| 组件 | `PrintTemplateStudioProps`、`PrintTemplateStudioInstance`、`PrintTemplateStudioEditorInstance` |
| 错误与策略 | `PrintPolicy`、`PrintTemplateStudioErrorCode`、`PrintTemplateStudioErrorPayload` |
| 模板 | `TemplateDocument`、`TemplateMeta`、`TemplatePageSettings`、`TemplatePage`、`TemplateElement`、`TemplateGroup`、`TemplateIssue` |
| 元素 | `PrintElementType` |
| 仓储 | `TemplateRepository`、`RuntimeDataDraftRepository`、`TemplateSummary` |
| 结果 | `TemplateResult` |

```ts
import type {
  PrintTemplateStudioErrorPayload,
  PrintTemplateStudioInstance,
  TemplateDocument,
  TemplateRepository,
} from '@squirtles331/vue3-plugin-print'
```

## 样式入口

```ts
import '@squirtles331/vue3-plugin-print/style.css'
```

只导入组件而不导入样式会导致设计器布局和内部控件显示异常。

## 非公开入口

不要从 `dist` 内部文件、`src/print-designer` 或文档演示代码导入。内部组件、元素工厂、检查器 Schema 和演示场景可以在补丁版本中调整，不属于兼容承诺。

组件详细接口见[组件 API](/api/component)，模板结构见[模板格式](/api/template-format)。
