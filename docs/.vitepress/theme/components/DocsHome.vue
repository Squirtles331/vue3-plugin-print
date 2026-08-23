<script setup lang="ts">
import { withBase } from 'vitepress'

const scenarios = [
  { title: '订单与销售单据', description: '标量字段、明细数组、金额合计和单页模板。', href: '/recipes/order-template', tag: '业务单据', icon: '单' },
  { title: '出库单与追踪条码', description: '仓储明细、接收信息和 CODE128 条码。', href: '/recipes/dispatch-barcode', tag: '仓储物流', icon: '码' },
  { title: '长表格自动分页', description: '重复表头、末页表脚、格式化与汇总。', href: '/recipes/long-table', tag: '分页报表', icon: '表' },
  { title: '货架与商品标签', description: '数组数据填充多行多列标签版面。', href: '/recipes/shelf-labels', tag: '标签打印', icon: '签' },
  { title: '仓储与多租户', description: '本地或 REST 仓储、命名空间与租户隔离。', href: '/recipes/repository', tag: '开发集成', icon: '库' },
  { title: '预检与错误处理', description: '在打印前发现缺失字段并反馈给操作员。', href: '/recipes/error-handling', tag: '生产保障', icon: '检' },
]

const documentMaps = [
  { index: '01', title: '开始使用', description: '从安装到首次预览和打印，五分钟跑通完整闭环。', href: '/guide/quick-start', links: ['安装', '快速开始', '能力边界'] },
  { index: '02', title: '操作手册', description: '按业务任务学习模板、页面、数据、表格、标签和打印。', href: '/manual/overview', links: ['第一次设计', '数据绑定', '打印校准'] },
  { index: '03', title: '开发者指南', description: '运行数据、受控模板、实例控制、仓储、错误和兼容。', href: '/guide/usage', links: ['集成方式', '模板仓储', '错误处理'] },
  { index: '04', title: '元素与 API', description: '逐项查询 10 种元素、组件接口、模板格式和公开类型。', href: '/elements/', links: ['元素属性', '组件 API', '错误码'] },
]
</script>

<template>
  <div class="docs-home">
    <section class="docs-home-hero">
      <div class="docs-home-hero__glow docs-home-hero__glow--blue" />
      <div class="docs-home-hero__glow docs-home-hero__glow--green" />
      <div class="docs-home-shell docs-home-hero__grid">
        <div class="docs-home-hero__copy">
          <div class="docs-home-badges">
            <span>Vue 3.5+</span>
            <span>TypeScript</span>
            <span>Browser Print</span>
          </div>
          <p class="docs-home-eyebrow">
            VISUAL PRINT TEMPLATE DESIGNER
          </p>
          <h1><span>把打印模板交给业务</span><em>让集成复杂度留在组件里。</em></h1>
          <p class="docs-home-hero__lead">
            Vue3 打印模板设计器提供可视化设计、数据绑定、分页预览和浏览器原生打印，让订单、出库单、报表与标签更快接入业务系统。
          </p>
          <div class="docs-home-actions">
            <a class="docs-button docs-button--primary" :href="withBase('/guide/quick-start')">5 分钟开始使用 <span>→</span></a>
            <a class="docs-button docs-button--secondary" :href="withBase('/playground')">查看场景演示</a>
          </div>
          <div class="docs-install-command">
            <span aria-hidden="true">$</span>
            <code>npm install @squirtles331/vue3-plugin-print</code>
            <span class="docs-install-command__label">npm</span>
          </div>
        </div>

        <div class="docs-home-preview" aria-label="打印模板设计器界面预览">
          <div class="docs-home-preview__bar">
            <span /><span /><span />
            <strong>打印模板工作台</strong>
            <b>LIVE UI</b>
          </div>
          <img :src="withBase('/manual/designer-overview.png')" alt="Vue3 打印模板设计器真实界面">
          <div class="docs-home-preview__status">
            <span><i /> 模板已保存</span>
            <span>订单数据已绑定</span>
          </div>
        </div>
      </div>
    </section>

    <section class="docs-home-compat">
      <div class="docs-home-shell">
        <span>适用于</span>
        <strong>Vue 3.5+</strong>
        <i />
        <strong>Chrome / Edge</strong>
        <i />
        <strong>桌面业务系统</strong>
        <i />
        <strong>浏览器原生打印</strong>
      </div>
    </section>

    <section class="docs-home-section docs-home-section--roles">
      <div class="docs-home-shell">
        <div class="docs-home-heading">
          <div><span>CHOOSE YOUR PATH</span><h2>从你的角色开始，不必先读完整 API</h2></div>
          <p>手册将设计操作与开发集成分开组织，常用任务从首页最多三次点击即可到达。</p>
        </div>
        <div class="docs-home-role-grid">
          <a class="docs-home-role docs-home-role--developer" :href="withBase('/guide/quick-start')">
            <div class="docs-home-role__icon">&lt;/&gt;</div>
            <div><span>FOR DEVELOPERS</span><h3>我是集成开发者</h3><p>安装组件、传入业务数据，再按需要接入仓储、受控模板和错误监控。</p></div>
            <b>进入开发者路径 →</b>
          </a>
          <a class="docs-home-role docs-home-role--operator" :href="withBase('/manual/overview')">
            <div class="docs-home-role__icon">▦</div>
            <div><span>FOR OPERATORS</span><h3>我是业务操作员</h3><p>创建模板、绑定字段、配置表格或标签，并完成预览、校准和首次打印。</p></div>
            <b>进入操作手册 →</b>
          </a>
        </div>
      </div>
    </section>

    <section class="docs-home-section docs-home-section--workflow">
      <div class="docs-home-shell">
        <div class="docs-home-heading docs-home-heading--center">
          <div><span>FIRST PRINT IN 5 MINUTES</span><h2>四步完成第一次打印</h2></div>
          <p>首次路径只保留真正需要的操作，高级模板术语留在开发者指南和 API 页面。</p>
        </div>
        <ol class="docs-home-steps">
          <li><span>01</span><div><strong>安装组件</strong><p>安装 npm 包并引入组件样式。</p></div></li>
          <li><span>02</span><div><strong>传入业务数据</strong><p>使用 runtimeData 传入订单或标签数据。</p></div></li>
          <li><span>03</span><div><strong>设计并保存</strong><p>业务人员拖放元素、绑定字段并保存模板。</p></div></li>
          <li><span>04</span><div><strong>预览与打印</strong><p>通过预检后唤起浏览器原生打印。</p></div></li>
        </ol>
        <div class="docs-home-code">
          <div class="docs-home-code__header">
            <span>App.vue</span><b>Vue 3 · Composition API</b>
          </div>
          <pre><code><span class="syntax-muted">&lt;script setup lang="ts"&gt;</span>
