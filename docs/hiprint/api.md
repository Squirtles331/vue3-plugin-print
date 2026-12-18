# 组件与函数 API

默认导出是 Vue 插件。`app.use()` 会全局注册 `PrintTemplateStudio` 和 `PrintBusinessStudio`。也可以在单个页面具名导入所需组件。两种方式均需引入 `@squirtles331/vue3-plugin-print/style.css`。

## PrintBusinessStudio 业务设计器

通过接口加载场景、保存和发布模板、预览正式单据。操作示例及返回格式见[业务场景与后端接口](/hiprint/backend)。

| 属性 | 类型 | 用途 |
| --- | --- | --- |
| `api-base` | `string` | 服务根路径，默认 `/api/print` |
| `initial-code` | `string` | 初始场景编码，例如 `ERP_SALES_ORDER`，省略时打开列表第一项 |
| `request` | `typeof fetch` | 自定义请求函数，例如封装登录态的 fetch |
| `height` | `string \| number` | 高度默认 760 像素，可传 CSS 长度 |

`@error` 收到 `Error`。HTTP 请求返回非成功状态时可通过 `error instanceof PrintApiError` 判断，并检查 `error.status`。`#start` 插槽可在业务工具栏开头放置返回链接。

### createPrintApi

`createPrintApi(apiBase?, request?)` 创建独立客户端，参数默认与业务设计器相同。所有方法均返回 Promise，成功时已解开响应的 `data` 字段。

| 方法 | 成功结果类型 |
| --- | --- |
| `list()` | `ScenarioSummary[]` |
| `load(code)` | `PrintScenario` |
| `saveDraft(code, template, expectedRevision)` | `PrintVersions` |
| `publish(code, expectedRevision)` | `PrintVersions` |
| `getDocument(code, documentId)` | `PrintDocument` |

## PrintTemplateStudio 模板设计器

以下属性、事件和实例方法属于 `PrintTemplateStudio`。它支持本地编辑与打印，也可以由宿主[自行接入模板存储](/hiprint/storage)。

### 组件属性

| 模板属性 | 类型 | 用途 |
| --- | --- | --- |
| `v-model:template` | `HiprintTemplate` | 同步 hiprint 原生模板。用 `makeEmptyTemplate()` 新建空白页 |
| `v-model:runtime-data` | `PrintData` | 同步编辑、预览和打印使用的普通 JSON 对象 |
| `height` | `string \| number` | 高度默认 720 像素，也可传 `100dvh` 等 CSS 长度 |
| `storage-key` | `string` | 本地模板的存储键。可按业务和用户分开配置 |
| `template-name` | `string` | 顶部显示的模板名 |
| `business-type` | `string` | 单据类型。设置后启用业务草稿流程，并按单据类型筛选示例 |
| `fields` | `PrintField[]` | 字段字典。明细数组通过 `children` 定义各列 |
| `saving` | `boolean` | 业务系统正在保存草稿时设为 `true` |

### 事件

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `ready` | 无 | 设计器初始化完成，可以调用实例方法 |
| `update:template` | `HiprintTemplate` | 模板同步给宿主 |
| `update:runtimeData` | `PrintData` | 打印数据同步给宿主 |
| `dirty-change` | `boolean` | 报告当前是否有未保存的修改 |
| `save` | `HiprintTemplate` | 本地模式保存成功，或业务模式请求保存草稿 |
| `error` | `Error` | 发生错误时由宿主接收 |

### 实例方法

等待 `ready` 后，通过组件的 `ref` 调用实例。`PrintTemplateStudioInstance` 为公开的实例类型。主动调用实例方法时请捕获异常，例如模板不符合业务字段约束时，`print()` 可能直接抛出错误。

| 方法 | 返回值 | 用途 |
| --- | --- | --- |
| `getTemplate()` | `HiprintTemplate` | 取得当前模板快照 |
| `preview()` | `void` | 打开预览窗口 |
| `print()` | `void` | 使用当前模板和数据请求浏览器打印 |
| `markSaved(template)` | `void` | 将后端保存成功的那份快照标记为已保存 |

```vue
<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import type { PrintTemplateStudioInstance } from '@squirtles331/vue3-plugin-print'
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const studio = useTemplateRef<PrintTemplateStudioInstance>('studio')
const ready = shallowRef(false)
</script>

<template>
  <button :disabled="!ready" @click="studio?.preview()">打开预览</button>
  <PrintTemplateStudio ref="studio" @ready="ready = true" />
</template>
```

## 模板与打印函数

所有函数均为包根入口的具名导出。

| 函数 | 返回值 | 用途 |
| --- | --- | --- |
| `makeEmptyTemplate()` | `HiprintTemplate` | 生成带一个 A4 面板的空白模板 |
| `parseTemplateFile(content)` | `HiprintTemplate` | 从 JSON 字符串或对象读取模板。结构错误时抛出异常 |
| `renderTemplateHtml(template, data?)` | `Promise<string>` | 使用 hiprint 在浏览器中生成预览 HTML |
| `printTemplate(template, data?)` | `Promise<void>` | 无需挂载设计器，直接调用浏览器打印 |

后两个函数的 `template` 可传模板对象或 JSON 字符串。`data` 接受一个 `PrintData` 对象或对象数组，省略时使用 `{}`。打印函数返回只表示已向浏览器发起请求，用户可能在打印窗口取消。

```ts
import { parseTemplateFile, printTemplate, renderTemplateHtml } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

export async function printOrder(savedJson: string, documentNo: string) {
  const template = parseTemplateFile(savedJson)
  await printTemplate(template, { documentNo })
}

export async function previewOrder(savedJson: string, documentNo: string) {
  return renderTemplateHtml(savedJson, { documentNo })
}
```

::: warning 模板来源
hiprint 支持 HTML 和可执行的格式化函数。`parseTemplateFile` 检查模板结构，无法判断代码或数据是否安全。只渲染受信任的模板和数据。服务端应校验模板写入权限、字段和资源来源，避免直接展示外部提供的 HTML。
:::

## TypeScript 类型

业务接入可使用 `PrintBusinessStudioProps`、`ScenarioSummary`、`PrintScenario`、`PrintVersions` 和 `PrintDocument`。

模板设计可使用 `HiprintTemplate`、`PrintData`、`PrintField`、`PrintTemplateStudioProps` 和 `PrintTemplateStudioInstance`。见[保存草稿的完整示例](/hiprint/storage)。
