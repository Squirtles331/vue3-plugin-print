<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { createOrderTemplate, orderData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'

const template = createOrderTemplate()
</script>

<template>
  <PrintTemplateStudio
    :template="template"
    :runtime-data="orderData"
    storage-namespace="docs-first-print"
    height="100dvh"
    @error="console.error"
  />
</template>
