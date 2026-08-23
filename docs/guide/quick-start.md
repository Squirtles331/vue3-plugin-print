# 快速开始

本页用一个订单示例完成“安装 → 显示设计器 → 创建并保存模板 → 预览 → 浏览器打印”。首次接入不需要维护模板对象。

<div class="docs-meta"><span>适合：第一次接入</span><span>预计：5 分钟</span><span>结果：唤起首次打印</span></div>

## 环境要求

- Vue 3.5 或更高版本；
- Node.js 20 或更高版本；
- 当前桌面版 Chrome 或 Edge。

## 安装

```bash
npm install @squirtles331/vue3-plugin-print
```

## 局部引入

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { PrintTemplateStudioInstance } from '@squirtles331/vue3-plugin-print'
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const studio = ref<PrintTemplateStudioInstance>()
const orderData = {
  orderNo: 'SO-2026-001',
  customer: { name: '示例客户' },
  items: [{ name: '商品 A', qty: 2, total: 39.8 }],
}

function handleError(error: unknown) {
  console.error(error)
}
</script>

<template>
  <PrintTemplateStudio
    ref="studio"
    :runtime-data="orderData"
    storage-namespace="sales-order"
    :height="720"
    @error="handleError"
  />
</template>
```

`runtime-data` 是当前业务单据的数据。`storage-namespace` 用于划分模板库、元素预设和测试数据草稿，不是模板 ID，也不会自动保存模板。

## 创建并保存模板

1. 启动业务应用并打开设计器。
2. 点击顶部“新建”，选择一个起始模板。
3. 从左侧“数据”面板选择字段，并绑定到文本或表格元素。
4. 点击“保存”。只有这一步会把当前模板写入模板仓储。

首次体验也可以直接使用设计器启动时显示的模板。需要了解界面和编辑操作时，继续阅读[认识设计器](/manual/overview)。

## 预览并打印

操作员可以点击顶部“预览”检查分页和数据，再点击“打印”。开发者也可以通过实例触发打印：

```ts
await studio.value?.whenReady()
await studio.value?.print()
await studio.value?.print(oneTimeOrderData)
```

`print(oneTimeOrderData)` 只在这一次预检和打印中使用参数，不改变设计器当前预览。需要持续更新时调用 `setRuntimeData(data)`。

在浏览器打印对话框中：

1. 选择模板对应的纸张尺寸和方向；
2. 缩放选择“100%”或“实际大小”；
3. 关闭浏览器页眉和页脚；
4. 模板包含背景色时启用“背景图形”。

如果打印被预检阻止，请根据提示修复缺失数据、空图片/条码或越过安全区的元素，再重新预览。完整说明见[预览与打印](/manual/preview-and-print)。

<DocsDemo
  scenario="first-print"
  title="首次打印订单"
  description="使用虚构订单数据运行真实设计器；桌面端可在本页按需加载。"
  image="/manual/runtime-preview.png"
/>

## 下一步

- 业务操作员：从[认识设计器](/manual/overview)开始。
- 集成开发者：阅读[组件使用](/guide/usage)和[模板仓储](/examples/repository)。
- 高级集成：查看[组件 API](/api/component)与[模板格式](/api/template-format)。
