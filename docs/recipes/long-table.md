# 场景：长表格分页和汇总

<div class="docs-meta"><span>适合：明细报表</span><span>数据：48 行</span><span>表脚：仅末页</span></div>

## 目标

把超出单页的明细自动拆成运行页，每页重复标题和表头，末页显示汇总表脚。

## 运行示例

<DocsDemo scenario="long-table" title="长表格分页" description="使用 48 行虚构物料验证分页、表头、表脚和页码。" image="/manual/table-pagination.png" :height="780" />

## 组件代码

<<< ../../examples/docs/LongTableExample.vue

## 配置顺序

1. 表格绑定 `report.items`，确认它是数组。
2. 打开自动分页和显示表头。
3. 表脚绑定 `report.footer`，打开显示表脚并关闭逐页重复。
4. 把报表标题设为每页重复。
5. 使用接近生产上限的行数预览。

## 高度计算检查

- 纸张上边距 + 标题高度 + 表格起始位置不能挤占主体区域；
- 表格底部必须在安全区内；
- 表头、表脚、默认行高和自定义行高都会影响每页行数；
- 同一设计页不要放第二个自动分页表格。

相关参考：[表格](/elements/table)和[表格与多标签](/manual/tables-and-labels)。
