<script setup lang="ts">
const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: '' },
})
const emit = defineEmits(['update:modelValue', 'change'])
type RadioValue = boolean | number | string
function setValue(value: RadioValue): void {
  emit('update:modelValue', value)
  emit('change', value)
}
provide('pdRadioGroup', { props, setValue })
</script>

<template>
  <div class="pd-radio-group" role="radiogroup">
    <slot />
  </div>
</template>
