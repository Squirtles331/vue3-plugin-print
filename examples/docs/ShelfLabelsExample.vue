<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { createShelfLabelsTemplate, shelfLabelData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintTemplateStudio
    :template="createShelfLabelsTemplate()"
    :runtime-data="shelfLabelData"
    storage-namespace="docs-shelf-labels"
    height="100dvh"
  />
</template>
