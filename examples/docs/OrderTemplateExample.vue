<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { createOrderTemplate, orderData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintTemplateStudio
    :template="createOrderTemplate()"
    :runtime-data="orderData"
    storage-namespace="docs-order"
    height="100dvh"
  />
</template>
