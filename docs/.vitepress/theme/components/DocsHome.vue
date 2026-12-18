<script setup lang="ts">
import { withBase } from 'vitepress'
import order from '../../../../src/printTemplate/contract/ERP_SALES_ORDER/sample.json'

const demoUrl = import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/')
const salesUrl = `${demoUrl}?scenario=ERP_SALES_ORDER`
const guides = [
  { title: '设计与打印', description: '编辑纸张与元素，绑定订单字段、商品明细和条码，校准打印尺寸。', href: '/hiprint/design' },
  { title: '10 个业务场景', description: '从采购、销售、OA、仓库和生产单据中选择一个，试用保存、发布与正式单据预览。', href: '/playground' },
  { title: '对接后端', description: '用 PrintBusinessStudio 接入五个接口，下载 OpenAPI 文件并切换到自己的业务服务。', href: '/hiprint/backend' },
  { title: '保存与加载', description: '导出原生 hiprint 模板，用字段字典和保存事件接入业务系统。', href: '/hiprint/storage' },
  { title: '组件与函数 API', description: '通过组件控制设计器，或在单据页面直接生成预览和请求打印。', href: '/hiprint/api' },
  { title: '从 v1 升级', description: '检查旧项目的版本与模板格式，备份历史数据并重建需要的模板。', href: '/hiprint/migration' },
]
</script>

<template>
  <div class="docs-home">
    <section class="docs-home-hero">
      <div class="docs-home-hero__glow docs-home-hero__glow--blue" />
      <div class="docs-home-hero__glow docs-home-hero__glow--green" />
      <div class="docs-home-shell docs-home-hero__grid">
        <div>
          <div class="docs-home-badges">
            <span>Vue 3.5+</span>
            <span>TypeScript</span>
            <span>vue-plugin-hiprint 0.0.62</span>
          </div>
          <h1><span>在 Vue 3 中设计</span><em>hiprint 打印模板</em></h1>
          <p class="docs-home-hero__lead">
            拖放文本、表格和条码，绑定订单或工单数据。从 10 个业务场景开始，保存模板草稿，发布后在业务页面里预览和打印。
          </p>
          <div class="docs-home-actions">
            <a class="docs-button docs-button--primary" :href="demoUrl" target="_blank" rel="noopener noreferrer">本地设计 ↗</a>
            <a class="docs-button docs-button--secondary" :href="withBase('/playground')">业务场景 →</a>
            <a class="docs-button docs-button--secondary" :href="withBase('/hiprint/quick-start')">快速开始 →</a>
          </div>
          <div class="docs-install-command">
            <span aria-hidden="true">$</span>
            <code>npm install @squirtles331/vue3-plugin-print@^2.0.0</code>
          </div>
        </div>

        <a class="docs-home-preview" :href="salesUrl" aria-label="在新标签页中打开销售订单设计器" target="_blank" rel="noopener noreferrer">
          <div class="docs-home-preview__bar">
            <span /><span /><span />
            <strong>订单示例</strong>
            <b>A4 · 210 × 297 mm</b>
          </div>
          <div class="order">
            <h2>销售订单</h2>
            <div class="order-line">
              <span>{{ order.customerName }}</span>
              <span>{{ order.documentNo }}</span>
            </div>
            <table>
              <thead>
                <tr><th>商品名称</th><th>数量</th><th>单价</th><th>金额</th></tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.code">
                  <td>{{ item.name }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{ item.price }}</td>
                  <td>{{ item.amount }}</td>
                </tr>
              </tbody>
            </table>
            <div class="order-line">
              <span>税额 ¥{{ order.taxAmount }}</span>
              <strong>价税合计 ¥{{ order.totalAmount }}</strong>
            </div>
          </div>
          <div class="docs-home-preview__status">
            <span><i /> 示例数据</span>
            <span>打开销售订单场景 →</span>
          </div>
        </a>
      </div>
    </section>

    <nav aria-label="设计器文档" class="docs-home-shell guide-links">
      <a v-for="item in guides" :key="item.href" :href="withBase(item.href)">
        <strong>{{ item.title }} →</strong>
        <p>{{ item.description }}</p>
      </a>
    </nav>
  </div>
</template>

<style scoped>
.docs-home-preview {
  display: block;
  color: #1d293e;
  text-decoration: none;
}
.order {
  padding: clamp(14px, 4vw, 40px);
  font-size: clamp(12px, 1.2vw, 14px);
  font-variant-numeric: tabular-nums;
}
.order h2 {
  margin: 0 0 24px;
  text-align: center;
  font-size: 1.65em;
  font-weight: 700;
  letter-spacing: .2em;
}
.order-line {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
}
.order table {
  display: table;
  width: 100%;
  margin: 18px 0;
  border-collapse: collapse;
}
.order th, .order td {
  padding: 10px 5px;
  border-block: 1px solid #dfe7f1;
  text-align: right;
}
.order th { background: #f5f8fc; }
.order th:first-child, .order td:first-child { text-align: left; }
.guide-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 24px;
  padding: 36px 0 64px;
}
.guide-links a {
  padding: 24px 4px 0;
  border-top: 1px solid var(--docs-line);
  color: var(--docs-ink);
  text-decoration: none;
}
.guide-links a:hover { color: var(--vp-c-brand-1); }
.guide-links p {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--docs-muted);
}
</style>
