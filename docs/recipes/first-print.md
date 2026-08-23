# 场景：首次打印

<div class="docs-meta"><span>适合：第一次接入</span><span>完成：5 分钟</span><span>输出：浏览器打印</span></div>

## 目标

把一条订单数据传给组件，由操作员预览并唤起浏览器打印。首次路径使用内置本地仓储，不需要后端接口。

## 运行示例

<DocsDemo scenario="first-print" title="首次打印" description="真实运行订单模板、数据绑定、预览和浏览器打印。" image="/manual/runtime-preview.png" :height="760" />

## 完整示例

<<< ../../examples/docs/FirstPrintExample.vue

示例为了打开即有结果，预载了订单模板。实际首次接入可以不传模板，让操作员从设计器顶部“新建”选择起始模板并点击“保存”。

## 验收步骤

1. 页面正常显示完整设计器且样式未丢失。
2. 点击“预览”，订单编号、客户、明细和总计都有值。
3. 问题列表没有阻断项。
4. 点击“打印”后出现浏览器原生打印对话框。
5. 纸张选择 A4、缩放 100%、关闭浏览器页眉页脚。

## 如果没有成功

- 组件空白：检查 CSS 引入和容器高度；
- 字段空白：检查 `runtimeData` 形状和模板绑定路径；
- 打印按钮无结果：监听 `error`，检查预检问题；
- 纸面偏移：按[预览与打印](/manual/preview-and-print)执行校准。
