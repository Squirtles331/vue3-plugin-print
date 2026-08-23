# 组件使用

本页面向负责把设计器嵌入 Vue 业务系统的开发者。推荐保持业务数据、模板仓储和编辑器状态各自只有一个真源。

<div class="docs-meta"><span>适合：集成开发者</span><span>阅读：10 分钟</span><span>推荐：单向业务数据</span></div>

## 推荐组件结构

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type {
  PrintTemplateStudioErrorPayload,
  PrintTemplateStudioInstance,
} from '@squirtles331/vue3-plugin-print'
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const studio = ref<PrintTemplateStudioInstance>()

function handleError(error: PrintTemplateStudioErrorPayload) {
  console.error(error.code, error.scope, error.message, error.issues)
}
</script>

<template>
  <PrintTemplateStudio
    ref="studio"
    :runtime-data="orderData"
    storage-namespace="sales-order"
    @error="handleError"
  />
</template>
```

## 三种运行数据模式

### 单向业务数据（推荐）

```vue
<PrintTemplateStudio :runtime-data="orderData" />
```

宿主控制业务数据，设计器不会修改它。订单、出库单等生产数据应优先使用此模式。

### 本机测试数据草稿

```vue
<PrintTemplateStudio storage-namespace="invoice" />
```

不传运行数据时，设计器会按模板保存本机测试数据草稿。草稿不会写入模板仓储，也不应作为正式业务数据源。

### 允许设计器修改宿主状态

```vue
<PrintTemplateStudio v-model:runtime-data="editableTestData" />
```

仅当业务确实允许设计器编辑宿主状态时使用双向绑定。

## 命名空间和租户切换

`storageNamespace` 默认是 `default`，共同划分内置模板库、元素预设和测试数据草稿。多个实例使用相同值会主动共享这些数据；需要隔离时使用不同值。

仓储和命名空间在本次挂载期间固定。切换租户时通过 Vue `key` 重新挂载：

```vue
<PrintTemplateStudio
  :key="tenantId"
  :repository="tenantRepository"
  :storage-namespace="tenantId"
/>
```

只更新 REST 令牌不需要重建仓储，使用动态 `getHeaders()` 即可。

## 实例控制

```ts
await studio.value?.whenReady()
await studio.value?.loadTemplate(document, { force: true })

const result = studio.value?.getTemplate()
if (result?.valid && result.document) {
  await saveElsewhere(result.document)
}

studio.value?.setRuntimeData(nextData)
await studio.value?.print()
await studio.value?.print(oneTimeData)
```

`loadTemplate()` 默认在存在未保存修改时请求确认，`force: true` 可跳过确认。`getTemplate()` 始终返回 `{ valid, document, issues }`。`print(data)` 不改变当前预览数据。

## 保存与导入

- 模板只在用户点击“保存”后写入仓储。
- “导入设计器模板文件”只接受本设计器导出的文件信封，不接受任意 JSON。
- 导入、组件传入、实例加载和仓储完整文档读写使用同一套校验。
- 不规范字段不会被自动改名、补写或转换。

## 错误事件

```vue
<PrintTemplateStudio @error="handleStudioError" />
```

```ts
function handleStudioError(payload: PrintTemplateStudioErrorPayload) {
  console.error(payload.code, payload.message, payload.issues)
}
```

错误事件覆盖模板、导入、仓储、运行数据、预检和打印资源失败。`issues` 保留详细字段路径，便于定位业务数据或模板问题。

生产系统至少应向操作员显示 `message`，并在日志中保留 `code`、`scope` 和 `issues`。错误码与处理建议见[故障排查](/manual/troubleshooting)。

## 能力与兼容边界

- 组件面向 Vue 3.5+；没有 React 或原生 Web Component 入口。
- 输出依赖当前桌面版 Chrome 或 Edge 的浏览器原生打印。
- 不支持通用 DOM 打印、PDF/图片导出、静默打印、云打印或 SSR。
- `repository` 和 `storageNamespace` 在一次挂载期间固定；不要把 prop 热更新当成租户切换机制。
- 预览与打印使用同一套模板渲染、分页和预检，但实际纸张偏差仍受浏览器与打印机驱动控制。

公开 Props、Events、实例方法和受控模板模式见[组件 API](/api/component)。

## 按需求继续阅读

- 数据更新与一次性打印：[运行数据](/guide/runtime-data)；
- 宿主持有模板：[受控模板](/guide/controlled-template)；
- 通过 ref 调用：[实例控制](/guide/instance-control)；
- 后端保存与租户切换：[仓储与多租户](/guide/repository-and-tenancy)；
- 生产提示和日志：[错误处理](/guide/errors)。
