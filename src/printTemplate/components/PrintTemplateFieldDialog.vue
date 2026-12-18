<script setup>
import { ElButton, ElDialog, ElScrollbar, ElSpace } from 'element-plus'
import { shallowRef } from 'vue'
import PrintTemplateDataFields from './PrintTemplateDataFields.vue'

defineProps({
  fields: Array,
  printData: { type: Object, required: true },
  dragType: { type: String, required: true },
})
const emit = defineEmits(['confirm'])
const visible = shallowRef(false)
const selectedField = shallowRef('')

function open(field) {
  selectedField.value = field
  visible.value = true
}

function close() {
  visible.value = false
}

function confirm(field) {
  emit('confirm', field.trim())
  close()
}

defineExpose({ open, close })
</script>

<template>
  <ElDialog
    v-model="visible"
    append-to-body
    title="选择绑定字段"
    width="min(560px, calc(100vw - 24px))"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <ElScrollbar max-height="min(360px, 55dvh)">
      <PrintTemplateDataFields
        v-if="visible"
        :fields="fields"
        :print-data="printData"
        :drag-type="dragType"
        selectable
        :selected-field="selectedField"
        @choose="selectedField = $event"
      />
    </ElScrollbar>
    <template #footer>
      <ElSpace wrap>
        <ElButton @click="confirm('')">
          清除绑定
        </ElButton>
        <ElButton @click="close">
          取消
        </ElButton>
        <ElButton
          type="primary"
          :disabled="!selectedField"
          @click="confirm(selectedField)"
        >
          确定
        </ElButton>
      </ElSpace>
    </template>
  </ElDialog>
</template>
