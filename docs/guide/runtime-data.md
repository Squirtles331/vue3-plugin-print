# 运行数据

<div class="docs-meta"><span>适合：集成开发者</span><span>阅读：8 分钟</span><span>重点：单向数据优先</span></div>

运行数据是当前订单、出库单或商品列表的值。模板只保存字段路径，不保存生产业务数据。

## 三种数据模式

| 模式 | 写法 | 适用场景 | 数据所有者 |
| --- | --- | --- | --- |
| 单向业务数据 | `:runtime-data="data"` | 正式订单、出库单 | 宿主应用 |
| 本机测试草稿 | 不传 `runtimeData` | 操作员设计时试填 | 设计器本地草稿 |
| 双向编辑 | `v-model:runtime-data="data"` | 允许设计器编辑的测试数据 | 宿主与设计器同步 |

生产业务优先使用单向模式：

```vue
<PrintTemplateStudio :runtime-data="orderData" />
```

## 字段路径

嵌套字段使用点路径，数组交给表格或多标签元素：

```ts
const orderData = {
  order: {
    number: 'SO-2026-001',
    items: [
      { sku: 'SKU-1001', quantity: 4 },
    ],
  },
  customer: { name: '示例客户' },
}
```

| 元素 | 绑定路径 | 结果 |
| --- | --- | --- |
| 文本 | `order.number` | `SO-2026-001` |
| 文本 | `customer.name` | `示例客户` |
| 表格 | `order.items` | 明细数组 |

路径区分大小写。缺失路径与存在但为空字符串是不同状态，预检会给出不同问题。

## 持续更新

更新响应式对象或调用实例方法：

```ts
studio.value?.setRuntimeData(nextOrderData)
```

组件会把新的数据用于设计器预览和后续打印。

## 一次性打印数据

```ts
await studio.value?.print(latestOrderData)
```

参数只用于这一次预检和打印，不改变当前设计器里的预览数据。适合打印按钮点击时才从接口获取最新单据的场景。

## 不要传入什么

- Vue 组件实例、DOM 节点、函数或循环引用；
- 需要在模板中执行的 JavaScript 表达式；
- 含有令牌、密码等与打印无关的敏感字段；
- 超出当前单据需要的大型全局状态树。

需要了解操作员如何绑定字段，阅读[数据与绑定](/manual/data-binding)。
