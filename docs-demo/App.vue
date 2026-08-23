<script setup lang="ts">
import { computed } from 'vue'
import { DEMO_SCENARIOS, findScenario } from './scenarioRegistry'

const query = new URLSearchParams(globalThis.location.search)
const requestedScenario = query.get('scenario')
const embedded = query.get('embed') === '1'
const scenario = computed(() => findScenario(requestedScenario))

function scenarioUrl(id: string): string {
  const next = new URL(globalThis.location.href)
  next.search = ''
  next.searchParams.set('scenario', id)
  if (embedded)
    next.searchParams.set('embed', '1')
  return next.toString()
}
</script>

<template>
  <div class="demo-shell" :class="{ 'demo-shell--embedded': embedded }">
    <header v-if="!embedded" class="demo-shell__header">
      <div class="demo-shell__brand">
        <strong>Vue3 打印模板设计器</strong>
        <span v-if="scenario">{{ scenario.title }} · {{ scenario.audience }}</span>
        <span v-else>文档场景演示</span>
      </div>
      <nav aria-label="演示场景">
        <a v-for="item in DEMO_SCENARIOS" :key="item.id" :href="scenarioUrl(item.id)" :aria-current="scenario?.id === item.id ? 'page' : undefined">
          {{ item.title }}
        </a>
      </nav>
    </header>

    <main v-if="scenario" class="demo-shell__stage">
      <component :is="scenario.component" />
    </main>

    <main v-else class="demo-shell__index">
      <div class="demo-shell__intro">
        <span class="demo-shell__eyebrow">RUNNABLE EXAMPLES</span>
        <p v-if="requestedScenario" role="alert">
          未找到场景“{{ requestedScenario }}”，请从下面选择一个可运行示例。
        </p>
        <h1>选择一个真实场景开始体验</h1>
        <p>每个场景都使用当前仓库的真实组件、模板和虚构业务数据。</p>
      </div>
      <div class="demo-shell__cards">
        <a v-for="item in DEMO_SCENARIOS" :key="item.id" :href="scenarioUrl(item.id)">
          <span>{{ item.audience }}</span>
          <strong>{{ item.title }}</strong>
          <p>{{ item.description }}</p>
          <b>打开场景 →</b>
        </a>
      </div>
    </main>
  </div>
</template>

<style>
:root {
  color: #172033;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: #f5f8fc;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  min-height: 100%;
  margin: 0;
}

.demo-shell {
  min-height: 100dvh;
  color: #172033;
  background: radial-gradient(circle at 10% 0%, rgb(64 158 255 / 10%), transparent 34%), #f5f8fc;
}

.demo-shell__header {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  min-height: 64px;
  padding: 10px 20px;
  border-bottom: 1px solid #dce5f0;
  background: rgb(255 255 255 / 94%);
  backdrop-filter: blur(14px);
}

.demo-shell__brand {
  display: grid;
  flex: 0 0 auto;
  gap: 3px;
}

.demo-shell__brand strong {
  letter-spacing: -.02em;
}

.demo-shell__brand span {
  color: #6b7a90;
  font-size: 12px;
}

.demo-shell__header nav {
  display: flex;
  overflow-x: auto;
  gap: 4px;
}

.demo-shell__header nav a {
  flex: 0 0 auto;
  padding: 7px 9px;
  color: #526176;
  font-size: 13px;
  text-decoration: none;
  border-radius: 7px;
}

.demo-shell__header nav a:hover,
.demo-shell__header nav a[aria-current='page'] {
  color: #1677d2;
  background: #ecf5ff;
}

.demo-shell__stage {
  height: calc(100dvh - 64px);
  overflow: hidden;
}

.demo-shell--embedded .demo-shell__stage {
  height: 100dvh;
}

.demo-shell__index {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 72px 0 96px;
}

.demo-shell__intro {
  max-width: 720px;
}

.demo-shell__eyebrow {
  color: #168c69;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .14em;
}

.demo-shell__intro h1 {
  margin: 14px 0 12px;
  font-size: clamp(34px, 5vw, 52px);
  letter-spacing: -.04em;
}

.demo-shell__intro p {
  color: #64748b;
  font-size: 17px;
}

.demo-shell__intro [role='alert'] {
  padding: 12px 14px;
  color: #a12626;
  border: 1px solid #fbc4c4;
  border-radius: 10px;
  background: #fef0f0;
}

.demo-shell__cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 36px;
}

.demo-shell__cards a {
  display: grid;
  min-height: 190px;
  padding: 22px;
  color: inherit;
  text-decoration: none;
  border: 1px solid #dce5f0;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 30px rgb(31 45 61 / 5%);
  transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease;
}

.demo-shell__cards a:hover {
  border-color: #409eff;
  box-shadow: 0 14px 34px rgb(64 158 255 / 12%);
  transform: translateY(-3px);
}

.demo-shell__cards span {
  justify-self: start;
  padding: 3px 8px;
  color: #168c69;
  font-size: 12px;
  border-radius: 999px;
  background: #eaf8f2;
}

.demo-shell__cards strong {
  margin-top: 12px;
  font-size: 18px;
}

.demo-shell__cards p {
  margin: 8px 0 16px;
  color: #64748b;
  font-size: 14px;
  line-height: 1.65;
}

.demo-shell__cards b {
  align-self: end;
  color: #1677d2;
  font-size: 13px;
}

@media (max-width: 900px) {
  .demo-shell__header {
    display: block;
  }

  .demo-shell__header nav {
    margin-top: 8px;
  }

  .demo-shell__stage {
    height: calc(100dvh - 104px);
  }

  .demo-shell__cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .demo-shell__index {
    padding-top: 48px;
  }

  .demo-shell__cards {
    grid-template-columns: 1fr;
  }
}
</style>
