<script setup>
import {
  ElButton,
  ElCheckbox,
  ElColorPicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElSelect,
  ElSlider,
} from 'element-plus'
import { ref, watch } from 'vue'

const props = defineProps({ paper: { type: Object, required: true } })
const emit = defineEmits(['apply'])
const form = ref({})
const controls = {
  'input': ElInput,
  'input-number': ElInputNumber,
  'select': ElSelect,
  'slider': ElSlider,
}
const columns = [
  { type: 'input', field: 'name', label: '名称' },
  {
    type: 'select',
    field: 'panelPaperRule',
    label: '打印规则',
    props: {
      emptyValues: [null, undefined],
      options: [
        { value: '', label: '默认' },
        { value: 'odd', label: '保持奇数' },
        { value: 'even', label: '保持偶数' },
      ],
    },
  },
  {
    type: 'select',
    field: 'panelPageRule',
    label: '分页规则',
    props: {
      emptyValues: [null, undefined],
      options: [
        { value: '', label: '默认' },
        { value: 'none', label: '不分页' },
      ],
    },
  },
  {
    type: 'select',
    field: 'paperNumberDisabled',
    label: '显示页码',
    props: {
      options: [
        { value: false, label: '显示' },
        { value: true, label: '隐藏' },
      ],
    },
  },
  {
    type: 'select',
    field: 'paperNumberContinue',
    label: '页码续排',
    props: {
      options: [
        { value: true, label: '续排' },
        { value: false, label: '重排' },
      ],
    },
  },
  {
    type: 'input',
    field: 'paperNumberFormat',
    label: '页码格式',
    props: { placeholder: `\${paperNo}-\${paperCount}` },
  },
  {
    type: 'select',
    field: 'fontFamily',
    label: '默认字体',
    props: {
      emptyValues: [null, undefined],
      options: [
        { value: '', label: '默认' },
        { value: 'SimSun', label: '宋体' },
        { value: 'Microsoft YaHei', label: '微软雅黑' },
      ],
    },
  },
  ...[
    ['leftOffset', '左偏移 (pt)'],
    ['topOffset', '顶偏移 (pt)'],
  ].map(([field, label]) => ({
    type: 'input-number',
    field,
    label,
    props: { precision: 2, controls: false },
  })),
  ...[
    ['paperHeader', '页眉线 (pt)'],
    ['paperFooter', '页脚线 (pt)'],
    ['firstPaperFooter', '首页页脚'],
    ['evenPaperFooter', '偶数页脚'],
    ['oddPaperFooter', '奇数页脚'],
    ['lastPaperFooter', '末页页脚'],
  ].map(([field, label]) => ({
    type: 'input-number',
    field,
    label,
    props: {
      min: field === 'paperHeader' ? undefined : 0,
      precision: 2,
      controls: false,
      placeholder: field.endsWith('PaperFooter') ? '默认页脚 (pt)' : undefined,
    },
  })),
  {
    type: 'select',
    field: 'orient',
    label: '打印方向',
    props: {
      emptyValues: [null, undefined],
      options: [
        { value: '', label: '默认' },
        { value: 1, label: '纵向' },
        { value: 2, label: '横向' },
      ],
    },
  },
  { type: 'title', field: 'watermarkTitle', label: '水印功能' },
  { type: 'input', field: 'watermarkContent', label: '水印内容' },
  { type: 'color', field: 'watermarkColor', label: '字体颜色' },
  {
    type: 'slider',
    field: 'watermarkFontSize',
    label: '字号 (px)',
    props: { min: 10, max: 80, step: 1 },
  },
  {
    type: 'slider',
    field: 'watermarkRotate',
    label: '旋转角度',
    props: { min: 0, max: 180, step: 1 },
  },
  {
    type: 'slider',
    field: 'watermarkWidth',
    label: '水平密度',
    props: { min: 100, max: 800, step: 1 },
  },
  {
    type: 'slider',
    field: 'watermarkHeight',
    label: '垂直密度',
    props: { min: 100, max: 800, step: 1 },
  },
  { type: 'checkbox', field: 'watermarkTimestamp', label: '水印时间' },
  {
    type: 'select',
    field: 'watermarkFormat',
    label: '时间格式',
    props: {
      emptyValues: [null, undefined],
      options: [
        { value: '', label: '默认 (YYYY-MM-DD HH:mm)' },
        ...[
          'YYYY-MM-DD HH:mm:ss',
          'YYYY-MM-DD HH:mm',
          'YYYY-MM-DD HH',
          'YYYY-MM-DD',
          'YYYY-MMMM',
          'YYYY-MM',
          'YYYY',
        ].map(value => ({ label: value, value })),
      ],
    },
  },
  { type: 'title', field: 'layoutTitle', label: '排列填充纸张' },
  {
    type: 'select',
    field: 'layoutType',
    label: '排列方式',
    props: {
      options: [
        { value: 'column', label: '纵向' },
        { value: 'row', label: '横向' },
      ],
    },
  },
  {
    type: 'input-number',
    field: 'layoutRowGap',
    label: '垂直间距 mm',
    props: { min: 0, precision: 0, controls: false },
  },
  {
    type: 'input-number',
    field: 'layoutColumnGap',
    label: '水平间距 mm',
    props: { min: 0, precision: 0, controls: false },
  },
]
watch(
  () => JSON.stringify(props.paper),
  (value) => {
    const paper = JSON.parse(value)
    form.value = {
      name: String(paper.name ?? ''),
      panelPaperRule: paper.panelPaperRule ?? '',
      panelPageRule: paper.panelPageRule ?? '',
      paperNumberDisabled: Boolean(paper.paperNumberDisabled),
      paperNumberContinue: paper.paperNumberContinue ?? true,
      paperNumberFormat: paper.paperNumberFormat ?? '',
      fontFamily: paper.fontFamily ?? '',
      leftOffset: paper.leftOffset,
      topOffset: paper.topOffset,
      paperHeader: paper.paperHeader,
      paperFooter: paper.paperFooter,
      firstPaperFooter: paper.firstPaperFooter,
      evenPaperFooter: paper.evenPaperFooter,
      oddPaperFooter: paper.oddPaperFooter,
      lastPaperFooter: paper.lastPaperFooter,
      orient: paper.orient ?? '',
      watermarkContent: paper.watermarkOptions?.content ?? '',
      watermarkColor:
        paper.watermarkOptions?.fillStyle ?? 'rgba(184, 184, 184, 0.3)',
      watermarkFontSize: parseFloat(paper.watermarkOptions?.fontSize ?? '14px'),
      watermarkRotate: paper.watermarkOptions?.rotate ?? 25,
      watermarkWidth: paper.watermarkOptions?.width ?? 200,
      watermarkHeight: paper.watermarkOptions?.height ?? 200,
      watermarkTimestamp: paper.watermarkOptions?.timestamp ?? false,
      watermarkFormat: paper.watermarkOptions?.format ?? 'YYYY-MM-DD HH:mm',
      layoutType: paper.panelLayoutOptions?.layoutType ?? 'column',
      layoutRowGap: paper.panelLayoutOptions?.layoutRowGap ?? 0,
      layoutColumnGap: paper.panelLayoutOptions?.layoutColumnGap ?? 0,
    }
  },
  { immediate: true },
)
function apply() {
  const {
    watermarkContent,
    watermarkColor,
    watermarkFontSize,
    watermarkRotate,
    watermarkWidth,
    watermarkHeight,
    watermarkTimestamp,
    watermarkFormat,
    layoutType,
    layoutRowGap,
    layoutColumnGap,
    ...paper
  } = form.value
  emit('apply', {
    ...paper,
    orient: paper.orient === '' ? undefined : paper.orient,
    watermarkOptions: {
      ...props.paper.watermarkOptions,
      content: watermarkContent,
      fillStyle: watermarkColor,
      fontSize: `${watermarkFontSize}px`,
      rotate: watermarkRotate,
      width: watermarkWidth,
      height: watermarkHeight,
      timestamp: watermarkTimestamp,
      format: watermarkFormat || 'YYYY-MM-DD HH:mm',
    },
    panelLayoutOptions: {
      ...props.paper.panelLayoutOptions,
      layoutType,
      layoutRowGap,
      layoutColumnGap,
    },
  })
}
</script>

