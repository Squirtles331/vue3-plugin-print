# 安装

<div class="docs-meta"><span>适合：集成开发者</span><span>阅读：3 分钟</span><span>前提：Vue 3.5+</span></div>

## 环境要求

| 项目 | 要求 |
| --- | --- |
| Vue | `^3.5.13` |
| Node.js | 20 或更高版本 |
| 浏览器 | 当前桌面版 Chrome 或 Edge |
| 渲染方式 | 客户端挂载，不支持 SSR |

## 安装依赖

::: code-group

```bash [npm]
npm install @squirtles331/vue3-plugin-print
```

```bash [pnpm]
pnpm add @squirtles331/vue3-plugin-print
```

```bash [yarn]
yarn add @squirtles331/vue3-plugin-print
```

:::

## 局部引入（推荐）

只在需要设计器的页面加载组件和样式：

```vue
<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintTemplateStudio />
</template>
```

## 全局安装

```ts
import { createApp } from 'vue'
import PrintTemplateStudioPlugin from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'
import App from './App.vue'

createApp(App)
  .use(PrintTemplateStudioPlugin)
  .mount('#app')
```

插件只注册公开组件 `PrintTemplateStudio`，不会把内部按钮、对话框或输入组件注册到宿主应用。

## 常见安装问题

### 页面没有样式

确认入口或使用组件的页面引入了：

```ts
import '@squirtles331/vue3-plugin-print/style.css'
```

### 页面高度为零或太小

设置明确高度：

```vue
<PrintTemplateStudio :height="720" />
```

数字按像素处理，也可以传入 `"calc(100vh - 64px)"` 等 CSS 长度。

### 在 Nuxt 或 SSR 构建中报错

设计器依赖浏览器 DOM、存储和打印能力，只能在客户端挂载。当前版本不提供 SSR 入口。

安装完成后，继续阅读[5 分钟快速开始](/guide/quick-start)。
