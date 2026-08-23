<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { createLongTableTemplate, longTableData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintTemplateStudio
    :template="createLongTableTemplate()"
    :runtime-data="longTableData"
    storage-namespace="docs-long-table"
    height="100dvh"
  />
</template>
