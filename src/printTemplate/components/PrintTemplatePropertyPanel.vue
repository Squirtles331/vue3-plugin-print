<script setup>
import { ElDivider, ElMessage, ElOption, ElSelect } from 'element-plus'
import {
  computed,
  onBeforeUnmount,
  onMounted,
  useTemplateRef,
  watch,
} from 'vue'
import PrintTemplateFieldDialog from './PrintTemplateFieldDialog.vue'
import PrintTemplatePaperForm from './PrintTemplatePaperForm.vue'
import PrintTemplatePaperOptions from './PrintTemplatePaperOptions.vue'

const props = defineProps({
  fields: { type: Array, default: () => [] },
  selectedTable: Object,
  hostId: { type: String, required: true },
  paper: { type: Object, default: undefined },
  selection: { type: Array, required: true },
  fieldDragType: { type: String, required: true },
  printData: { type: Object, required: true },
})
const emit = defineEmits([
  'bind-column',
  'paper-size',
  'paper-options',
  'bind-field',
])
const settingsRef = useTemplateRef('settingsRef')
const fieldDialog = useTemplateRef('fieldDialog')
const allowedFields = computed(() =>
  props.fields.filter(
    item => (item.type === 'array') === Boolean(props.selectedTable),
  ),
)
const detailFields = computed(
  () =>
    allowedFields.value.find(item => item.key === props.selectedTable?.field)
      ?.children,
)
let fieldObserver

onMounted(() => {
  // 原生属性每次选择都会重建，保留输入节点供插件读写，只调整绑定入口。
  fieldObserver = new MutationObserver(() => {
    for (const input of settingsRef.value.querySelectorAll(
      'input[placeholder="请输入字段名"]',
    )) {
      input.dataset.designerField = ''
      input.readOnly = true
      input.placeholder = '拖入 / 点击选择字段'
      input.setAttribute('role', 'button')
      input.setAttribute('aria-label', '选择绑定字段')
      input.setAttribute('aria-haspopup', 'dialog')
    }
  })
  fieldObserver.observe(settingsRef.value, { childList: true, subtree: true })
})
onBeforeUnmount(() => fieldObserver?.disconnect())
watch(
  () => props.selection.join(','),
  () => fieldDialog.value?.close(),
)

function chooseField(event) {
  if (
    props.selection.length !== 1
    || !event.target.matches('[data-designer-field]')
  ) {
    return
  }
  if (event.type === 'keydown' && !['Enter', ' '].includes(event.key))
    return
  event.preventDefault()
  event.stopPropagation()
  if (props.fields.length && !allowedFields.value.length) {
    ElMessage.warning('没有匹配的字段')
    return
  }
  fieldDialog.value?.open(event.target.value)
}

function acceptField(event) {
  // 字段输入由 hiprint 原生属性面板生成。
  if (
    props.selection.length !== 1
    || !event.target.matches('[data-designer-field]')
    || !event.dataTransfer?.types.includes(props.fieldDragType)
  ) {
    return false
  }
  event.preventDefault()
  event.stopPropagation()
  event.dataTransfer.dropEffect = 'copy'
  return true
}

function dropField(event) {
  if (!acceptField(event))
    return
  const field = event.dataTransfer.getData(props.fieldDragType)
  if (field)
    emit('bind-field', field)
}
</script>

