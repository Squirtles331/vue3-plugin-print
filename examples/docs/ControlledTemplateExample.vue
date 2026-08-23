<script setup lang="ts">
import type { TemplateDocument } from '@squirtles331/vue3-plugin-print'
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { ref } from 'vue'
import { createOrderTemplate, orderData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'

const template = ref<TemplateDocument>(createOrderTemplate())
</script>

<template>
  <PrintTemplateStudio
    v-model:template="template"
    :runtime-data="orderData"
    height="100dvh"
  />
</template>
