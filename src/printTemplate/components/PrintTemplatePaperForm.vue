<script setup>
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInputNumber,
  ElOption,
  ElSelect,
} from 'element-plus'
import { ref, useTemplateRef, watch } from 'vue'
import { PAPER_SIZES as paperSizes } from '../constants'

const props = defineProps({
  paper: { type: Object, required: true },
})
const emit = defineEmits(['apply'])
const formRef = useTemplateRef('formRef')
const dimensions = ref({})
const presets = Object.keys(paperSizes)
const sizes = [
  { field: 'width', label: '宽 (mm)', message: '请输入纸张宽度' },
  { field: 'height', label: '高 (mm)', message: '请输入纸张高度' },
]

function usePreset(paperType) {
  if (!paperSizes[paperType])
    return
  const [width, height] = paperSizes[paperType]
  dimensions.value = { paperType, width, height }
  formRef.value?.clearValidate()
}

watch(
  [
    () => props.paper.index,
    () => props.paper.paperType,
    () => props.paper.width,
    () => props.paper.height,
  ],
  ([, paperType, width, height]) => {
    dimensions.value = {
      paperType: presets.includes(paperType) ? paperType : 'custom',
      width: Number(width),
      height: Number(height),
    }
    formRef.value?.clearValidate()
  },
  { immediate: true },
)

async function applyPaperSize() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid)
    return
  const { paperType, width, height } = dimensions.value
  const preset = paperSizes[paperType]
  emit(
    'apply',
    preset && preset[0] === width && preset[1] === height
      ? paperType
      : { width, height },
  )
}
</script>

<template>
  <ElForm
    ref="formRef"
    :model="dimensions"
    label-position="left"
    label-width="76px"
    hide-required-asterisk
    size="small"
    @submit.prevent="applyPaperSize"
  >
    <ElFormItem label="纸张列表">
      <ElSelect v-model="dimensions.paperType" @change="usePreset">
        <ElOption label="自定义" value="custom" />
        <ElOption v-for="size in presets" :key="size" :value="size" />
      </ElSelect>
    </ElFormItem>
    <ElFormItem
      v-for="{ field, label, message } in sizes"
      :key="field"
      :label="label"
      :prop="field"
      :rules="{ required: true, type: 'number', min: 0.01, message }"
    >
      <ElInputNumber
        v-model="dimensions[field]"
        :min="0.01"
        :precision="2"
        :controls="false"
        style="width: 100%"
        @change="dimensions.paperType = 'custom'"
      />
    </ElFormItem>
    <ElButton native-type="submit">
      应用纸张尺寸
    </ElButton>
  </ElForm>
</template>

<style scoped>
.el-form-item.is-error {
  margin-bottom: 18px;
}
</style>
