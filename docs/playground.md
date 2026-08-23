# 在线演练场

<script setup>
import { withBase } from "vitepress";

const demoUrl = import.meta.env.DEV ? "http://localhost:5174/" : withBase("/demo/");
const scenarios = [
  ["first-print", "首次打印"],
  ["order-template", "订单模板"],
  ["dispatch-barcode", "出库单与条码"],
  ["long-table", "长表格分页"],
  ["shelf-labels", "货架标签"],
  ["controlled-template", "受控模板"],
  ["repository", "仓储与多租户"],
  ["error-handling", "预检错误处理"],
];
</script>

演练场运行当前仓库的真实组件、模板和虚构业务数据。完整设计器空间较大，建议在新标签页打开。

<p>
  <a :href="demoUrl" target="_blank" rel="noreferrer">打开场景总览</a>
</p>

<div class="docs-link-grid">
  <a v-for="([id, title]) in scenarios" :key="id" class="docs-card" :href="`${demoUrl}?scenario=${id}`" target="_blank" rel="noreferrer">
    <strong>{{ title }}</strong>
    <p>在新标签页运行此场景。</p>
  </a>
</div>

演示中的“打印”会调用浏览器原生打印对话框。浏览器和打印机设置因平台而异，操作前请阅读[预览与打印](/manual/preview-and-print)。
