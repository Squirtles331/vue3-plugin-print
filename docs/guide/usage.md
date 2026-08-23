# 组件使用

## 三种运行数据模式

### 单向业务数据（推荐）

```vue
<PrintTemplateStudio :runtime-data="orderData" />
```

宿主控制业务数据，设计器不会修改它。

### 本机测试数据草稿

```vue
<PrintTemplateStudio storage-namespace="invoice" />
```

不传运行数据时，设计器会按模板保存本机测试数据草稿。草稿不会写入模板仓储。

### 允许设计器修改宿主状态

```vue
<PrintTemplateStudio v-model:runtime-data="editableTestData" />
```

仅当业务确实允许设计器编辑宿主状态时使用双向绑定。

## 命名空间和租户切换

`storageNamespace` 默认是 `default`，共同划分内置模板库、元素预设和测试数据草稿。多个实例使用相同值会主动共享这些数据；需要隔离时使用不同值。

仓储和命名空间在本次挂载期间固定。切换租户时通过 Vue `key` 重新挂载：

```vue
<PrintTemplateStudio
  :key="tenantId"
  :repository="tenantRepository"
  :storage-namespace="tenantId"
/>
```

只更新 REST 令牌不需要重建仓储，使用动态 `getHeaders()` 即可。

## 实例控制

```ts
await studio.value?.whenReady()
await studio.value?.loadTemplate(document, { force: true })

const result = studio.value?.getTemplate()
if (result?.valid && result.document) {
  await saveElsewhere(result.document)
}

studio.value?.setRuntimeData(nextData)
await studio.value?.print()
await studio.value?.print(oneTimeData)
```

`loadTemplate()` 默认在存在未保存修改时请求确认，`force: true` 可跳过确认。`getTemplate()` 始终返回 `{ valid, document, issues }`。`print(data)` 不改变当前预览数据。

## 保存与导入

- 模板只在用户点击“保存”后写入仓储。
- “导入设计器模板文件”只接受本设计器导出的文件信封，不接受任意 JSON。
- 导入、组件传入、实例加载和仓储完整文档读写使用同一套校验。
- 不规范字段不会被自动改名、补写或转换。

## 错误事件

```vue
<PrintTemplateStudio @error="handleStudioError" />
```

```ts
function handleStudioError(payload: PrintTemplateStudioErrorPayload) {
  console.error(payload.code, payload.message, payload.issues)
}
```

错误事件覆盖模板、导入、仓储、运行数据、预检和打印资源失败。`issues` 保留详细字段路径，便于定位业务数据或模板问题。
