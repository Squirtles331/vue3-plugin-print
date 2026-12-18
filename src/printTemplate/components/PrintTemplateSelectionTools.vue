<script setup>
import {
  ArrowDown,
  ArrowUp,
  CopyDocument,
  DCaret,
  Delete,
  DocumentCopy,
  Lock,
  Postcard,
  RefreshRight,
  Setting,
  Sort,
  Tickets,
  Unlock,
} from '@element-plus/icons-vue'
import { ElButton, ElColorPicker, ElDropdown, ElDropdownItem, ElDropdownMenu, ElInputNumber, ElPopover, ElSlider } from 'element-plus'
import { computed } from 'vue'
import {
  TEXT_ALIGNMENTS as textAlignments,
  VERTICAL_ALIGNMENTS as verticalAlignments,
} from '../constants'

const props = defineProps({
  position: { type: Object, required: true },
  options: { type: Object, required: true },
})
const emit = defineEmits(['option', 'command'])
const fontSize = computed(() => Number(props.options.fontSize))
const bold = computed(
  () =>
    ['bold', 'bolder'].includes(props.options.fontWeight)
    || Number(props.options.fontWeight) >= 700,
)
const layer = computed(() => Number(props.options.zIndex ?? 0))
const rotation = computed(() => Number(props.options.transform ?? 0))
const smallerFont = computed(() =>
  Math.max(6, (Math.ceil(fontSize.value / 0.75) - 1) * 0.75),
)
const largerFont = computed(() =>
  Math.min(21.75, (Math.floor(fontSize.value / 0.75) + 1) * 0.75),
)
const colorControls = [
  { key: 'color', label: '字体颜色' },
  { key: 'backgroundColor', label: '背景颜色' },
]
const toolsWidth = computed(() => {
  const optionalButtons = [
    'fontWeight',
    'textAlign',
    'textContentVerticalAlign',
    'color',
    'backgroundColor',
    'fontFamily',
    'zIndex',
    'transform',
    'draggable',
  ].filter(option => option in props.options).length
  return (4 + optionalButtons + (fontSize.value > 0 ? 2 : 0)) * 27 + 2
})
const dimensions = computed(() => {
  if (!props.position.size)
    return ''
  const { width, height } = props.position.size
  if (!Number.isFinite(width) || !Number.isFinite(height))
    return ''
  return `${((width * 25.4) / 72).toFixed(1)} × ${((height * 25.4) / 72).toFixed(1)} mm`
})
</script>

