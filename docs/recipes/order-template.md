# 场景：订单模板

<div class="docs-meta"><span>适合：销售单据</span><span>元素：文本、表格、页码</span><span>纸张：A4</span></div>

## 数据结构

订单场景把固定标题、嵌套标量和明细数组组合在同一模板中：

```ts
{
  order: {
    number: 'SO-2026-001',
    total: '¥ 1,268.00',
    items: [{ sku: 'SKU-1001', name: '工业标签纸 A', quantity: 4, amount: 320 }]
  },
  customer: { name: '华东示例商贸有限公司' }
}
```

## 运行示例

<DocsDemo scenario="order-template" title="订单模板" description="标量字段、订单明细、总计和页码组成的 A4 单据。" image="/manual/data-binding.png" :height="760" />

## 组件代码

<<< ../../examples/docs/OrderTemplateExample.vue

模板和虚构数据定义见仓库中的 `examples/docs/scenarioData.ts`，它与演示共用并参与类型检查。

## 设计要点

- 固定标题使用 `content`，订单号、客户和总计使用字段绑定；
- 表格绑定 `order.items`，每列再绑定数组项字段；
- 总计放在表格下方时，要为最大行数和分页预留位置；
- 页码放在底部安全区并设置每页重复。

相关参考：[文本](/elements/text)、[表格](/elements/table)、[页码](/elements/page-number)。
