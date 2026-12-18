<script setup lang="ts">
import { withBase } from 'vitepress'
import { shallowRef, useTemplateRef } from 'vue'
import order from '../../../../src/printTemplate/contract/ERP_SALES_ORDER/sample.json'

const views = [
  { label: '模板设计', path: 'M4 4h16v16H4z M4 9h16 M10 9v11', image: '/business-studio.png', alt: '销售订单模板和 vue-plugin-hiprint 画布' },
  { label: '打印预览', path: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z', image: '/sales-order.png', alt: '插件渲染的销售订单，含两行商品，价税合计 1130 元' },
  { label: '单据数据', path: 'm7 7-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16', image: '', alt: '' },
]
const current = shallowRef(views[0]!)
const dialog = useTemplateRef('dialog')
const sample = JSON.stringify(order, null, 2)
</script>

<template>
  <section class="viewer" aria-label="销售订单示例">
    <div class="toolbar">
      <div role="group" aria-label="切换销售订单视图">
        <button v-for="view in views" :key="view.label" type="button" :aria-pressed="view === current" @click="current = view">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="view.path" /></svg>
          {{ view.label }}
        </button>
      </div>
      <button type="button" class="zoom" title="放大查看" aria-label="放大查看" @click="dialog?.showModal()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5" /></svg>
      </button>
    </div>
    <div :key="current.label" class="viewport" :class="{ paper: current === views[1] }">
      <img v-if="current.image" :src="withBase(current.image)" :alt="current.alt">
      <pre v-else tabindex="0"><code>{{ sample }}</code></pre>
    </div>
    <dialog ref="dialog" aria-labelledby="detail-title" @click.self="dialog?.close()">
      <div class="toolbar">
        <strong id="detail-title">销售订单 · {{ current.label }}</strong>
        <button type="button" class="zoom" aria-label="关闭" @click="dialog?.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14 M5 19 19 5" /></svg>
        </button>
      </div>
      <img v-if="current.image" :src="withBase(current.image)" :alt="current.alt">
      <pre v-else tabindex="0"><code>{{ sample }}</code></pre>
    </dialog>
  </section>
</template>

<style scoped>
.viewer {
  overflow: hidden;
  min-width: 0;
  border: 1px solid var(--docs-line);
  border-radius: 16px;
  background: var(--vp-c-bg);
  box-shadow: 0 32px 65px -24px rgb(18 72 77 / 23%), 0 4px 14px rgb(18 72 77 / 6%);
}
.toolbar, .toolbar > div, button { display: flex; align-items: center; }
.toolbar {
  justify-content: space-between;
  padding: 0 12px 0 20px;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--docs-line);
}
.toolbar > div { gap: clamp(14px, 2vw, 30px); }
button {
  gap: 7px;
  height: 50px;
  font-size: 14px;
  font-weight: 550;
  color: var(--docs-muted);
  border-bottom: 2px solid transparent;
}
button:hover, button[aria-pressed="true"] { color: var(--vp-c-brand-1); }
button[aria-pressed="true"] { border-color: currentColor; }
button:focus-visible { outline-offset: -3px; }
svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
.zoom { width: 36px; justify-content: center; }
.zoom svg { width: 21px; height: 21px; }
.viewport {
  position: relative;
  overflow: auto;
  aspect-ratio: 1440 / 860;
  scrollbar-width: thin;
}
.viewport > * { position: absolute; inset: 0; width: 100%; }
.paper { background: var(--docs-soft); }
.paper img { width: 88%; margin: 3% auto; box-shadow: 0 2px 10px rgb(24 58 65 / 14%); }
pre { margin: 0; overflow: auto; background: #122b37; color: #c1f6e4; line-height: 1.75; padding: 18px 24px; font-size: 13px; }
dialog {
  position: fixed;
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: var(--docs-soft);
  color: var(--docs-ink);
  width: min(1280px, 95vw);
  max-height: 92dvh;
}
dialog::backdrop { background: rgb(7 21 36 / 63%); }
dialog .toolbar { position: sticky; top: 0; z-index: 1; }
dialog img { margin: auto; }
@media (max-width: 560px) {
  .toolbar { padding: 0 4px 0 12px; }
  button { font-size: 12px; height: 44px; }
  button:not(.zoom) svg { display: none; }
}
</style>
