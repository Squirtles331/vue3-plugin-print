---
description: 从源码打包 Vue3 Plugin Print，用 PrintTemplateStudio 在 Vue 3 页面中编辑、预览和试印销售订单。
---

<script setup>
import SalesOrderFiles from '../.vitepress/theme/components/SalesOrderFiles.vue'
</script>

# 快速开始

把一张 A4 销售订单嵌入 Vue 3 页面，预览单号 `SO20261214001`，再试印一份 PDF。想先看效果，可以直接打开[业务示例](/playground)中的本地设计器。

Vue3 Plugin Print 基于 [vue-plugin-hiprint](https://github.com/CcSimple/vue-plugin-hiprint) `0.0.62`。上游提供模板设计、渲染和打印能力，本项目提供 Vue 3 组件、字段绑定界面和业务流程。参见[项目介绍](/hiprint/overview)。

## 安装

准备 Node.js 20 及以上版本和一个使用 Vue `^3.5.13` 的项目。这里使用 v2，已有 v1 模板请先阅读[旧版迁移](/hiprint/migration)。

从 [GitHub](https://github.com/Squirtles331/vue3-plugin-print) 或 [Gitee](https://gitee.com/songtonngxue/vue3-plugin-print) 获取源码。在仓库根目录启动演示，打开终端给出的地址即可看到销售订单。

```bash
git clone https://github.com/Squirtles331/vue3-plugin-print.git
cd vue3-plugin-print
npm ci
npm run dev
```

要在自己的 Vue 项目中使用，另开终端，在仓库根目录构建并打包。

```bash
npm run build
npm pack
```

将生成的 `.tgz` 文件复制到 **Vue 项目根目录**，在该目录安装。文件名以 `npm pack` 的输出为准。

```bash
npm install ./squirtles331-vue3-plugin-print-2.0.0.tgz
```

::: details npm 源提供 v2 后，可直接安装
```bash
npm install @squirtles331/vue3-plugin-print@2
```
:::

## 在页面中使用

在 Vite 项目中新建 `SalesOrder.vue`，下载下面两个文件并放在组件所在目录。它们来自[销售订单示例](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/ERP_SALES_ORDER)，分别保存 hiprint 模板和这张订单的数据。

<SalesOrderFiles />

```vue
<script setup lang="ts">
import type { HiprintTemplate, PrintData } from '@squirtles331/vue3-plugin-print'
import { shallowRef } from 'vue'
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
import salesOrder from './template.json'
import sample from './sample.json'

const template = shallowRef<HiprintTemplate>(salesOrder)
const order = shallowRef<PrintData>(sample)
</script>

<template>
  <PrintTemplateStudio
    v-model:template="template"
    v-model:runtime-data="order"
    storage-key="sales-order.v2"
    :height="760"
  />
</template>
```

在订单页面引入并挂载 `<SalesOrder />`，点击 **预览**。订单上应有单号 `SO20261214001`、两行商品和价税合计 `1130.00` 元。点击 **打印**，在浏览器中选择 A4 并另存为 PDF。下一步可[修改客户名称、核对明细并保存模板](/hiprint/design)。

- 样式只需引入一次，已包含 Element Plus 样式。组件自动处理 `print-lock.css`，无需手动加载 jQuery。
- 设计器依赖浏览器环境。使用 SSR 时，请在客户端加载并挂载组件。
- 只加载可信模板和数据。模板可能包含 HTML 或格式化函数，解析 JSON 无法阻止其中的代码执行。

## 全局注册

多个页面共用组件时，可以在 `main.ts` 注册插件并统一引入样式。此时页面可省去组件和样式的局部导入。

```ts
import { createApp } from 'vue'
import Vue3PluginPrint from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
import App from './App.vue'

createApp(App).use(Vue3PluginPrint).mount('#app')
```

插件会注册 `PrintTemplateStudio` 和 `PrintBusinessStudio`。前者用于编辑模板，后者可[对接业务接口、保存草稿和发布](/hiprint/backend)。订单详情页只需[接入打印按钮](/hiprint/print)时，可直接调用 `printTemplate`。完整参数见 [API](/hiprint/api)。
