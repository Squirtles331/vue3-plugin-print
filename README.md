# @squirtles331/vue3-plugin-print

Vue3 打印模板设计器。业务应用传入运行数据，操作员维护订单、出库单、标签或长表格模板，预览确认后使用浏览器原生打印。

## 安装

```bash
npm install @squirtles331/vue3-plugin-print
```

## 快速开始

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

模板只有在操作员点击“保存”后才会写入仓储。`storageNamespace` 用于隔离模板库、元素预设和测试数据草稿，不是模板 ID。

默认插件安装方式也可使用，但只会全局注册 `PrintTemplateStudio`，不会向宿主应用注册设计器内部组件：

```ts
import { createApp } from 'vue'
import PrintTemplateStudioPlugin from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

createApp(App).use(PrintTemplateStudioPlugin).mount('#app')
```

## 文档

- [5 分钟快速开始](https://squirtles331.github.io/vue3-plugin-print/guide/quick-start)
- [业务操作手册](https://squirtles331.github.io/vue3-plugin-print/manual/overview)
- [开发者组件指南](https://squirtles331.github.io/vue3-plugin-print/guide/usage)
- [10 种元素参考](https://squirtles331.github.io/vue3-plugin-print/elements/)
- [可运行场景示例](https://squirtles331.github.io/vue3-plugin-print/recipes/)
- [组件 API](https://squirtles331.github.io/vue3-plugin-print/api/component)
- [模板仓储](https://squirtles331.github.io/vue3-plugin-print/examples/repository)
- [常见问题](https://squirtles331.github.io/vue3-plugin-print/resources/faq)

## 能力边界

- 支持 Vue 3.5+ 与当前桌面版 Chrome、Edge 的浏览器原生打印。
- 预览和打印共用模板渲染、分页与预检结果。
- 每个设计页只允许一个自动分页表格；表头可逐页重复，表脚可逐页或仅末页显示。
- 不提供 React/原生 Web Component、通用 DOM 打印、PDF/图片导出、静默打印、云打印或 SSR。
- 仓储和命名空间在一次挂载期间固定；切换租户时通过 Vue `key` 重新挂载。

## 开发

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build:library
npm run docs:build
```

MIT License
