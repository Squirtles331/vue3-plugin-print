# 受控模板

<div class="docs-meta"><span>适合：高级集成</span><span>阅读：8 分钟</span><span>前提：宿主持有模板状态</span></div>

受控模板模式让宿主应用成为模板状态的唯一真源。只有确实需要撤销集成、外部保存或跨组件同步时才使用；首次接入优先让设计器通过仓储管理模板。

## 双向绑定

```vue
<script setup lang="ts">
import type { TemplateDocument } from '@squirtles331/vue3-plugin-print'
import { ref } from 'vue'

const template = ref<TemplateDocument | null>(null)
</script>

<template>
  <PrintTemplateStudio v-model:template="template" />
</template>
```

设计器发生模板变化时会依次发送 `update:template` 和 `template-change`。`v-model:template` 使用前者更新宿主状态。

## 单向加载

```vue
<PrintTemplateStudio :template="document" />
```

宿主更新 `document` 时，组件尝试加载新模板。存在未保存修改时，使用实例方法可以显式控制是否强制覆盖：

```ts
await studio.value?.loadTemplate(nextDocument)
await studio.value?.loadTemplate(nextDocument, { force: true })
```

## 状态职责

- `template`：当前完整模板文档；
- `repository`：操作员在模板库中执行保存、打开和删除时使用；
- `runtimeData`：当前业务数据，不属于模板；
- 元素预设和测试数据草稿：由命名空间对应的内部本地仓储管理。

不要同时让外部 watcher 和仓储保存流程互相覆盖模板。若两者都需要，明确由宿主协调保存时机和冲突提示。

<DocsDemo
  scenario="controlled-template"
  title="受控模板"
  description="宿主通过 v-model:template 接收设计器产生的完整模板文档。"
  image="/manual/designer-overview.png"
/>

完整事件和失败行为见[组件 API](/api/component)。
