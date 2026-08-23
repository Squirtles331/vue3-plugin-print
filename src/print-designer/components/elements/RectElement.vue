<script setup lang="ts">
import type { TemplateElement } from '../../types.js'
import { previewPanelStyle } from './elementPreview.js'

const props = defineProps<{ object: TemplateElement }>()
const shapeStyle = computed(() => previewPanelStyle(props.object, 'transparent'))
</script>

<template>
  <div class="pd-rect-element" :style="shapeStyle" />
</template>

<style scoped lang="scss">
.pd-rect-element {
  position: relative;
  overflow: hidden;
}
</style>
