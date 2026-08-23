# 二维码

<div class="docs-meta"><span>类型：qrcode</span><span>支持标量绑定</span><span>纠错等级 L/M/Q/H</span></div>

## 适用场景

用于链接、追踪编号、设备编号或其他短文本。内容越长，二维码模块越密集，需要更大的纸面尺寸。

## 插入和绑定

1. 插入二维码元素。
2. 设置固定内容或绑定 `order.verifyUrl`。
3. 根据污损风险选择纠错等级；默认使用 `M`。
4. 保持元素为正方形，并为四周保留安静区。

## 可运行示例

<DocsDemo scenario="order-template" title="订单二维码扩展" description="在订单场景中插入二维码，并用业务字段验证生成和预检。" image="/manual/designer-overview.png" />

## 属性表

<ElementProperties type="qrcode" />

## 打印注意事项

- 不要用非等比缩放把二维码拉成长方形；
- 内容很长时增加元素尺寸，不要只提高纠错等级；
- 前景和背景需要足够对比，避免透明背景叠在复杂图案上；
- 用实际扫码设备验证纸面结果。

## 常见错误

- 空白或打印被阻止：绑定值为空；
- 纸面难扫：尺寸过小、对比不足、内容过长或留白不足；
- 形状变形：保持宽高一致。
