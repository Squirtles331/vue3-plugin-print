<script setup lang="ts">
import { withBase } from 'vitepress'
import OrderPreview from './OrderPreview.vue'

const demoUrl = import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/')
const salesUrl = `${demoUrl}?scenario=ERP_SALES_ORDER`
const guides = [
  {
    title: '给单据加打印按钮',
    description: '已有模板和订单数据？在列表页直接调用打印函数，无需挂载编辑组件。',
    href: '/hiprint/print',
    icon: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M16 11.5h1',
    api: 'printTemplate()',
  },
  {
    title: '嵌入模板编辑组件',
    description: '在 Vue 页面中打开 hiprint 画布，绑定单号和商品明细，预览后导出模板。',
    href: '/hiprint/quick-start',
    icon: 'M4 4h10 M4 4v16h16v-9 M9 15l.8-3.8 8.6-8.6 3 3-8.6 8.6z M16 5l3 3',
    api: 'PrintTemplateStudio',
  },
  {
    title: '接入业务后端',
    description: '通过五个接口加载单据、保存草稿和发布模板。正式打印始终使用已发布的版本。',
    href: '/hiprint/backend',
    icon: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0 M4 6v12a8 3 0 0 0 16 0V6 M4 12a8 3 0 0 0 16 0',
    api: 'PrintBusinessStudio',
  },
]
</script>

<template>
  <main class="home">
    <div class="hero">
      <div class="shell intro">
        <div class="lead">
          <a class="upstream" href="https://github.com/CcSimple/vue-plugin-hiprint" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5" /></svg>
            基于 vue-plugin-hiprint
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11" /></svg>
          </a>
          <h1>在 Vue 3 中<span>打印业务单据</span></h1>
          <p>
            <strong>vue-plugin-hiprint</strong> 提供模板设计、排版和打印。本项目封装 Vue 组件，用于绑定业务字段、管理模板版本和对接后端接口。
          </p>
          <div class="actions">
            <a class="primary" :href="withBase('/hiprint/quick-start')">
              快速开始 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
            </a>
            <a :href="salesUrl" target="_blank" rel="noopener noreferrer">
              体验销售订单 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11" /></svg>
            </a>
          </div>
        </div>
        <OrderPreview />
      </div>
    </div>
    <section class="shell paths">
      <div class="section-title">
        <h2>选择接入方式</h2>
        <a :href="withBase('/hiprint/overview')">项目介绍 <span aria-hidden="true">→</span></a>
      </div>
      <div class="routes">
        <a v-for="guide in guides" :key="guide.href" :href="withBase(guide.href)">
          <div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="guide.icon" /></svg></div>
          <h3>{{ guide.title }}</h3>
          <p>{{ guide.description }}</p>
          <div class="route-link"><code>{{ guide.api }}</code><span aria-hidden="true">→</span></div>
        </a>
      </div>
    </section>
    <div class="shell resources">
      <a :href="withBase('/playground')">
        <strong>10 种业务单据 <span aria-hidden="true">→</span></strong>
        <span>采购、销售、OA、仓库和生产，均含 Mock 数据。</span>
      </a>
      <a :href="withBase('/hiprint/api')">
        <strong>组件与函数 API <span aria-hidden="true">→</span></strong>
        <span>查阅属性、事件、实例方法和 TypeScript 类型。</span>
      </a>
    </div>
  </main>
</template>

<style scoped>
.home { color: var(--docs-ink); }
.shell { width: min(1216px, 89%); margin: 0 auto; }
.hero {
  position: relative;
  isolation: isolate;
  background: radial-gradient(ellipse at 82% 60%, var(--home-glow), transparent 62%);
  border-bottom: 1px solid var(--docs-line);
}
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: radial-gradient(circle, var(--home-dot) .9px, transparent 1px);
  background-size: 18px 18px;
  mask-image: linear-gradient(90deg, transparent 20%, #000 78%);
}
.intro {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 6fr);
  align-items: center;
  gap: clamp(32px, 4vw, 72px);
  padding-block: clamp(56px, 6.1vw, 90px);
}
a { color: inherit; text-decoration: none; }
svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.upstream { display: inline-flex; align-items: center; gap: 7px; font-weight: 600; font-size: 15px; color: var(--vp-c-brand-1); }
.upstream svg:last-child { width: 15px; }
.upstream:hover, .section-title a:hover { text-decoration: underline; text-underline-offset: 4px; }
h1 {
  font-size: clamp(46px, 4.7vw, 68px);
  line-height: 1.15;
  margin-block: 19px 22px;
  letter-spacing: -.032em;
  font-weight: 800;
}
h1 span { display: block; color: var(--vp-c-brand-1); margin-top: 6px; }
.lead p { max-width: 28em; font-size: 16px; line-height: 1.9; color: var(--docs-muted); }
.lead strong { font-weight: 600; color: var(--docs-ink); }
.actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 32px; }
.actions a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 21px;
  height: 46px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  font-size: 15px;
  font-weight: 600;
}
.actions a:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.actions .primary { background: var(--vp-c-brand-3); color: white; border-color: transparent; }
.actions .primary:hover { background: #006154; color: white; }
.paths { padding: 56px 0 40px; }
.section-title, .route-link { display: flex; align-items: center; justify-content: space-between; }
.section-title { margin-bottom: 26px; }
h2 { font-size: 26px; font-weight: 700; line-height: 1.35; letter-spacing: -.025em; }
.section-title a { font-size: 14px; color: var(--vp-c-brand-1); font-weight: 550; }
.section-title span, .resources strong span { margin-left: 4px; }
.routes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
.routes a {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 26px;
  border-radius: 14px;
  border: 1px solid var(--docs-line);
  transition: border-color .18s, box-shadow .18s;
}
.routes a:hover { border-color: var(--vp-c-brand-1); box-shadow: 0 6px 20px rgb(8 110 99 / 8%); }
.icon { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 11px; background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.icon svg { width: 23px; height: 23px; stroke-width: 1.65; }
h3 { font-size: 19px; font-weight: 650; margin: 19px 0 10px; }
.routes p, .resources a > span { font-size: 14px; line-height: 1.85; color: var(--docs-muted); }
.route-link { margin-top: auto; width: 100%; padding-top: 18px; font-size: 14px; color: var(--vp-c-brand-1); }
.route-link span { font-size: 22px; }
.resources { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; padding-block: 30px 56px; border-top: 1px solid var(--docs-line); }
.resources strong { display: block; font-weight: 650; margin-bottom: 6px; }
.resources a:hover strong { color: var(--vp-c-brand-1); }
@media (max-width: 960px) {
  .intro { grid-template-columns: 1fr; width: min(640px, 89%); }
  .lead p { max-width: none; }
  .hero::before { mask-image: linear-gradient(transparent 36%, #000 82%); }
  .routes { gap: 12px; }
  .routes a { padding: 16px; }
  .route-link { font-size: 12px; }
}
@media (max-width: 760px) {
  .intro { padding-block: 40px; }
  h1 { font-size: clamp(40px, 11vw, 54px); }
  .lead p { font-size: 15px; }
  .actions { gap: 10px; margin-top: 24px; }
  .actions a { padding: 0 14px; gap: 6px; font-size: 14px; }
  .paths { padding-block: 36px 24px; }
  .section-title { margin-bottom: 18px; }
  h2 { font-size: 22px; }
  .routes, .resources { grid-template-columns: 1fr; }
  .routes a { padding: 21px; }
  .route-link { font-size: 14px; }
  .resources { gap: 22px; }
}
</style>
