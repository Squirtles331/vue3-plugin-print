# 快速开始

默认接入路径是“引入主组件 → 传入业务数据 → 保存或选择模板 → 预览并打印”。首次接入不需要维护模板对象。

## 安装

```bash
npm install @squirtles331/vue3-plugin-print
```

## 局部引入

```vue
<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const orderData = {
  orderNo: 'SO-2026-001',
  customer: { name: '示例客户' },
  items: [{ name: '商品 A', qty: 2, total: 39.8 }],
}
</script>

<template>
  <PrintTemplateStudio
    :runtime-data="orderData"
    storage-namespace="sales-order"
    :height="720"
    @error="console.error"
  />
</template>
```

这里的 `runtime-data` 是本次业务数据。`storage-namespace` 用于划分模板库、元素预设和测试数据草稿，不是模板 ID，也不会自动保存模板。

模板必须由用户点击“保存”后才进入仓储。未传 `runtime-data` 时，设计器中的测试数据草稿会按当前模板自动保存在本机，但不会进入模板内容。

## 打印

用户可直接点击设计器中的“预览”和“打印”。通过组件实例打印时：

```ts
await studio.value?.print()
await studio.value?.print(oneTimeOrderData)
```

第二种写法只为本次打印临时使用数据，不会改变设计器当前预览。需要持续更新时调用 `setRuntimeData(data)`。

浏览器打印对话框建议选择“100% / 实际大小”并关闭页眉页脚；模板使用背景色时还要启用“背景图形”。

下一步可阅读[组件使用](/guide/usage)。受控模板同步和 JSON 结构请直接查看[高级组件 API](/api/component)与[模板格式](/api/template-format)。
