<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue?: number | string
  min?: number | undefined
  max?: number | undefined
  step?: number
  precision?: number | undefined
  controlsPosition?: string
  size?: string
  disabled?: boolean
}>(), {
  modelValue: 0,
  step: 1,
  controlsPosition: '',
  size: 'default',
  disabled: false,
})
const emit = defineEmits<{ 'update:modelValue': [value: number], 'change': [value: number] }>()
const inputClass = computed(() => ['pd-input-number', `pd-input-number--${props.size}`])
function normalizeValue(value: unknown): number {
  let next = Number(value)
  if (!Number.isFinite(next)) {
    next = 0
  }
  if (typeof props.min === 'number') {
    next = Math.max(props.min, next)
  }
  if (typeof props.max === 'number') {
    next = Math.min(props.max, next)
  }
  if (typeof props.precision === 'number') {
    next = Number(next.toFixed(props.precision))
  }
  return next
}
function updateValue(event: Event): void {
  if (!(event.target instanceof HTMLInputElement))
    return
  const next = normalizeValue(event.target.value)
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <input
    :class="inputClass"
    type="number"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    @input="updateValue"
    @change="updateValue"
  >
</template>
