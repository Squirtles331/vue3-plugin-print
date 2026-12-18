# 模板保存与加载

## 本地模板

点击 **保存 → 保存到浏览器**，会在当前站点的 `localStorage` 中保存模板和预览数据。使用 **本地模板** 搜索、重新打开或删除记录。通过 `storage-key` 可分开存放不同场景的模板。

本地存储只在当前浏览器中生效，清理网站数据后记录会丢失。请使用脱敏数据并导出重要模板。**导出模板** 导出 hiprint 配置，正式打印时请另行传入单据数据。

## 业务草稿和正式版本

如需场景选择、草稿保存、发布及正式单据预览，直接使用 [`PrintBusinessStudio`](/hiprint/backend)。**保存草稿** 更新后台草稿。**发布草稿** 才会更换正式打印使用的模板。**保存到浏览器** 仅创建本地副本。

需要把设计器嵌入现有的审批或版本管理页面时，可以用 `PrintTemplateStudio` 与 `createPrintApi` 自行管理草稿。下例对应同一套[后端接口](/hiprint/backend)，支持加载和保存销售订单草稿，发布留给宿主的审核流程。

```vue
<script setup lang="ts">
import { onMounted, shallowRef, useTemplateRef } from 'vue'
import type {
  HiprintTemplate,
  PrintScenario,
  PrintTemplateStudioInstance,
} from '@squirtles331/vue3-plugin-print'
import {
  createPrintApi,
  PrintApiError,
  PrintTemplateStudio,
} from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const api = createPrintApi('/api/print')
const studio = useTemplateRef<PrintTemplateStudioInstance>('studio')
const detail = shallowRef<PrintScenario>()
const saving = shallowRef(false)
const message = shallowRef('')

function report(error: unknown) {
  if (error instanceof PrintApiError && error.status === 409) {
    message.value = '版本冲突，请先导出当前修改，再刷新页面并核对最新草稿。'
    return
  }
  message.value = error instanceof Error ? error.message : '模板操作失败'
}

onMounted(async () => {
  try {
    detail.value = await api.load('ERP_SALES_ORDER')
  }
  catch (error) {
    report(error)
  }
})

async function save(snapshot: HiprintTemplate) {
  const current = detail.value
  if (!current || saving.value) return
  saving.value = true
  message.value = ''
  try {
    const versions = await api.saveDraft(current.code, snapshot, current.revision)
    detail.value = { ...current, ...versions }
    studio.value?.markSaved(snapshot)
    message.value = '草稿已保存，发布后用于正式打印。'
  }
  catch (error) {
    report(error)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <p v-if="message" role="status">{{ message }}</p>
  <PrintTemplateStudio
    v-if="detail"
    ref="studio"
    :template="detail.template"
    :runtime-data="detail.sample"
    :template-name="detail.name"
    :business-type="detail.code"
    :fields="detail.fields"
    :saving="saving"
    @save="save"
    @error="report"
  />
</template>
```

用户选择 **保存草稿** 或按 Ctrl+S 时，组件触发 `save`。后端确认成功后，更新版本号并把本次请求的快照传给 `markSaved(snapshot)`。这样能避免把请求期间的新修改也标记为已保存。加载失败时保留错误提示，避免用空白模板覆盖已有数据。

## 字段与数据来源

- `fields` 是业务字段字典。文本绑定顶层字段，表格绑定 `type: 'array'` 的字段，列取自 `children`。
- 业务模式会检查字段和明细列，拒绝 HTML 元素和脚本格式化器。需要计算或转换的值可由后端先行处理。
- `sample` 是设计用的样例数据。正式打印应通过 `getDocument(code, documentId)` 获取授权单据的 `printData` 和已发布模板。
