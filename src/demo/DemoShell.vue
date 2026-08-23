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
      <div>
        <strong>Vue3 打印模板设计器</strong>
        <span v-if="scenario">{{ scenario.title }} · {{ scenario.audience }}</span>
        <span v-else>选择一个可运行场景</span>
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
        <p v-if="requestedScenario" role="alert">
          未找到场景“{{ requestedScenario }}”，请从下面选择一个可运行示例。
        </p>
        <h1>选择一个演示场景</h1>
        <p>每个场景都使用当前仓库的真实组件、模板和虚构业务数据。</p>
      </div>
      <div class="demo-shell__cards">
        <a v-for="item in DEMO_SCENARIOS" :key="item.id" :href="scenarioUrl(item.id)">
          <strong>{{ item.title }}</strong>
          <span>{{ item.audience }}</span>
          <p>{{ item.description }}</p>
        </a>
      </div>
    </main>
  </div>
</template>

<style scoped>
.demo-shell {
  min-height: 100dvh;
  color: #172033;
  background: #f3f6fb;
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
  border-bottom: 1px solid #dbe3ef;
  background: #fff;
}

.demo-shell__header > div {
  display: grid;
  flex: 0 0 auto;
  gap: 3px;
}

.demo-shell__header span {
  color: #64748b;
  font-size: 12px;
}

.demo-shell__header nav {
  display: flex;
  overflow-x: auto;
  gap: 4px;
}

.demo-shell__header a {
  flex: 0 0 auto;
  padding: 7px 9px;
  color: #475569;
  font-size: 13px;
  text-decoration: none;
  border-radius: 7px;
}

.demo-shell__header a:hover,
.demo-shell__header a[aria-current='page'] {
  color: #1d4ed8;
  background: #eff6ff;
}

.demo-shell__stage {
  height: calc(100dvh - 64px);
  overflow: hidden;
}

.demo-shell--embedded .demo-shell__stage {
  height: 100dvh;
}

.demo-shell__index {
  width: min(1080px, calc(100% - 32px));
  margin: 0 auto;
  padding: 56px 0;
}

.demo-shell__intro {
  max-width: 720px;
}

.demo-shell__intro h1 {
  margin: 0 0 12px;
  font-size: clamp(30px, 5vw, 46px);
}

.demo-shell__intro p {
  color: #64748b;
}

.demo-shell__intro [role='alert'] {
  padding: 12px 14px;
  color: #991b1b;
  border: 1px solid #fecaca;
  border-radius: 8px;
  background: #fef2f2;
}

.demo-shell__cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.demo-shell__cards a {
  display: block;
  padding: 20px;
  color: inherit;
  text-decoration: none;
  border: 1px solid #dbe3ef;
  border-radius: 12px;
  background: #fff;
}

.demo-shell__cards a:hover {
  border-color: #2563eb;
}

.demo-shell__cards span {
  float: right;
  color: #64748b;
  font-size: 12px;
}

.demo-shell__cards p {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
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
  .demo-shell__cards {
    grid-template-columns: 1fr;
  }
}
</style>
