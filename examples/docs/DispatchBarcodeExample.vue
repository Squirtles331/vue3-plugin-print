<script setup lang="ts">
import { PrintTemplateStudio } from '@squirtles331/vue3-plugin-print'
import { createDispatchTemplate, dispatchData } from './scenarioData'
import '@squirtles331/vue3-plugin-print/style.css'
</script>

<template>
  <PrintTemplateStudio
    :template="createDispatchTemplate()"
    :runtime-data="dispatchData"
    storage-namespace="docs-dispatch"
    height="100dvh"
  />
</template>
