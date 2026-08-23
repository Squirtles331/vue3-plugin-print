# 线条

<div class="docs-meta"><span>类型：line</span><span>装饰元素</span><span>支持旋转</span></div>

## 适用场景

用于标题分隔、签字线、裁切提示或简单视觉分组。线条不绑定业务数据。

## 插入和设置

拖入线条后设置起点位置、宽度、线条粗细、颜色、样式、透明度和旋转角度。需要跟随自动分页重复时打开“每页重复”。

## 可运行示例

<DocsDemo scenario="order-template" title="订单分隔线" description="在订单模板中加入分隔线并检查纸面粗细。" image="/manual/designer-overview.png" />

## 属性表

<ElementProperties type="line" />

## 打印注意事项

- 小于打印机可表达范围的细线可能变淡或消失；
- 浏览器缩放会改变纸面线宽，校准时使用 100%；
- 旋转线条要确认边界仍在安全区内。

## 常见错误

- 纸面不显示：增加粗细和颜色对比；
- 位置偏移：检查旋转角度和浏览器缩放。
