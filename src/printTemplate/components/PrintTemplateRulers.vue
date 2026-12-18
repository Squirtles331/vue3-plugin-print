<script setup>
import { computed } from 'vue'

const props = defineProps({
  geometry: { type: Object, default: null },
})

function ticks(origin, length, pixelsPerMillimeter) {
  if (!length || !pixelsPerMillimeter)
    return []
  const step
    = [1, 2, 5, 10].find(value => pixelsPerMillimeter * value >= 3) || 10
  const first = Math.ceil(-origin / pixelsPerMillimeter / step) * step
  const last = Math.floor((length - origin) / pixelsPerMillimeter)
  const result = []
  for (let value = first; value <= last; value += step) {
    result.push({
      value,
      position: origin + value * pixelsPerMillimeter,
      major: value % 10 === 0,
    })
  }
  return result
}
const horizontal = computed(() =>
  ticks(
    props.geometry?.left,
    props.geometry?.width,
    props.geometry?.pixelsPerMillimeter,
  ),
)
const vertical = computed(() =>
  ticks(
    props.geometry?.top,
    props.geometry?.height,
    props.geometry?.pixelsPerMillimeter,
  ),
)
</script>

<template>
  <div class="ruler-corner" title="毫米" aria-hidden="true">
    mm
  </div>
  <div class="ruler horizontal" aria-label="水平标尺（毫米）">
    <span
      v-if="geometry?.selection"
      class="selection-range"
      aria-hidden="true"
      :style="{
        left: `${geometry.selection.left}px`,
        width: `${geometry.selection.width}px`,
      }"
    />
    <span
      v-for="tick in horizontal"
      :key="tick.value"
      class="tick"
      :class="{ major: tick.major }"
      :style="{ left: `${tick.position}px` }"
    >
      <span v-if="tick.major">{{ tick.value }}</span>
    </span>
  </div>
  <div class="ruler vertical" aria-label="垂直标尺（毫米）">
    <span
      v-if="geometry?.selection"
      class="selection-range"
      aria-hidden="true"
      :style="{
        top: `${geometry.selection.top}px`,
        height: `${geometry.selection.height}px`,
      }"
    />
    <span
      v-for="tick in vertical"
      :key="tick.value"
      class="tick"
      :class="{ major: tick.major }"
      :style="{ top: `${tick.position}px` }"
    >
      <span v-if="tick.major">{{ tick.value }}</span>
    </span>
  </div>
</template>

<style scoped>
.ruler,
.ruler-corner {
  position: absolute;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-regular);
  font:
    10px/1 ui-monospace,
    monospace;
}
.ruler-corner {
  inset: 0 auto auto 0;
  display: grid;
  place-items: center;
  width: var(--designer-ruler-size);
  height: var(--designer-ruler-size);
  border: 1px solid var(--el-border-color);
}
.horizontal {
  inset: 0 0 auto var(--designer-ruler-size);
  height: var(--designer-ruler-size);
  border-bottom: 1px solid var(--el-border-color);
}
.vertical {
  inset: var(--designer-ruler-size) auto 0 0;
  width: var(--designer-ruler-size);
  border-right: 1px solid var(--el-border-color);
}
.tick {
  position: absolute;
}
.selection-range {
  position: absolute;
  background: var(--el-color-primary-light-7);
}
.horizontal .selection-range {
  inset-block: 0;
  border-inline: 1px solid var(--el-color-primary);
}
.vertical .selection-range {
  inset-inline: 0;
  border-block: 1px solid var(--el-color-primary);
}
.horizontal .tick {
  bottom: 0;
  width: 1px;
  height: 4px;
  background: var(--el-border-color-dark);
}
.vertical .tick {
  right: 0;
  width: 4px;
  height: 1px;
  background: var(--el-border-color-dark);
}
.horizontal .major {
  height: 8px;
  background: var(--el-text-color-secondary);
}
.vertical .major {
  width: 8px;
  background: var(--el-text-color-secondary);
}
.horizontal .tick span {
  position: absolute;
  bottom: 9px;
  left: 2px;
}
.vertical .tick span {
  position: absolute;
  right: 9px;
  top: 2px;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
}
</style>
