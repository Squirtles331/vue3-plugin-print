<script setup lang="ts">
import type { PrintTemplateStudioErrorPayload } from '@squirtles331/vue3-plugin-print'
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { ref } from 'vue'
import { createDispatchTemplate } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'

const lastError = ref<PrintTemplateStudioErrorPayload | null>(null)
const incompleteData = { dispatch: { items: [] }, recipient: {} }
</script>

<template>
  <div class="error-example">
    <p v-if="lastError" role="alert">
      {{ lastError.code }}：{{ lastError.message }}
    </p>
    <PrintTemplateStudio
      :template="createDispatchTemplate()"
      :runtime-data="incompleteData"
      height="calc(100dvh - 44px)"
      @error="lastError = $event"
    />
  </div>
</template>

<style scoped>
.error-example > p {
  box-sizing: border-box;
  min-height: 44px;
  margin: 0;
  padding: 10px 16px;
  color: #991b1b;
  background: #fef2f2;
}
</style>
