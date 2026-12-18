<script setup>
import { ArrowDown, ArrowUp, Close } from '@element-plus/icons-vue'
import { ElButton } from 'element-plus'
import { shallowRef, useId, useTemplateRef } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  anchor: { type: String, default: 'left' },
})
defineEmits(['close'])
const collapsed = shallowRef(false)
const panel = useTemplateRef('panel')
const width = shallowRef()
const height = shallowRef()
const resizing = shallowRef(false)
const position = shallowRef(null)
const moving = shallowRef(false)
const contentId = useId()
let resize
let move

function moveTo(left, top) {
  const bounds = panel.value.getBoundingClientRect()
  const area = panel.value.parentElement.getBoundingClientRect()
  position.value = {
    left: Math.max(0, Math.min(area.width - bounds.width, left)),
    top: Math.max(0, Math.min(area.height - bounds.height, top)),
  }
}

function startMove(event) {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button'))
    return
  const bounds = panel.value.getBoundingClientRect()
  const area = panel.value.parentElement.getBoundingClientRect()
  move = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    left: bounds.left - area.left,
    top: bounds.top - area.top,
  }
  event.preventDefault()
  event.currentTarget.setPointerCapture(event.pointerId)
  moving.value = true
}

function moveWithPointer(event) {
  if (move?.pointerId !== event.pointerId)
    return
  moveTo(move.left + event.clientX - move.x, move.top + event.clientY - move.y)
}

function endMove(event) {
  if (move?.pointerId !== event.pointerId)
    return
  move = undefined
  moving.value = false
}

function moveWithKey(event) {
  if (event.target !== event.currentTarget)
    return
  const direction = {
    ArrowLeft: [-10, 0],
    ArrowRight: [10, 0],
    ArrowUp: [0, -10],
    ArrowDown: [0, 10],
  }[event.key]
  if (!direction)
    return
  event.preventDefault()
  const bounds = panel.value.getBoundingClientRect()
  const area = panel.value.parentElement.getBoundingClientRect()
  moveTo(
    bounds.left - area.left + direction[0],
    bounds.top - area.top + direction[1],
  )
}

function startResize(event, axis) {
  if (event.button !== 0 || !event.isPrimary)
    return
  const { width, height, left, right, top }
    = panel.value.getBoundingClientRect()
  const area = panel.value.parentElement.getBoundingClientRect()
  resize = {
    pointerId: event.pointerId,
    axis,
    x: event.clientX,
    y: event.clientY,
    width,
    height,
    maxWidth: Math.min(
      area.width / 2,
      props.anchor === 'right' ? right - area.left : area.right - left,
    ),
    maxHeight: area.bottom - top,
  }
  event.preventDefault()
  event.currentTarget.setPointerCapture(event.pointerId)
  resizing.value = true
}

function moveResize(event) {
  if (resize?.pointerId !== event.pointerId)
    return
  if (resize.axis === 'width') {
    const diff
      = (event.clientX - resize.x) * (props.anchor === 'right' ? -1 : 1)
    width.value = Math.min(resize.maxWidth, Math.max(160, resize.width + diff))
  }
  else {
    height.value = Math.min(
      resize.maxHeight,
      Math.max(80, resize.height + event.clientY - resize.y),
    )
  }
}

function endResize(event) {
  if (resize?.pointerId !== event.pointerId)
    return
  resize = undefined
  resizing.value = false
}
</script>

<template>
  <section
    ref="panel"
    class="workspace-panel"
    :class="{ collapsed, resizing, moving }"
    :aria-label="title"
    :style="{
      '--panel-user-width': width ? `${width}px` : undefined,
      '--panel-user-height': height ? `${height}px` : undefined,
      'left': position ? `${position.left}px` : undefined,
      'top': position ? `${position.top}px` : undefined,
      'right': position ? 'auto' : undefined,
    }"
    @pointermove="moveResize"
    @lostpointercapture="endResize"
  >
    <header
      class="panel-header"
      tabindex="0"
      :aria-label="`移动${title}，方向键调整位置`"
      @pointerdown="startMove"
      @pointermove="moveWithPointer"
      @lostpointercapture="endMove"
      @keydown="moveWithKey"
    >
      <h2>{{ title }}</h2>
      <div class="panel-actions">
        <slot name="actions" />
        <ElButton
          text
          :icon="collapsed ? ArrowDown : ArrowUp"
          :aria-label="`${collapsed ? '展开' : '折叠'}${title}`"
          :aria-expanded="!collapsed"
          :aria-controls="contentId"
          @click="collapsed = !collapsed"
        />
        <ElButton
          text
          :icon="Close"
          :aria-label="`关闭${title}`"
          @click="$emit('close')"
        />
      </div>
    </header>
    <div v-show="!collapsed" :id="contentId" class="panel-content">
      <slot />
    </div>
    <div
      v-if="!collapsed"
      class="panel-resize width"
      :class="anchor"
      aria-hidden="true"
      @pointerdown="startResize($event, 'width')"
    />
    <div
      v-if="!collapsed"
      class="panel-resize height"
      aria-hidden="true"
      @pointerdown="startResize($event, 'height')"
    />
  </section>
</template>

<style scoped>
.workspace-panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  background: var(--el-bg-color);
  box-shadow: 0 2px 7px rgb(31 50 76 / 9%);
}
.workspace-panel.collapsed {
  height: min-content;
  min-height: 0;
}
.workspace-panel.resizing,
.workspace-panel.moving {
  z-index: 3;
}
.workspace-panel.moving .panel-header {
  cursor: grabbing;
}
.panel-resize {
  position: absolute;
  z-index: 1;
  touch-action: none;
}
.panel-resize:hover {
  background-color: var(--el-color-primary-light-5);
}
.panel-resize.width {
  inset: 26px 0 3px auto;
  width: 3px;
  cursor: ew-resize;
}
.panel-resize.width.right {
  inset-inline: 0 auto;
}
.panel-resize.height {
  inset: auto 0 0;
  height: 3px;
  cursor: ns-resize;
}
@media (width < 720px) {
  .panel-resize {
    display: none;
  }
}
.panel-actions {
  display: flex;
}
.panel-actions :deep(.el-button + .el-button) {
  margin: 0;
}
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 36px;
  min-height: 36px;
  padding-inline: 12px 5px;
  border-bottom: 1px solid var(--el-border-color);
  background: #fafcfd;
  color: var(--el-text-color-primary);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.panel-header h2 {
  margin: 0;
  color: inherit;
  font-size: 13px;
  font-weight: 600;
}
.panel-header :deep(.el-button) {
  height: 24px;
  width: 24px;
  padding: 0;
  color: var(--el-text-color-regular);
}
.panel-content {
  min-block-size: 0;
  overflow: auto;
  flex: 1;
  padding: 10px;
  scrollbar-width: thin;
  scrollbar-color: #ced9e3 transparent;
}
</style>
