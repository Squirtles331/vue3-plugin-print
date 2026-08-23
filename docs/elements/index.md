# 元素总览

<div class="docs-meta"><span>适合：模板设计人员</span><span>10 种元素</span><span>属性来自当前实现</span></div>

从左侧插入面板拖放元素到画布，再在右侧设置位置、内容、绑定、样式和高级属性。

## 内容与数据

<div class="docs-link-grid">
  <a class="docs-card" href="./text"><strong>文本</strong><p>标题、字段值、说明文字和多行内容。</p></a>
  <a class="docs-card" href="./image"><strong>图片</strong><p>Logo、签章或由业务数据提供的图片地址。</p></a>
  <a class="docs-card" href="./table"><strong>表格</strong><p>数组明细、分页、表头表脚、汇总和格式化。</p></a>
  <a class="docs-card" href="./multi-label"><strong>多标签</strong><p>把数组按行列填充为货架或商品标签。</p></a>
</div>

## 机器码与页码

<div class="docs-link-grid">
  <a class="docs-card" href="./barcode"><strong>条码</strong><p>CODE128、EAN、UPC 等一维码。</p></a>
  <a class="docs-card" href="./qrcode"><strong>二维码</strong><p>链接、追踪编号或其他短文本。</p></a>
  <a class="docs-card" href="./page-number"><strong>页码</strong><p>在分页结果中显示当前页和总页数。</p></a>
</div>

## 装饰与分隔

<div class="docs-link-grid">
  <a class="docs-card" href="./line"><strong>线条</strong><p>分隔内容和签字区域。</p></a>
  <a class="docs-card" href="./rect"><strong>矩形</strong><p>边框、背景块和强调区域。</p></a>
  <a class="docs-card" href="./circle"><strong>圆形</strong><p>圆形标记和装饰轮廓。</p></a>
</div>

## 通用规则

- 所有位置和尺寸按毫米编辑；
- `visible` 控制设计和预览显示，`printable` 控制是否进入打印内容；
- `locked` 防止在画布中误移动，仍可在属性面板调整；
- `repeatPerPage` 让元素在自动分页产生的每一页重复；
- 绑定字段不存在、机器码为空或图片无法加载时，严格预检可能阻止打印。

布局操作见[元素与排版](/manual/elements-and-layout)，数据规则见[数据与绑定](/manual/data-binding)。