<span class="syntax-keyword">import</span> { PrintTemplateStudio } <span class="syntax-keyword">from</span> <span class="syntax-string">'@squirtles331/vue3-plugin-print'</span>
<span class="syntax-keyword">import</span> <span class="syntax-string">'@squirtles331/vue3-plugin-print/style.css'</span>

<span class="syntax-keyword">const</span> orderData = { orderNo: <span class="syntax-string">'SO-2026-001'</span>, items: [...] }
<span class="syntax-muted">&lt;/script&gt;</span>

<span class="syntax-muted">&lt;template&gt;</span>
  <span class="syntax-tag">&lt;PrintTemplateStudio</span> <span class="syntax-prop">:runtime-data</span>=<span class="syntax-string">"orderData"</span> <span class="syntax-tag">/&gt;</span>
<span class="syntax-muted">&lt;/template&gt;</span></code></pre>
          <a :href="withBase('/guide/quick-start')">查看完整可运行代码 →</a>
        </div>
      </div>
    </section>

    <section class="docs-home-section">
      <div class="docs-home-shell">
        <div class="docs-home-heading">
          <div><span>REAL-WORLD RECIPES</span><h2>从真实打印场景找到答案</h2></div>
          <a :href="withBase('/recipes/')">查看全部场景 →</a>
        </div>
        <div class="docs-home-scenarios">
          <a v-for="item in scenarios" :key="item.href" :href="withBase(item.href)">
            <div class="docs-home-scenarios__top"><span>{{ item.icon }}</span><b>{{ item.tag }}</b></div>
            <h3>{{ item.title }}</h3><p>{{ item.description }}</p><strong>查看场景 <i>→</i></strong>
          </a>
        </div>
      </div>
    </section>

    <section class="docs-home-section docs-home-section--map">
      <div class="docs-home-shell">
        <div class="docs-home-heading docs-home-heading--center">
          <div><span>DOCUMENTATION MAP</span><h2>清晰分层的正式产品手册</h2></div>
          <p>快速开始解决第一次使用，指南解释集成决策，参考页负责精确查询。</p>
        </div>
        <div class="docs-home-map">
          <a v-for="item in documentMaps" :key="item.href" :href="withBase(item.href)">
            <span>{{ item.index }}</span><h3>{{ item.title }}</h3><p>{{ item.description }}</p>
            <div><b v-for="link in item.links" :key="link">{{ link }}</b></div>
          </a>
        </div>
      </div>
    </section>

    <section class="docs-home-section docs-home-section--boundary">
      <div class="docs-home-shell docs-home-boundary">
        <div>
          <span class="docs-home-eyebrow">CAPABILITIES &amp; BOUNDARIES</span>
          <h2>在接入前就知道它能做什么</h2>
          <p>能力边界直接放在首页，不让使用者进入 API 后才发现输出方式或平台不匹配。</p>
          <a :href="withBase('/guide/capabilities')">查看完整能力边界 →</a>
        </div>
        <div class="docs-home-boundary__lists">
          <ul class="is-supported">
            <li>Vue 3.5+ 组件集成</li><li>模板驱动的预览与打印</li><li>表格分页、条码和标签</li><li>浏览器原生打印</li>
          </ul>
          <ul class="is-unsupported">
            <li>React 或原生 Web Component</li><li>PDF / 图片导出</li><li>静默打印或云打印</li><li>SSR 与通用 DOM 打印</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="docs-home-cta">
      <div class="docs-home-shell">
        <div><span>READY TO START?</span><h2>现在完成你的第一次模板打印</h2><p>从最短路径开始，遇到具体问题时再进入指南和 API。</p></div>
        <div class="docs-home-actions">
          <a class="docs-button docs-button--light" :href="withBase('/guide/quick-start')">开始使用 →</a><a class="docs-button docs-button--ghost" :href="withBase('/playground')">在线演练场</a>
        </div>
      </div>
    </section>
  </div>
</template>
