# @squirtles331/vue3-plugin-print

面向 Vue 3 的可视化打印模板设计器。业务应用传入运行数据，用户在模板库中选择或设计模板，预览确认后使用浏览器原生打印。

## 安装

```bash
npm install @squirtles331/vue3-plugin-print
```

## 快速开始

推荐局部引入主组件。首次接入不需要创建或同步模板对象。

```vue
<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const orderData = {
  orderNo: 'SO-2026-001',
  customer: { name: '示例客户' },
  items: [{ name: '商品 A', qty: 2, price: 19.9, total: 39.8 }],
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

默认插件安装方式也可使用，但只会全局注册 `PrintTemplateStudio`，不会向宿主应用注册设计器内部组件：

```ts
import { createApp } from 'vue'
import PrintTemplateStudioPlugin from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

createApp(App).use(PrintTemplateStudioPlugin).mount('#app')
```

## 推荐工作流

1. 局部引入 `PrintTemplateStudio`。
2. 使用 `:runtime-data` 单向传入业务数据。
3. 使用内置模板库，或传入业务自己的 `repository`。
4. 在设计器中点击“保存”，模板才会写入仓储。
5. 预览通过后打印，并在浏览器打印对话框选择“实际大小”、关闭页眉页脚；模板包含背景色时启用“背景图形”。

未传 `runtime-data` 时，设计器会按模板自动保存本机测试数据草稿。测试数据草稿不会写入模板。只有业务明确允许设计器修改宿主状态时，才使用 `v-model:runtime-data`。

`storageNamespace` 默认是 `default`，它同时划分内置模板库、元素预设和测试数据草稿。相同命名空间表示主动共享这些本机数据，不是模板 ID，也不会开启模板自动保存。

`repository` 和 `storageNamespace` 在本次组件挂载期间固定。切换租户或工作区时，请更改 Vue `key` 重新挂载组件。REST 鉴权令牌可通过每次请求都会调用的 `getHeaders()` 动态更新。

## 实例方法

```ts
import type { PrintTemplateStudioInstance } from '@squirtles331/vue3-plugin-print'

const studio = ref<PrintTemplateStudioInstance>()

await studio.value?.whenReady()
studio.value?.setRuntimeData(nextData)
await studio.value?.print()
await studio.value?.print(oneTimeData)
```

`print(oneTimeData)` 只在本次预检和打印中使用参数，不改变当前预览数据。持续更新预览请调用 `setRuntimeData()`。

完整实例 API、受控模板同步和模板 JSON 结构属于高级集成能力，见[组件 API](https://squirtles331.github.io/vue3-plugin-print/api/component)与[模板格式](https://squirtles331.github.io/vue3-plugin-print/api/template-format)。

## 模板仓储

```ts
import { createRestTemplateRepository } from '@squirtles331/vue3-plugin-print'

const repository = createRestTemplateRepository({
  baseUrl: '/api/print',
  getHeaders: () => ({ Authorization: `Bearer ${authStore.token}` }),
})
```

仓储列表返回 `{ id, name, updatedAt }[]`，读取和保存使用完整模板；删除能力为必需项。REST 四个端点及响应结构见[仓储示例](https://squirtles331.github.io/vue3-plugin-print/examples/repository)。

## 错误处理

组件的 `error` 事件提供稳定的 `code`、`scope`、中文 `message`，并在适用时包含 `issues` 和 `cause`。错误码包括：

- `TEMPLATE_INVALID`
- `IMPORT_INVALID`
- `REPOSITORY_FAILED`
- `RUNTIME_DATA_INVALID`
- `PRINT_PREFLIGHT_FAILED`
- `PRINT_RESOURCE_FAILED`

`allowIncomplete` 只放宽缺少运行数据、空值和安全区问题，不能绕过模板校验、无效属性或资源加载失败。

## 能力边界

- 支持当前桌面版 Chrome 与 Edge 的浏览器原生打印。
- 每个设计页只允许一个自动分页表格；表头逐页重复，表脚可逐页重复或仅在最后一页显示。
- 不提供通用 DOM 打印、PDF/图片导出、静默打印、云打印、SSR 或运行时仓储热切换。
- 源码、测试、构建脚本和 VitePress 配置使用严格 TypeScript。
- Vite 开发、Demo 和库构建会生成 `auto-imports.d.ts`。自动导入只服务本仓库源码，不改变 npm 包公开导出，也不会向宿主应用注入全局变量。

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
