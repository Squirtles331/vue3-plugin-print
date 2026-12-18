---
description: 在现有 Vue 3 页面用 printTemplate 打印销售订单，复用 hiprint 模板或按单号读取已发布版本。
---

<script setup>
import SalesOrderFiles from '../.vitepress/theme/components/SalesOrderFiles.vue'
</script>

# 单据打印

已有订单列表时，可以直接调用本包的 `printTemplate()`。它会加载 `vue-plugin-hiprint`，将模板和业务数据交给上游插件打印。页面无需挂载编辑组件。

## 用现有模板打印

按[快速开始](/hiprint/quick-start)安装 v2。下载下面两份文件，和 Vue 组件放在同一目录。模板保存版式，数据文件提供脱敏的销售订单。

<SalesOrderFiles />

```vue
<script setup>
import { printTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
import template from './template.json'
import order from './sample.json'

async function printOrder() {
  await printTemplate(template, order)
}
</script>

<template>
  <button type="button" @click="printOrder">
    打印 {{ order.documentNo }}
  </button>
</template>
```

点击按钮，检查打印预览是否显示 `SO20261214001`、两行商品和价税合计 `1130.00`。要复用版式，把 `order` 替换为你的订单对象，保持字段名和明细数组结构一致。

## 按单号读取正式版本

如果业务人员可以在线改版，请在点击打印时从后端读取已发布模板。已有业务接口可以自行取数，再调用上面的函数。采用本项目的[接口约定](/hiprint/backend)时，只接打印按钮需要实现一个 GET 请求。

```http
GET /api/print/scenarios/ERP_SALES_ORDER/documents/SO20261214001
```

`createPrintApi` 会解开响应的 `data`，返回 `template`、`printData` 和 `revision`。后端需要先检查用户对这张单据的访问权限，再返回正式快照和实际数据。

```vue
<script setup>
import { ref } from 'vue'
import { createPrintApi, printTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

defineProps({ documentId: { type: String, required: true } })

const api = createPrintApi('/api/print')
const busy = ref(false)
const error = ref('')

async function printOrder(id) {
  busy.value = true
  error.value = ''
  try {
    const { template, printData } = await api.getDocument('ERP_SALES_ORDER', id)
    await printTemplate(template, printData)
  }
  catch (cause) {
    error.value = cause instanceof Error ? cause.message : '无法打印此订单'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <button type="button" :disabled="busy" @click="printOrder(documentId)">
    {{ busy ? '正在准备…' : '打印订单' }}
  </button>
  <span v-if="error" role="alert">{{ error }}</span>
</template>
```

保存为 `OrderPrint.vue`，在订单行中传入 `<OrderPrint :document-id="row.documentNo" />`。需要鉴权时，可为 `createPrintApi` 传入第二个参数，见[请求函数](/hiprint/api#自定义请求函数)。

::: warning 模板来源
hiprint 模板可以包含 HTML 和格式化函数。只加载可信模板和数据。直接打印前，请由业务系统对模板选项和外部资源地址进行校验。
:::

## 打印设置

- **先核对版式。** 建议先在桌面 Chrome 或 Edge 中选择另存为 PDF，检查页数、表格分页、合计和签字区。
- **再校准尺寸。** 选择与模板一致的纸张和方向，按实际大小打印，关闭浏览器页眉和页脚。标签或套打场景要用实际打印机测量偏移。
- **区分发起与完成。** `printTemplate()` 返回时已发起浏览器打印。用户可能取消，也可能遇到缺纸。业务系统不应据此自动将单据标为已出纸。

本包的默认流程使用浏览器打印对话框，关闭了上游插件到本地打印客户端的自动连接。需要在页面中先展示 HTML 时，可查看 [`renderTemplateHtml()`](/hiprint/api#模板与打印函数)。
