# 场景：货架标签

<div class="docs-meta"><span>适合：商品与货架</span><span>元素：多标签</span><span>数据：12 条</span></div>

## 目标

把商品数组按行填入标签网格，每格显示商品名称、编码和价格。

## 运行示例

<DocsDemo scenario="shelf-labels" title="货架标签页" description="使用 12 条虚构商品数据检查 4×3 网格、间距和字段路径。" image="/manual/runtime-preview.png" :height="780" />

## 组件代码

<<< ../../examples/docs/ShelfLabelsExample.vue

## 配置顺序

1. 量取实际标签纸的页面边距、单格宽高和横纵间距。
2. 多标签绑定 `products`。
3. 主字段设为 `title`，副字段设为 `code`，第三字段设为 `price`。
4. 选择按行或按列填充。
5. 用实际打印机输出一张校准页，再微调边距和间距。

当前多标签单元格是固定三字段结构，不支持在每个单元格内自由放置任意子元素。需要自由标签布局时，应按单张标签设计并由业务侧逐条打印。

多标签一次只渲染 `行数 × 列数` 条数据。数组超出容量时不会自动生成后续页，宿主应先拆分批次，或由操作员建立额外设计页。

相关参考：[多标签](/elements/multi-label)。
