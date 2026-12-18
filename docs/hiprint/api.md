# 组件与函数 API

[Vue3 Plugin Print](/hiprint/overview) 是基于 [vue-plugin-hiprint](https://github.com/CcSimple/vue-plugin-hiprint) 的 Vue 3 业务打印封装。上游引擎负责模板设计、渲染和打印，本项目提供 Vue 组件、字段绑定、草稿保存和发布流程。

| 要完成的任务 | 使用的入口 |
| --- | --- |
| 在已有页面嵌入编辑器，自行管理模板 | [`PrintTemplateStudio`](#printtemplatestudio-模板设计器) |
| 让业务人员选择单据类型、保存草稿、发布并预览正式单据 | [`PrintBusinessStudio`](#printbusinessstudio-业务设计器) |
| 复用已有审批页面，单独调用业务接口 | [`createPrintApi`](#createprintapi) |
| 在订单列表或详情页预览、打印 | [`renderTemplateHtml` 和 `printTemplate`](#模板与打印函数) |

## 引入方式

组件、函数和类型均从 `@squirtles331/vue3-plugin-print` 导出。按需导入组件即可使用。若多个页面都使用设计器，也可以用默认插件全局注册两个组件。

```ts
import { createApp } from 'vue'
import PrintPlugin from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
import App from './App.vue'

createApp(App).use(PrintPlugin).mount('#app')
```

在应用中引入一次 `style.css`。设计器和打印引擎依赖浏览器环境，使用 SSR 时请在客户端挂载组件、调用预览和打印函数。

## PrintTemplateStudio 模板设计器

默认打开一张空白 A4 纸。设置 `business-type` 可启用业务模式，宿主负责提供字段字典、加载模板并处理保存请求。需要内置的业务接口流程时，可直接使用 [`PrintBusinessStudio`](#printbusinessstudio-业务设计器)。

### 组件属性

所有属性均可选。Vue 模板采用短横线写法，TypeScript 属性名使用驼峰写法。

| 属性 | 类型 | 默认值与用途 |
| --- | --- | --- |
| `v-model:template` | `HiprintTemplate` | 默认由 `makeEmptyTemplate()` 生成。同步 hiprint 模板对象，加载其他模板时请替换整个对象 |
| `v-model:runtime-data` | `PrintData` | 默认 `{}`。设计器预览和打印时使用的单份数据 |
| `height` | `number \| string` | 默认 `720`。数字按像素计算，字符串可传 `100dvh` 等 CSS 长度 |
| `template-name` | `string` | 顶部标题，默认显示“打印模板设计器” |
| `storage-key` | `string` | 本地模板列表的 `localStorage` 键，默认 `vue3-plugin-print.hiprint.v1` |
| `business-type` | `string` | 默认未设置。传入非空场景编码后，启用字段校验和草稿保存，并按编码筛选示例 |
| `fields` | `PrintField[]` | 默认 `[]`。业务模式下请提供可绑定字段和明细列 |
| `saving` | `boolean` | 默认 `false`。宿主提交草稿期间设为 `true`，显示加载状态并禁用编辑操作 |

`#brand` 插槽位于标题后，可放置返回链接等自定义内容。

### 事件

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `ready` | 无 | 引擎和画布初始化成功，可以调用实例方法 |
| `update:template` | `HiprintTemplate` | 设计器修改模板，向宿主发送新快照 |
| `update:runtimeData` | `PrintData` | 设计器更新预览数据，例如应用新数据或打开本地模板 |
| `dirty-change` | `boolean` | 未保存状态发生变化。本地模式跟踪模板和预览数据，业务模式只跟踪模板 |
| `save` | `HiprintTemplate` | 本地模式写入浏览器成功，或业务模式请求宿主保存草稿 |
| `error` | `Error` | 初始化、模板导入、保存或预览等操作失败，错误信息可从 `error.message` 读取 |

**处理 `save` 时请区分两种模式。** 本地模式已将模板和预览数据一起保存到浏览器。业务模式只发出模板快照，宿主应在后端写入成功后调用 `markSaved(snapshot)`。导出 JSON 文件不会触发 `save`。参见[模板存储](/hiprint/storage)。

### 实例方法

通过模板引用访问 `PrintTemplateStudioInstance`。等待 `ready` 事件后再调用，避免在引擎加载期间读取模板。

| 方法 | 返回类型 | 行为 |
| --- | --- | --- |
| `getTemplate()` | `HiprintTemplate` | 取得当前模板的独立快照，不含预览数据 |
| `preview()` | `void` | 使用当前模板和数据打开预览窗口 |
| `print()` | `void` | 使用当前模板和数据直接发起浏览器打印。模板校验失败时可能同步抛出异常 |
| `markSaved(snapshot)` | `void` | 按传入的 `HiprintTemplate` 快照更新已保存状态，保留请求期间产生的新修改 |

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
  <button :disabled="!ready" @click="studio?.preview()">预览当前模板</button>
  <PrintTemplateStudio ref="studio" @ready="ready = true" />
</template>
```

## PrintBusinessStudio 业务设计器

组件通过[业务接口](/hiprint/backend)加载场景、保存草稿、发布模板和读取正式单据。**预览** 使用当前编辑内容与样例数据。**正式单据预览** 按单据编号请求已发布模板与业务数据，保存草稿后仍显示原发布版。

| 属性 | 类型 | 默认值与用途 |
| --- | --- | --- |
| `api-base` | `string` | 默认 `/api/print`。客户端自动追加 `/scenarios` |
| `initial-code` | `string` | 初次打开的场景编码，例如 `ERP_SALES_ORDER`。省略时使用列表第一项 |
| `request` | `typeof fetch` | 默认 `globalThis.fetch`。可封装鉴权，请返回原始 `Response` |
| `height` | `number \| string` | 默认 `760`。数字按像素计算，也可传 CSS 长度 |

- `#start` 插槽位于业务工具栏开头，可插入返回链接。
- `@error` 接收 `Error`。遇到版本冲突时，请先导出未保存的模板，再重新加载最新草稿并核对差异。

## createPrintApi

`createPrintApi(apiBase?, request?)` 创建独立的业务客户端，默认参数与 `PrintBusinessStudio` 相同。所有方法返回 Promise，成功时自动提取响应 JSON 的 `data` 字段。

| 方法 | 成功结果 | 用途 |
| --- | --- | --- |
| `list()` | `ScenarioSummary[]` | 列出场景及其单据编号 |
| `load(code)` | `PrintScenario` | 获取最新草稿、字段字典、样例数据和版本号 |
| `saveDraft(code, template, expectedRevision)` | `PrintVersions` | 保存 `HiprintTemplate` 草稿并返回新版本号 |
| `publish(code, expectedRevision)` | `PrintVersions` | 将指定草稿发布为正式版本 |
| `getDocument(code, documentId)` | `PrintDocument` | 获取正式单据的 `template`、`printData` 和发布版本 `revision` |

`code`、`documentId` 均为字符串。保存时传入加载草稿得到的 `revision` 作为 `expectedRevision`，发布时使用最近一次保存返回的 `revision`。

HTTP 非成功响应会抛出 `PrintApiError`，通过 `error.status` 读取状态码，例如 `409` 表示版本冲突。网络中断或响应结构错误也会导致调用失败，捕获时请先用 `error instanceof PrintApiError` 判断。

### 自定义请求函数

如果业务系统使用令牌鉴权，请保留客户端传入的请求方法、请求体和 JSON 请求头。以下函数每次请求时读取当前令牌，返回原始 `Response`，由客户端解析响应。

```ts
import { createPrintApi } from '@squirtles331/vue3-plugin-print'

export function createOrderClient(getToken: () => string) {
  const request: typeof fetch = (input, init) => {
    const headers = new Headers(init?.headers)
    headers.set('Authorization', `Bearer ${getToken()}`)
    return fetch(input, { ...init, headers })
  }
  return createPrintApi('/api/print', request)
}
```

## 模板与打印函数

在已有业务页调用这些函数，无需挂载设计器。

| 函数 | 返回类型 | 行为 |
| --- | --- | --- |
| `makeEmptyTemplate()` | `HiprintTemplate` | 新建包含一个 A4 面板的模板 |
| `parseTemplateFile(content)` | `HiprintTemplate` | 解析模板 JSON 字符串或对象，结构错误时同步抛出异常 |
| `renderTemplateHtml(template, data?)` | `Promise<string>` | 在浏览器中生成包含 hiprint 容器的预览 HTML |
| `printTemplate(template, data?)` | `Promise<void>` | 在浏览器中发起打印。Promise 完成后，用户仍可取消打印 |

后两个函数的 `template` 可传 `HiprintTemplate` 或 JSON 字符串，`data` 可传 `PrintData` 或 `PrintData[]`，默认值为 `{}`。需要打印正式单据时，将 `getDocument()` 返回的模板和数据一起传入。完整示例见[单据打印](/hiprint/print)。

```ts
import { createPrintApi, printTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const api = createPrintApi()

export async function printOrder(documentId: string) {
  const { template, printData } = await api.getDocument('ERP_SALES_ORDER', documentId)
  await printTemplate(template, printData)
}
```

::: warning 仅使用可信模板和数据
hiprint 模板可以包含 HTML 和可执行的格式化函数。`parseTemplateFile` 只检查结构。请在服务端校验模板写入权限、字段和资源来源，避免直接渲染来自外部的 HTML。
:::

## TypeScript 类型

| 导出类型 | 关键字段或用途 |
| --- | --- |
| `HiprintTemplate` | 根属性 `panels` 是面板数组，每个面板可包含纸张尺寸和 `printElements` |
| `PrintData` | `Record<string, unknown>`，表示一份单据的数据 |
| `PrintField` | `key`、`label`、`type` 均为字符串。数组字段使用 `type: 'array'`，由 `children` 定义明细列 |
| `ScenarioSummary` | `code`、`name`、`category`、`documentId` |
| `PrintVersions` | `revision` 是草稿版本，`publishedRevision` 是已发布版本，`0` 表示尚未发布 |
| `PrintScenario` | 包含场景摘要、版本号、草稿 `template`、字段 `fields` 和样例 `sample` |
| `PrintDocument` | 正式打印所用的 `template`、`printData`、`revision` |
| `PrintTemplateStudioProps`、`PrintBusinessStudioProps` | 两个组件各自的属性和事件回调类型 |
| `PrintTemplateStudioInstance` | `PrintTemplateStudio` 通过 `ref` 公开的四个方法 |
