<script setup lang="ts">
import type { HiprintTemplate, PrintData } from './index'
import { shallowRef } from 'vue'
import { createMockFetch } from '../demo/mock'
import { scenarios } from '../demo/scenarios'
import { PrintBusinessStudio, PrintTemplateStudio } from './index'
import sample from './printTemplate/contract/ERP_SALES_ORDER/sample.json'
import salesOrder from './printTemplate/contract/ERP_SALES_ORDER/template.json'

const template = shallowRef<HiprintTemplate>(salesOrder)
const runtimeData = shallowRef<PrintData>(sample)
const scenario = new URLSearchParams(window.location.search).get('scenario')
const isMock = !import.meta.env.VITE_PRINT_API_BASE
const apiBase = import.meta.env.VITE_PRINT_API_BASE || '/api/print'
function resolveRequest() {
  if (import.meta.env.DEV || import.meta.env.VITE_PRINT_API_BASE)
    return window.fetch.bind(window)
  // A Pages deployment has no HTTP middleware. Reuse the exact same mock routes.
  try {
    return createMockFetch(scenarios, window.localStorage)
  }
  catch {
    return createMockFetch(scenarios)
  }
}
const request = resolveRequest()
</script>

<template>
  <PrintBusinessStudio
    v-if="scenario"
    :api-base="apiBase"
    :request="request"
    :initial-code="scenario"
    height="100dvh"
  >
    <template #start>
      <a class="local-link" href="./">返回本地设计</a>
      <strong v-if="isMock" class="mock-label">Mock</strong>
    </template>
  </PrintBusinessStudio>
  <PrintTemplateStudio
    v-else
    v-model:template="template"
    v-model:runtime-data="runtimeData"
    height="100dvh"
    storage-key="vue3-plugin-print.demo.v2"
  >
    <template #brand>
      <a class="scenario-link" href="?scenario=ERP_SALES_ORDER">业务场景 ↗</a>
    </template>
  </PrintTemplateStudio>
</template>

<style scoped>
.scenario-link, .local-link { text-decoration: none; font-size: 13px; white-space: nowrap; }
.scenario-link { color: #a1f3e7; padding: 5px 9px; border: 1px solid #43646e; border-radius: 6px; }
.scenario-link:hover { background: #115e59; }
.local-link { color: #0f766e; }
.mock-label { font-size: 12px; padding: 2px 6px; background: #e6f5f2; border-radius: 4px; color: #0f766e; }
</style>
