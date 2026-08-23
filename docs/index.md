---
layout: home

title: Vue3 打印模板设计器
titleTemplate: 可视化模板设计与浏览器打印

hero:
  name: "Vue3 打印模板设计器"
  text: "@squirtles331/vue3-plugin-print"
  tagline: 让开发者快速接入，让业务人员自己维护订单、出库单、标签和长表格打印模板。
  image:
    src: /home-hero.svg
    alt: Vue3 打印模板设计器
  actions:
    - theme: brand
      text: 5 分钟完成首次打印
      link: /guide/quick-start
    - theme: alt
      text: 打开在线演示
      link: /playground
    - theme: alt
      text: GitHub
      link: https://github.com/Squirtles331/vue3-plugin-print

features:
  - title: 一个 Vue 组件完成接入
    details: 引入 PrintTemplateStudio、传入业务数据，即可创建模板、预览并调用浏览器打印。
  - title: 模板交给业务人员维护
    details: 页面、元素、数据绑定、长表格分页、标签和打印校准都有按任务编写的操作手册。
  - title: API 与故障都可查
    details: Props、Events、实例方法、仓储契约、错误码和能力边界均与当前 v1 实现保持一致。
---

## 选择你的使用路径

<div class="docs-role-grid">
  <a class="docs-card" href="./guide/quick-start">
    <strong>我是集成开发者</strong>
    <p>从安装、传入运行数据和首次打印开始，再按需要接入模板仓储、受控模板与错误监控。</p>
  </a>
  <a class="docs-card" href="./manual/overview">
    <strong>我是业务操作员</strong>
    <p>从认识设计器开始，学习创建模板、绑定字段、配置表格或标签，并完成预览和打印校准。</p>
  </a>
</div>

## 推荐学习顺序

1. 用[快速开始](/guide/quick-start)跑通安装、设计、预览和首次打印。
2. 操作员继续阅读[操作手册](/manual/overview)，开发者继续阅读[集成方式](/guide/usage)。
3. 遇到具体元素时查[元素参考](/elements/)，需要完整业务案例时查[场景示例](/recipes/)。
4. 生产接入前核对[能力与边界](/guide/capabilities)和[错误码](/api/errors)。

## 常见打印场景

<div class="docs-scenario-grid">
  <a class="docs-card" href="./recipes/order-template"><strong>订单与销售单据</strong><p>标量字段、明细数组、总计和单页模板。</p></a>
  <a class="docs-card" href="./recipes/dispatch-barcode"><strong>出库单与追踪条码</strong><p>仓储明细、追踪编号和 CODE128 条码。</p></a>
  <a class="docs-card" href="./recipes/long-table"><strong>长表格和分页</strong><p>重复表头、表脚、汇总和跨页检查。</p></a>
  <a class="docs-card" href="./recipes/shelf-labels"><strong>货架与商品标签</strong><p>数组驱动的多行多列标签页。</p></a>
  <a class="docs-card" href="./recipes/repository"><strong>多租户模板库</strong><p>本地仓储、REST 仓储、命名空间和租户重挂载。</p></a>
  <a class="docs-card" href="./recipes/error-handling"><strong>预检和错误处理</strong><p>把错误提示给操作员，并保留可定位的业务日志。</p></a>
</div>

## 使用前先确认

- 支持 Vue 3.5+、Node.js 20+，以及当前桌面版 Chrome、Edge。
- 输出方式是浏览器原生打印，纸张、缩放、页眉页脚仍由浏览器和打印机驱动控制。
- 不提供 React、原生 Web Component、通用 DOM 打印、PDF/图片导出、静默打印、云打印或 SSR。
- 仓储和命名空间在一次挂载期间固定；切换租户时需要通过 Vue `key` 重新挂载。

[查看完整能力边界 →](/guide/capabilities)
