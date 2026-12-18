<script setup>
import {
  ChatLineSquare,
  Document,
  FullScreen,
  Grid,
  Minus,
  MoreFilled,
  Picture,
  Postcard,
  Rank,
  Tickets,
} from '@element-plus/icons-vue'
import { ElIcon } from 'element-plus'

const props = defineProps({
  dragType: { type: String, required: true },
  ready: Boolean,
  shortcuts: Boolean,
  managed: Boolean,
})
const emit = defineEmits(['add'])
const groups = [
  {
    label: '常规',
    items: [
      ['text', '文本', Tickets],
      ['image', '图片', Picture],
      ['longText', '长文', Document],
      ['table', '表格', Grid],
      ['customText', '自定义文本', ChatLineSquare],
      ['html', 'HTML', Postcard],
      ['emptyTable', '空白表格', Grid],
    ],
  },
  {
    label: '条码',
    items: [
      ['barcode', '条形码', MoreFilled],
      ['qrcode', '二维码', Grid],
    ],
  },
  {
    label: '辅助',
    items: [
      ['hline', '横线', Minus],
      ['vline', '竖线', Minus],
      ['rect', '矩形', FullScreen],
      ['oval', '椭圆', Rank],
    ],
  },
]
const shortcutGroup = {
  label: '常用元素',
  items: [
    groups[0].items[0],
    groups[0].items[1],
    groups[1].items[1],
    groups[1].items[0],
    groups[0].items[2],
    groups[0].items[3],
    groups[0].items[5],
  ],
}

function startDrag(event, type) {
  if (!props.ready || !event.dataTransfer) {
    event.preventDefault()
    return
  }
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData(props.dragType, `defaultModule.${type}`)
}
</script>

<template>
  <div class="element-panel" :class="{ 'element-shortcuts': shortcuts }">
    <section
      v-for="group in shortcuts ? [shortcutGroup] : groups"
      :key="group.label"
      class="element-group"
      :aria-label="group.label"
    >
      <h3 v-if="!shortcuts">
        {{ group.label }}
      </h3>
      <div class="element-grid">
        <button
          v-for="[type, label, icon] in group.items"
          v-show="!managed || type !== 'html'"
          :key="type"
          class="element-tile"
          type="button"
          :data-element="type"
          :draggable="ready"
          :disabled="!ready"
          :title="`拖入${label}`"
          @dragstart="startDrag($event, type)"
          @click="ready && emit('add', `defaultModule.${type}`)"
        >
          <ElIcon aria-hidden="true">
            <component :is="icon" />
          </ElIcon>
          {{ label }}
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.element-group + .element-group {
  margin-top: 12px;
}
.element-panel h3 {
  margin: 0 0 6px;
  color: var(--el-text-color-regular);
  font-size: 12px;
  font-weight: 500;
}
.element-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.element-tile {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 34px;
  padding: 3px 2px;
  white-space: nowrap;
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  background: var(--el-bg-color);
  color: var(--el-text-color-regular);
  font-family: inherit;
  font-size: 12px;
  cursor: grab;
  user-select: none;
}
.element-tile:disabled {
  color: var(--el-text-color-disabled);
  cursor: not-allowed;
}
.element-tile[draggable="true"]:hover {
  border-color: var(--el-color-primary);
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.element-tile[draggable="true"]:active {
  cursor: grabbing;
}
.element-tile .el-icon {
  pointer-events: none;
}
.element-tile[data-element="vline"] .el-icon {
  transform: rotate(90deg);
}
.element-shortcuts .element-grid {
  display: flex;
  gap: 0;
}
.element-shortcuts .element-tile {
  flex-direction: column;
  justify-content: center;
  min-width: 52px;
  min-height: 44px;
  padding: 2px 4px;
  gap: 4px;
  border-color: transparent;
  background: transparent;
  color: inherit;
  line-height: 1.1;
  font-size: 12px;
}
.element-shortcuts .element-tile:disabled {
  opacity: 0.65;
}
.element-shortcuts .element-tile[draggable="true"]:hover {
  border-color: rgb(255 255 255 / 65%);
  background: rgb(255 255 255 / 16%);
}
.element-shortcuts .el-icon {
  font-size: 19px;
}
.element-panel:not(.element-shortcuts) .element-tile .el-icon {
  font-size: 15px;
  color: var(--el-color-primary);
}
@media (width < 420px) {
  .element-grid {
    grid-template-columns: 1fr;
  }
}
</style>
