# 实例控制

<div class="docs-meta"><span>适合：集成开发者</span><span>阅读：6 分钟</span><span>接口：5 个实例方法</span></div>

模板加载、读取、运行数据更新和打印可以通过组件实例控制。

## 获取实例

```vue
<script setup lang="ts">
import type { PrintTemplateStudioInstance } from '@squirtles331/vue3-plugin-print'
import { ref } from 'vue'

const studio = ref<PrintTemplateStudioInstance>()
</script>

<template>
  <PrintTemplateStudio ref="studio" />
</template>
```

## 等待就绪

```ts
const editor = await studio.value?.whenReady()
```

组件挂载后立即调用其他异步方法也是安全的，它们会等待内部编辑器就绪。需要连续执行多步操作时，先调用 `whenReady()` 更清晰。

## 加载和读取模板

```ts
const loadResult = await studio.value?.loadTemplate(document)
if (loadResult?.document)
  console.log('模板已加载')

const current = studio.value?.getTemplate()
if (current?.valid && current.document)
  await saveElsewhere(current.document)
```

`getTemplate()` 不会抛出模板校验问题，而是返回 `{ valid, document, issues }`。调用方必须检查 `valid`。

## 更新数据和打印

```ts
studio.value?.setRuntimeData(nextData)
await studio.value?.print()
await studio.value?.print(oneTimeData)
```

`print(oneTimeData)` 不修改当前预览数据。打印被预检阻止或资源加载失败时，组件通过 `error` 事件报告错误，Promise 也可能拒绝。

## 方法索引

| 方法 | 主要用途 | 同步状态 |
| --- | --- | --- |
| `whenReady()` | 等待内部编辑器挂载 | 无 |
| `loadTemplate()` | 加载完整模板 | 更新当前模板 |
| `getTemplate()` | 校验并读取模板 | 无 |
| `setRuntimeData()` | 持续更新运行数据 | 更新当前预览 |
| `print()` | 预检并唤起打印 | 可使用一次性数据 |

签名、参数和错误见[组件 API：实例方法](/api/component#实例方法说明)。
