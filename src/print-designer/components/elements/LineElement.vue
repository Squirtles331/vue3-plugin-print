<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { TemplateElement } from '../../types.js'

const props = defineProps<{ object: TemplateElement }>()
const lineStyle = computed(() => ({
  borderTopWidth: `${props.object.style?.borderWidth ?? 1}px`,
  borderTopStyle: props.object.style?.borderStyle || 'solid',
  borderTopColor: props.object.style?.borderColor || '#172033',
  opacity: Number.isFinite(Number(props.object.style?.opacity)) ? Number(props.object.style.opacity) : 1,
}) as CSSProperties)
</script>

<template>
  <div class="pd-line-element" :style="lineStyle" />
</template>

<style scoped lang="scss">
.pd-line-element {
  width: 100%;
  margin: auto 0;
  box-sizing: border-box;
}
</style>
