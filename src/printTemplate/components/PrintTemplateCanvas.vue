<script setup>
import { Close, Plus, ZoomIn, ZoomOut } from '@element-plus/icons-vue'
import { ElButton, ElOption, ElSelect } from 'element-plus'
import {
  computed,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import PrintTemplateRulers from './PrintTemplateRulers.vue'
import PrintTemplateSelectionTools from './PrintTemplateSelectionTools.vue'

const props = defineProps({
  hostId: { type: String, required: true },
  ready: Boolean,
  pages: { type: Array, required: true },
  currentPage: { type: Number, required: true },
  paper: { type: Object, default: undefined },
  selectionCount: { type: Number, required: true },
  zoom: { type: Number, required: true },
  measurePaper: { type: Function, required: true },
  measureSelection: { type: Function, required: true },
  selectionOptions: { type: Object, required: true },
  overviewTarget: { type: Object, default: null },
})
const emit = defineEmits([
  'select-page',
  'add-page',
  'remove-page',
  'zoom',
  'contextmenu',
  'element-dragover',
  'element-drop',
  'visible-paper',
  'selection-command',
  'selection-option',
  'canvas-shortcut',
])
const stage = useTemplateRef('stage')
const pageList = useTemplateRef('pageList')
const rulerGeometry = shallowRef(null)
const selectionPosition = shallowRef(null)
const editingGesture = shallowRef(false)
let resizeObserver
let frame

function measure() {
  if (frame !== undefined)
    return
  frame = requestAnimationFrame(() => {
    frame = undefined
    const paper = props.ready ? props.measurePaper() : null
    if (!paper?.bounds.width || !paper.bounds.height)
      return
    const viewport = stage.value.getBoundingClientRect()
    const workspace = stage.value.parentElement.getBoundingClientRect()
    const right = viewport.left + stage.value.clientWidth
    const bottom = viewport.top + stage.value.clientHeight
    const selected = props.selectionCount ? props.measureSelection() : null
    if (
      selected
      && selected.right > viewport.left
      && selected.left < right
      && selected.bottom > viewport.top
      && selected.top < bottom
    ) {
      const minX = viewport.left + 4
      const left = Math.max(minX, selected.left)
      const placeBelow = selected.top < viewport.top + 34
      selectionPosition.value = {
        left: left - workspace.left,
        placeBelow,
        toolbarY:
          Math.max(
            viewport.top + 4,
            placeBelow ? selected.bottom + 4 : selected.top - 5,
          ) - workspace.top,
        dimensionsY:
          selected.bottom + (placeBelow ? 32 : 6) < bottom - 17
            ? selected.bottom - workspace.top + (placeBelow ? 32 : 6)
            : null,
        size: selected.size,
      }
    }
    else {
      selectionPosition.value = null
    }
    rulerGeometry.value = {
      left: paper.originX - viewport.left,
      top: paper.originY - viewport.top,
      width: stage.value.clientWidth,
      height: stage.value.clientHeight,
      pixelsPerMillimeter: paper.pixelsPerMillimeter,
      selection: selected && {
        left: selected.left - viewport.left,
        top: selected.top - viewport.top,
        width: selected.right - selected.left,
        height: selected.bottom - selected.top,
      },
    }
    const { bounds } = paper
    const left = Math.max(viewport.left, bounds.left)
    const top = Math.max(viewport.top, bounds.top)
    const width = Math.min(right, bounds.right) - left
    const height = Math.min(bottom, bounds.bottom) - top
    emit(
      'visible-paper',
      width > 0 && height > 0
        ? {
            left: (left - bounds.left) / bounds.width,
            top: (top - bounds.top) / bounds.height,
            width: width / bounds.width,
            height: height / bounds.height,
          }
        : null,
    )
  })
}

onMounted(() => {
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(stage.value)
  window.addEventListener('pointerup', endEditingGesture)
  window.addEventListener('pointercancel', endEditingGesture)
  measure()
})
watch(
  () => props.overviewTarget,
  (target) => {
    if (!target || !props.ready)
      return
    const { bounds } = props.measurePaper()
    const viewport = stage.value.getBoundingClientRect()
    stage.value.scrollTo({
      left:
        stage.value.scrollLeft
        + bounds.left
        - viewport.left
        + target.x * bounds.width
        - stage.value.clientWidth / 2,
      top:
        stage.value.scrollTop
        + bounds.top
        - viewport.top
        + target.y * bounds.height
        - stage.value.clientHeight / 2,
    })
  },
)
function endEditingGesture() {
  if (!editingGesture.value)
    return
  editingGesture.value = false
  measure()
}
watch(
  () => [
    props.paper,
    props.currentPage,
    props.zoom,
    props.ready,
    props.selectionCount,
  ],
  measure,
  { flush: 'post' },
)
watch(
  () => [props.currentPage, props.pages.length],
  () => {
    const list = pageList.value
    const current = list?.querySelector('[aria-current="page"]')
    if (!current)
      return
    const viewport = list.getBoundingClientRect()
    const tab = current.parentElement.getBoundingClientRect()
    if (tab.left < viewport.left)
      list.scrollLeft += tab.left - viewport.left
    else if (tab.right > viewport.right)
      list.scrollLeft += tab.right - viewport.right
  },
  { flush: 'post' },
)
onBeforeUnmount(() => {
  window.removeEventListener('pointerup', endEditingGesture)
  window.removeEventListener('pointercancel', endEditingGesture)
  resizeObserver?.disconnect()
  if (frame !== undefined)
    cancelAnimationFrame(frame)
})
const zoomLevels = [0.5, 0.75, 1, 1.25, 1.5, 2]
const zoomIndex = computed(() => zoomLevels.indexOf(props.zoom))
const paperStyle = computed(
  () =>
    props.paper && {
      '--designer-paper-width': `${props.paper.width * props.zoom}mm`,
      '--designer-paper-height': `${props.paper.height * props.zoom}mm`,
    },
)
</script>

<template>
  <main class="designer-workspace" aria-label="模板画布">
    <div class="designer-viewport">
      <PrintTemplateRulers :geometry="rulerGeometry" />
      <div
        ref="stage"
        class="designer-stage"
        tabindex="0"
        aria-label="纸张滚动区域"
        @scroll.passive="measure"
        @keydown.capture="emit('canvas-shortcut', $event)"
      >
        <div class="designer-paper-space" :style="paperStyle">
          <div
            :id="hostId"
            class="designer-canvas"
            @pointerdown="editingGesture = true"
            @contextmenu="emit('contextmenu', $event)"
            @dragover="emit('element-dragover', $event)"
            @drop="emit('element-drop', $event)"
          />
        </div>
      </div>
      <PrintTemplateSelectionTools
        v-if="selectionPosition && !editingGesture && ready"
        :position="selectionPosition"
        :options="selectionOptions"
        @command="emit('selection-command', $event)"
        @option="(name, value) => emit('selection-option', name, value)"
      />
      <div class="designer-canvas-controls">
        <div class="zoom-actions">
          <ElButton
            size="small"
            :icon="ZoomOut"
            title="缩小"
            aria-label="缩小"
            :disabled="!ready || zoomIndex === 0"
            @click="emit('zoom', zoomLevels[zoomIndex - 1])"
          />
          <ElSelect
            :model-value="zoom"
            size="small"
            :disabled="!ready"
            aria-label="画布缩放"
            class="designer-zoom"
            @change="emit('zoom', $event)"
          >
            <ElOption
              v-for="scale in zoomLevels"
              :key="scale"
              :value="scale"
              :label="`${scale * 100}%`"
            />
          </ElSelect>
          <ElButton
            size="small"
            :icon="ZoomIn"
            title="放大"
            aria-label="放大"
            :disabled="!ready || zoomIndex === zoomLevels.length - 1"
            @click="emit('zoom', zoomLevels[zoomIndex + 1])"
          />
        </div>
        <div class="designer-page-bar">
          <div
            ref="pageList"
            class="designer-pages"
            role="group"
            aria-label="页面"
          >
            <div
              v-for="(page, index) in pages"
              :key="index"
              class="page-tab"
              :class="{ current: index === currentPage }"
            >
              <button
                class="designer-page"
                type="button"
                :disabled="!ready"
                :aria-current="index === currentPage ? 'page' : undefined"
                @click="emit('select-page', index)"
              >
                {{ page }}
              </button>
              <ElButton
                v-if="pages.length > 1"
                text
                :icon="Close"
                :disabled="!ready"
                :aria-label="`删除${page}`"
                @click="emit('remove-page', index)"
              />
            </div>
          </div>
          <ElButton
            size="small"
            :icon="Plus"
            :disabled="!ready"
            aria-label="加页"
            title="加页"
            @click="emit('add-page')"
          />
        </div>
      </div>
    </div>
    <div class="designer-status" role="status">
      <span v-if="paper">{{ paper.paperType }} {{ paper.width }} × {{ paper.height }} mm</span>
      <span v-if="selectionCount">已选 {{ selectionCount }} 个元素</span>
    </div>
  </main>
</template>

<style scoped>
.designer-workspace {
  --designer-ruler-size: 24px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}
.designer-stage {
  position: absolute;
  inset: var(--designer-ruler-size) 0 0 var(--designer-ruler-size);
  overflow: auto;
  background: var(--el-bg-color-page);
}
.designer-viewport {
  position: relative;
  flex: 1;
  min-height: 0;
}
.designer-paper-space {
  box-sizing: content-box;
  min-width: max(100% - 554px, var(--designer-paper-width, 0px));
  padding: 65px 290px 28px 264px;
}
.designer-canvas {
  position: relative;
  /* hiprint.update 会重新写入宿主的内联宽高。滚动区按设计缩放后的纸张占位。 */
  width: var(--designer-paper-width, max-content) !important;
  height: var(--designer-paper-height, auto) !important;
  margin-inline: auto;
}
.designer-canvas :deep(.hipanel-disable) {
  top: 0;
  visibility: hidden;
  pointer-events: none;
}
.designer-canvas :deep(.hiprint_rul_wrapper) {
  display: none;
}
.designer-canvas :deep(.hiprint-printPaper.design) {
  transform-origin: 0 0 !important;
  background-color: #fff;
  box-shadow: 0 2px 12px rgb(0 0 0 / 12%);
}
/* Keep the native table drag handle outside the first column. */
.designer-canvas :deep(.hiprint-printElement-table-handle) {
  width: 14px;
  height: 24px;
  transform: translateX(-100%);
  background: radial-gradient(circle, #658499 1px, transparent 1.3px) center / 5px 5px #e4ebef;
  border-radius: 3px 0 0 3px;
  cursor: move;
}
.designer-canvas :deep(.hiprint-printElement-table[data-designer-selected]) {
  outline: 1px solid var(--el-color-primary);
}
.designer-viewport:has(.selection-overlay) .designer-canvas :deep(.size-box),
.designer-viewport:has(.selection-overlay) .designer-canvas :deep(.del-btn) {
  visibility: hidden;
}
.designer-canvas-controls {
  position: absolute;
  z-index: 2;
  inset: calc(var(--designer-ruler-size) + 8px) auto auto 255px;
  max-width: calc(100% - 554px);
  display: flex;
  align-items: center;
  gap: 8px;
}
.designer-page-bar,
.zoom-actions {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 4px;
  padding: 3px 5px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 2px;
  background: var(--el-bg-color);
  box-shadow: 0 3px 10px rgb(12 36 74 / 10%);
}
.zoom-actions {
  flex: none;
}
.zoom-actions :deep(.el-button) {
  width: 24px;
  margin: 0;
  padding-inline: 0;
}
.designer-pages {
  display: flex;
  gap: 4px;
  min-width: 0;
  overflow: auto;
}
.designer-page-bar > .el-button {
  flex: none;
}
.designer-page {
  max-width: 150px;
  padding: 4px 6px;
  border: 0;
  background: transparent;
  color: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.page-tab {
  display: flex;
  flex: none;
  align-items: center;
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-regular);
}
.page-tab :deep(.el-button) {
  margin: 0;
  height: 22px;
  padding: 0 4px;
}
.page-tab.current,
.page-tab:hover {
  border-color: var(--el-color-primary-light-7);
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}
.designer-status {
  display: flex;
  align-items: center;
  min-height: 20px;
  gap: 12px;
  padding-inline: 12px;
  border-top: 1px solid var(--el-border-color-light);
  background: var(--el-bg-color);
  color: var(--el-text-color-regular);
  font-size: 12px;
}
.designer-zoom {
  width: 62px;
}
.designer-zoom :deep(.el-select__wrapper) {
  gap: 2px;
  padding-inline: 4px;
}
@media (width < 720px) {
  .designer-paper-space {
    min-width: max(100% - 36px, var(--designer-paper-width, 0px));
    padding-inline: 18px;
  }
  .designer-canvas-controls {
    inset-inline-start: calc(var(--designer-ruler-size) + 8px);
    max-width: calc(100% - var(--designer-ruler-size) - 16px);
  }
}
</style>
