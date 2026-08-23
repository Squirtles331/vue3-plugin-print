# 条码

<div class="docs-meta"><span>类型：barcode</span><span>支持标量绑定</span><span>7 种编码格式</span></div>

## 适用场景

用于订单号、物流追踪号、SKU 或批次号的一维码。支持 `CODE128`、`CODE39`、`EAN13`、`EAN8`、`UPC`、`ITF14` 和 `MSI`。

## 插入和绑定

1. 插入条码元素。
2. 选择符合业务编号规则的格式。
3. 设置固定内容或绑定 `dispatch.trackingNumber`。
4. 决定是否显示人类可读文字，并设置留白、文字间距和字号。

## 可运行示例

<DocsDemo scenario="dispatch-barcode" title="出库追踪条码" description="把追踪编号绑定到 CODE128 条码，并与出库明细一起预览。" image="/manual/runtime-preview.png" />

## 属性表

<ElementProperties type="barcode" />

## 打印注意事项

- 编码格式对长度和字符集有自己的要求，不能只凭视觉判断；
- 条码太窄、缩放不是 100% 或打印机分辨率过低都会降低扫描率；
- 保留左右留白，不要让边框或相邻文字贴近条纹；
- 上线前使用实际扫描设备和目标打印机验证。

## 常见错误

- 预检提示为空：绑定字段不存在或值为空；
- 无法生成：内容不符合所选编码格式；
- 扫描失败：增加宽度、留白和打印质量，避免浏览器缩放。