<template>
  <div class="selection-overlay">
    <div
      class="selection-tools"
      role="group"
      aria-label="选中元素工具"
      :class="{ 'tools-below': position.placeBelow }"
      :style="{
        'top': `${position.toolbarY}px`,
        '--selection-left': `${position.left}px`,
        '--tools-width': `${toolsWidth}px`,
      }"
    >
      <ElButton
        v-if="fontSize > 0"
        text
        size="small"
        aria-label="减小字号"
        title="减小字号"
        :disabled="fontSize <= 6"
        @click="emit('option', 'fontSize', smallerFont)"
      >
        A−
      </ElButton>
      <ElButton
        v-if="fontSize > 0"
        text
        size="small"
        aria-label="增大字号"
        title="增大字号"
        :disabled="fontSize >= 21.75"
        @click="emit('option', 'fontSize', largerFont)"
      >
        A+
      </ElButton>
      <ElButton
        v-if="'fontWeight' in options"
        text
        size="small"
        aria-label="加粗"
        title="加粗"
        :aria-pressed="bold"
        @click="emit('option', 'fontWeight', bold ? '400' : 'bold')"
      >
        <strong>B</strong>
      </ElButton>
      <ElDropdown
        v-if="'textAlign' in options"
        trigger="click"
        @command="emit('option', 'textAlign', $event)"
      >
        <ElButton
          text
          size="small"
          :icon="Tickets"
          title="内容对齐"
          aria-label="内容对齐"
        />
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem
              v-for="[value, label] in textAlignments"
              :key="value"
              :command="value"
              :disabled="value === options.textAlign"
            >
              {{ label }}
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <ElDropdown
        v-if="'textContentVerticalAlign' in options"
        trigger="click"
        @command="emit('option', 'textContentVerticalAlign', $event)"
      >
        <ElButton
          text
          size="small"
          :icon="DCaret"
          title="内容垂直对齐"
          aria-label="内容垂直对齐"
        />
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem
              v-for="[value, label] in verticalAlignments"
              :key="value"
              :command="value"
              :disabled="value === (options.textContentVerticalAlign ?? '')"
            >
              {{ label }}
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <template v-for="{ key, label } in colorControls" :key="key">
        <ElColorPicker
          v-if="key in options"
          :model-value="options[key] ?? ''"
          :aria-label="label"
          :title="label"
          size="small"
          show-alpha
          color-format="rgb"
          @change="emit('option', key, $event ?? '')"
        />
      </template>
      <ElDropdown
        v-if="'fontFamily' in options"
        trigger="click"
        @command="emit('option', 'fontFamily', $event)"
      >
        <ElButton
          text
          size="small"
          :icon="Postcard"
          title="字体"
          aria-label="字体"
        />
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem command="" :disabled="!options.fontFamily">
              默认字体
            </ElDropdownItem>
            <ElDropdownItem
              v-for="font in options.fontChoices"
              :key="font.value"
              :command="font.value"
              :disabled="font.value === options.fontFamily"
            >
              {{ font.title }}
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <ElDropdown
        v-if="'zIndex' in options"
        trigger="click"
        @command="emit('option', 'zIndex', layer + $event)"
      >
        <ElButton
          text
          size="small"
          :icon="Sort"
          title="元素层级"
          aria-label="元素层级"
        />
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem :command="1" :icon="ArrowUp">
              提高层级
            </ElDropdownItem>
            <ElDropdownItem :command="-1" :icon="ArrowDown">
              降低层级
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <ElPopover
        v-if="'transform' in options"
        trigger="click"
        width="240"
        placement="bottom"
      >
        <template #reference>
          <ElButton
            text
            size="small"
            :icon="RefreshRight"
            title="旋转元素"
            aria-label="旋转元素"
          />
        </template>
        <div class="rotation-control">
          <span>旋转角度</span>
          <ElInputNumber
            :model-value="rotation"
            :min="-180"
            :max="180"
            :precision="0"
            size="small"
            aria-label="元素旋转角度"
            @change="
              Number.isFinite($event) && emit('option', 'transform', $event)
            "
          />
        </div>
        <ElSlider
          :model-value="rotation"
          :min="-180"
          :max="180"
          :step="1"
          aria-label="调整元素旋转角度"
          @change="emit('option', 'transform', $event)"
        />
      </ElPopover>
      <ElButton
        v-if="'draggable' in options"
        text
        size="small"
        :icon="options.draggable ? Unlock : Lock"
        :title="options.draggable ? '锁定移动' : '解锁移动'"
        :aria-label="options.draggable ? '锁定移动' : '解锁移动'"
        :aria-pressed="!options.draggable"
        @click="emit('option', 'draggable', !options.draggable)"
      />
      <ElButton
        text
        size="small"
        :icon="Setting"
        title="编辑属性"
        aria-label="编辑属性"
        @click="emit('command', 'properties')"
      />
      <ElButton
        text
        size="small"
        :icon="DocumentCopy"
        title="克隆"
        aria-label="克隆"
        @click="emit('command', 'duplicate')"
      />
      <ElButton
        text
        size="small"
        :icon="CopyDocument"
        title="复制选中元素"
        aria-label="复制选中元素"
        @click="emit('command', 'copy')"
      />
      <ElButton
        text
        size="small"
        :icon="Delete"
        title="删除选中元素"
        aria-label="删除选中元素"
        @click="emit('command', 'delete')"
      />
    </div>
    <span
      v-if="dimensions && position.dimensionsY !== null"
      class="selection-dimensions"
      :style="{ left: `${position.left}px`, top: `${position.dimensionsY}px` }"
    >{{ dimensions }}</span>
  </div>
</template>

<style scoped>
.selection-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
.selection-tools,
.selection-dimensions {
  position: absolute;
  background: var(--el-bg-color);
  color: var(--el-text-color-regular);
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
  box-shadow: 0 2px 8px var(--el-border-color-light);
}
.selection-tools {
  display: flex;
  width: max-content;
  max-width: calc(100% - 32px);
  inset-inline-start: clamp(
    28px,
    var(--selection-left),
    100% - var(--tools-width) - 4px
  );
  min-height: 26px;
  overflow-x: auto;
  transform: translateY(-100%);
  pointer-events: auto;
  scrollbar-width: none;
}
.selection-tools.tools-below {
  transform: none;
}
.selection-tools > * {
  flex: none;
}
.selection-tools :deep(.el-button) {
  width: 27px;
  padding-inline: 4px;
  margin: 0;
  border-radius: 0;
}
.selection-tools :deep(.el-color-picker) {
  display: grid;
  place-items: center;
  width: 27px;
}
.selection-tools :deep(.el-color-picker__trigger) {
  width: 24px;
  height: 24px;
}
.selection-tools :deep([aria-pressed="true"]) {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.selection-dimensions {
  padding: 1px 5px;
  font-size: 11px;
  white-space: nowrap;
}
.rotation-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
</style>
