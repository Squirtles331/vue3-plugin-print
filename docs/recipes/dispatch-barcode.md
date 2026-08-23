# 场景：出库单与条码

<div class="docs-meta"><span>适合：WMS 出库</span><span>元素：表格、条码</span><span>纸张：A5</span></div>

## 目标

打印接收人、出库明细和追踪条码。条码内容来自 `dispatch.trackingNumber`，使用 CODE128 兼容字母和数字组合。

## 运行示例

<DocsDemo scenario="dispatch-barcode" title="出库交接单" description="A5 出库明细与追踪条码的完整模板。" image="/manual/runtime-preview.png" :height="760" />

## 组件代码

<<< ../../examples/docs/DispatchBarcodeExample.vue

## 验收重点

1. 接收人和明细数组均能解析。
2. 条码下方显示完整追踪编号。
3. 条码与相邻元素保持留白，不触碰纸张安全区。
4. 用实际扫描枪扫描纸面结果，而不只扫描屏幕预览。

## 故障定位

- 条码无法生成：内容不符合编码格式；
- 屏幕可扫、纸面不可扫：增加宽度、留白和打印质量，确认缩放 100%；
- A5 内容偏移：核对浏览器纸张、方向和驱动自定义缩放。

相关参考：[条码](/elements/barcode)、[表格](/elements/table)。
