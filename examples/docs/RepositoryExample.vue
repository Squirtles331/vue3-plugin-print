<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { createMemoryRepository, createOrderTemplate, orderData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'

const repository = createMemoryRepository([createOrderTemplate()])
</script>

<template>
  <PrintTemplateStudio
    :repository="repository"
    :runtime-data="orderData"
    storage-namespace="tenant-east"
    height="100dvh"
    @error="console.error"
  />
</template>
