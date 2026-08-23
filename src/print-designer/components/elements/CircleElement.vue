<script setup lang="ts">
import type { TemplateElement } from '../../types.js'
import { previewPanelStyle } from './elementPreview.js'

const props = defineProps<{ object: TemplateElement }>()
const shapeStyle = computed(() => ({
  ...previewPanelStyle(props.object, 'transparent'),
  borderRadius: '50%',
}))
</script>

<template>
  <div class="pd-circle-element" :style="shapeStyle" />
</template>

<style scoped lang="scss">
.pd-circle-element {
  overflow: hidden;
}
</style>
