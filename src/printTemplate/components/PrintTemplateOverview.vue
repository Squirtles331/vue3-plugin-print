<script setup>
import { computed, useTemplateRef } from 'vue'

const props = defineProps({
  paper: { type: Object, default: undefined },
  visiblePaper: { type: Object, default: null },
  pageName: { type: String, default: '' },
})
const emit = defineEmits(['navigate'])
const overview = useTemplateRef('overview')
let pointerId

const miniature = computed(() => {
  const { width, height, printElements } = props.paper || {}
  if (!width || !height)
    return null
  // 模板元素使用 pt，纸张尺寸使用 mm。
  const points = 72 / 25.4
  return {
    width: width * points,
    height: height * points,
    scale: Math.min(
      (0.2 * 96) / 72,
      204 / (width * points),
      158 / (height * points),
    ),
    elements: (printElements || []).map(
      ({ options = {}, printElementType = {} }) => ({
        x: Number(options.left) || 0,
        y: Number(options.top) || 0,
        width: Math.max(1, Number(options.width) || 0),
        height: Math.max(1, Number(options.height) || 0),
        fill: ['rect', 'oval', 'hline', 'vline'].includes(printElementType.type)
          ? 'none'
          : 'var(--el-color-primary-light-5)',
        stroke: ['rect', 'oval', 'hline', 'vline'].includes(
          printElementType.type,
        )
          ? 'var(--el-color-primary)'
          : 'none',
        style: {
          transform: `rotate(${Number(options.transform) || 0}deg)`,
          transformOrigin: 'center',
          transformBox: 'fill-box',
        },
      }),
    ),
  }
})

function navigateAtPointer(event) {
  const bounds = overview.value.getBoundingClientRect()
  emit('navigate', {
    x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
  })
}

function startNavigate(event) {
  if (!event.isPrimary || event.button !== 0)
    return
  pointerId = event.pointerId
  event.currentTarget.setPointerCapture(pointerId)
  navigateAtPointer(event)
}

function navigateWithKey(event) {
  const direction = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[event.key]
  if (!direction)
    return
  event.preventDefault()
  const { left, top, width, height } = props.visiblePaper ?? {
    left: 0,
    top: 0,
    width: 0.5,
    height: 0.5,
  }
  emit('navigate', {
    x: Math.max(0, Math.min(1, left + width / 2 + direction[0] * 0.15)),
    y: Math.max(0, Math.min(1, top + height / 2 + direction[1] * 0.15)),
  })
}
</script>

<template>
  <figure v-if="miniature" class="page-overview">
    <div
      class="overview-navigator"
      role="group"
      aria-label="画布导航，可用方向键移动"
      tabindex="0"
      @pointerdown="startNavigate"
      @pointermove="pointerId === $event.pointerId && navigateAtPointer($event)"
      @lostpointercapture="pointerId = undefined"
      @keydown="navigateWithKey"
    >
      <svg
        ref="overview"
        :viewBox="`0 0 ${miniature.width} ${miniature.height}`"
        :width="miniature.width * miniature.scale"
        :height="miniature.height * miniature.scale"
        role="img"
        :aria-label="`${pageName}及纸张可视范围`"
      >
        <rect width="100%" height="100%" fill="var(--el-color-white)" />
        <rect
          v-for="(element, index) in miniature.elements"
          :key="index"
          v-bind="element"
        />
        <rect
          v-if="visiblePaper"
          :x="visiblePaper.left * miniature.width"
          :y="visiblePaper.top * miniature.height"
          :width="visiblePaper.width * miniature.width"
          :height="visiblePaper.height * miniature.height"
          fill="transparent"
          stroke="var(--el-color-primary)"
          stroke-width="1"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </div>
  </figure>
</template>

<style scoped>
.page-overview {
  display: grid;
  justify-items: center;
  gap: 6px;
  margin: 0;
  padding: 0;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.page-overview svg {
  display: block;
  max-width: 100%;
  height: auto;
}
.overview-navigator {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 160px;
  max-width: 100%;
  cursor: pointer;
  touch-action: none;
}
</style>