<template>
  <div class="property-panel">
    <div
      :id="hostId"
      ref="settingsRef"
      class="designer-options"
      @dragover.capture="acceptField"
      @drop.capture="dropField"
      @click="chooseField"
      @keydown.capture="chooseField"
    />
    <div v-if="paper && !selection.length" class="designer-paper">
      <PrintTemplatePaperForm
        :paper="paper"
        @apply="emit('paper-size', $event)"
      />
      <PrintTemplatePaperOptions
        :paper="paper"
        @apply="emit('paper-options', $event)"
      />
    </div>
    <template v-if="detailFields">
      <ElDivider>明细列绑定</ElDivider>
      <template v-for="(columns, row) in selectedTable.columns" :key="row">
        <ElSelect
          v-for="(column, index) in columns"
          :key="column.columnId"
          :model-value="column.field"
          :aria-label="`${column.title}绑定字段`"
          size="small"
          @change="emit('bind-column', { row, index, key: $event })"
        >
          <template #prefix>
            {{ column.title }}
          </template>
          <ElOption
            v-for="child in detailFields"
            :key="child.key"
            :value="child.key"
            :label="child.label"
          />
        </ElSelect>
      </template>
    </template>
    <PrintTemplateFieldDialog
      ref="fieldDialog"
      :fields="allowedFields"
      :print-data="printData"
      :drag-type="fieldDragType"
      @confirm="emit('bind-field', $event)"
    />
  </div>
</template>

<style scoped>
.designer-options :deep(input[data-designer-field]) {
  min-height: 56px;
  width: 100%;
  border: 1px dashed var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  color: var(--el-text-color-primary);
  cursor: pointer;
  text-overflow: ellipsis;
}
.designer-options :deep(input[data-designer-field]:focus-visible) {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}
.designer-paper h2 {
  margin: 0 0 12px;
  font-size: 14px;
}
.designer-paper :deep(.el-form-item) {
  margin-bottom: 6px;
}
.designer-paper :deep(.el-form-item__label) {
  justify-content: flex-end;
  padding-right: 6px;
  font-size: 12px;
  line-height: 25px;
}
.designer-paper :deep(.el-input__wrapper),
.designer-paper :deep(.el-select__wrapper) {
  min-height: 25px;
  border-radius: 0;
  padding-inline: 4px;
  box-shadow: 0 0 0 1px var(--el-border-color) inset;
}
.designer-paper :deep(.el-input__inner) {
  font-size: 12px;
}
.designer-paper :deep(.el-input-number .el-input__inner) {
  text-align: left;
}
.designer-paper :deep(.el-button) {
  margin-block: 2px 8px;
}
.designer-options :deep(.hiprint-option-item) {
  float: none;
  width: 100%;
  display: grid;
  grid-template-columns: 66px minmax(0, 1fr);
  align-items: center;
  gap: 5px;
  margin-block: 5px;
}
.designer-options :deep(.hiprint-option-item-row:not(.hiprint-option-item)) {
  display: block;
  width: 100%;
}
.designer-options :deep(.hiprint-option-items) {
  padding-inline: 0;
}
.designer-options :deep(.prop-tab-item.active) {
  border-bottom-color: var(--el-color-primary);
  color: var(--el-text-color-primary);
}
.designer-options :deep(.hiprint-option-item-row > div:only-child) {
  grid-column: 1 / -1;
  min-width: 0;
}
.designer-options :deep(.hiprint-option-item > .hiprint-option-item-label) {
  width: auto;
  text-align: right;
}
.designer-options :deep(.hiprint-option-item > .hiprint-option-item-field) {
  width: auto;
}
.designer-options :deep(.hiprint-option-item-submitBtn),
.designer-options :deep(.hiprint-option-item-deleteBtn) {
  display: inline-block;
  vertical-align: top;
  width: calc(50% - 4px);
  margin-inline: 0 4px;
}
.designer-options :deep(.hiprint-option-item-row > .hiprint-option-item-label) {
  padding: 0;
  color: var(--el-text-color-regular);
  line-height: 1.25;
}
.designer-options :deep(.hiprint-option-item-row > .hiprint-option-item-field) {
  min-width: 0;
}
.designer-options :deep(.hiprint-option-item-submitBtn),
.designer-options :deep(.hiprint-option-item-deleteBtn) {
  border-radius: var(--el-border-radius-base);
}
.designer-options :deep(.hiprint-option-item-submitBtn) {
  background: var(--el-color-primary);
}
.designer-options :deep(.hiprint-option-item-deleteBtn) {
  background: var(--el-color-danger);
}
@media (width < 640px) {
  .designer-options :deep(.hiprint-option-item-row) {
    display: block;
  }
}
</style>
