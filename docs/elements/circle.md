# 圆形

<div class="docs-meta"><span>类型：circle</span><span>装饰元素</span><span>保持正方形尺寸</span></div>

## 适用场景

用于状态标记、圆形边框或简单装饰。圆形不绑定数据，也不包含文字。

## 插入和设置

拖入圆形后设置直径、位置、背景、边框和透明度。需要圆内文字时，叠放一个居中的文本元素并把圆形置于底层。

## 可运行示例

<DocsDemo scenario="order-template" title="圆形状态标记" description="在订单模板中叠放圆形与文本，并检查图层顺序。" image="/manual/designer-overview.png" />

## 属性表

<ElementProperties type="circle" />

## 打印注意事项

- 宽高应保持一致，否则运行时仍按椭圆外观显示；
- 细边框和浅色填充需要在目标打印机验证；
- 打印背景色需要启用浏览器背景图形。

## 常见错误

- 变成椭圆：把宽度和高度设为相同值；
- 遮住圆内文字：将圆形置于底层；
- 填充未打印：检查背景图形设置。
