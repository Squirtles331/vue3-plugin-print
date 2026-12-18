# 模板存储

一张销售订单模板可以打印许多订单。保存版式时，保留 `vue-plugin-hiprint` 设计器生成的完整 `template` 对象。打印时再传入当前订单的 `printData`，由上游引擎渲染并发起浏览器打印。

| 需求 | 使用方式 | 保存的内容 |
| --- | --- | --- |
| 在同一浏览器继续编辑 | **保存 → 保存到浏览器** | 模板和预览数据 |
| 备份版式或换电脑 | **导入导出 → 导出模板** | hiprint 模板 JSON，预览数据另行准备 |
| 多人维护并发布模板 | [`PrintBusinessStudio`](/hiprint/backend) | 后端分别保存草稿和已发布快照 |
| 沿用现有审批页面 | [自行处理 `save` 事件](#业务草稿和正式版本) | 由宿主接收模板快照、提交草稿并管理版本 |

## 本地模板

在本地设计器中按 `Ctrl+S`，首次保存时输入名称。之后从 **本地模板** 搜索并打开记录，继续保存会更新这条记录。删除也在该列表中完成。

`PrintTemplateStudio` 默认使用当前站点的 `localStorage`，存储键为 `vue3-plugin-print.hiprint.v1`。可以通过 `storage-key` 按用途分开列表，例如单独保存销售订单模板。

```vue
<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintTemplateStudio storage-key="sales-order.templates" />
</template>
```

清理站点数据会删除本地记录。共享设备请使用脱敏样例，并及时导出重要模板。导入文件时只选择来自可信来源的模板，hiprint 的格式化函数可能执行代码。

## 业务草稿和正式版本

使用本包的 `PrintBusinessStudio` 时，组件已处理[五个业务接口](/hiprint/backend#五个-http-接口)。**保存草稿** 只更新草稿。**发布草稿** 后，新发起的正式打印才使用新版式。

若已有自己的审批流程，可以直接嵌入 `PrintTemplateStudio`。传入 `business-type` 后，工具栏显示 **保存草稿**，隐藏浏览器模板库。此时按 `Ctrl+S` 或点击 **保存草稿**，组件先校验业务字段，再通过 `@save` 把模板快照交给当前页面。

### 在审批页面保存销售订单草稿

下例用 `createPrintApi` 加载和保存 `ERP_SALES_ORDER`，发布操作留给审批页面。已有其他接口时，替换 `api.load` 和 `api.saveDraft` 两处调用即可。

```vue
<script setup lang="ts">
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
import { onMounted, shallowRef, useTemplateRef } from 'vue'
import '@squirtles331/vue3-plugin-print/style.css'

const api = createPrintApi('/api/print')
const studio = useTemplateRef<PrintTemplateStudioInstance>('studio')
const detail = shallowRef<PrintScenario>()
const saving = shallowRef(false)
const message = shallowRef('')

function report(error: unknown) {
  if (error instanceof PrintApiError && error.status === 409) {
    message.value = '版本冲突，请先导出当前模板，再刷新页面核对最新草稿。'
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
    message.value = '草稿已保存，等待审批发布。'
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

### 怎样确认保存成功

- **加载成功后再挂载。** 加载失败时显示错误，避免用空白模板覆盖已有草稿。
- **后端确认后再调用 `markSaved(snapshot)`。** 传入本次提交的快照，只更新返回的版本号。若请求期间又发生编辑，后续修改仍会显示为未保存。
- **保存失败时保留画布。** 遇到 409 先导出当前模板，再加载并核对他人修改。需要拦截应用内跳转时，可用 `@dirty-change` 获取未保存状态。

## 字段与数据来源

| 设计器输入 | 销售订单示例 |
| --- | --- |
| `template` | 完整的 `panels`、纸张属性、元素和绑定配置 |
| `fields` | 文本绑定 `documentNo`，表格绑定 `items`，明细列来自 `items` 的 `children` |
| `runtime-data` | 设计时使用 `sample`。在业务模式导入模板后，仍沿用当前场景的字段与样例数据 |

业务模板禁用 HTML 元素和脚本格式化器。金额大写等计算结果应由后端提供。正式打印使用 `getDocument(code, documentId)` 返回的 `template` 和 `printData`，详见[订单页打印](/hiprint/print)。