<template>
  <ElForm
    :model="form"
    label-position="left"
    label-width="88px"
    size="small"
    @submit.prevent="apply"
  >
    <template
      v-for="{ type, field, label, props: options } in columns"
      :key="field"
    >
      <h2 v-if="type === 'title'" class="option-title">
        {{ label }}
      </h2>
      <ElFormItem v-else :label="label" :prop="field">
        <ElInput
          v-if="type === 'color'"
          v-model="form.watermarkColor"
          aria-label="水印字体颜色"
        >
          <template #suffix>
            <ElColorPicker
              v-model="form.watermarkColor"
              size="small"
              show-alpha
              color-format="rgb"
              aria-label="选择水印字体颜色"
            />
          </template>
        </ElInput>
        <ElCheckbox
          v-else-if="type === 'checkbox'"
          v-model="form.watermarkTimestamp"
        />
        <component
          :is="controls[type]"
          v-else
          v-model="form[field]"
          v-bind="options"
          style="width: 100%"
        />
      </ElFormItem>
    </template>
    <ElButton native-type="submit">
      应用页面设置
    </ElButton>
  </ElForm>
</template>

<style scoped>
.option-title {
  margin: 16px 0 8px;
  font-size: 13px;
}
.el-slider {
  margin-inline: 8px;
}
</style>
