<script setup>
import {
  Delete,
  Document,
  FullScreen,
  Grid,
  Lock,
  Minus,
  MoreFilled,
  Picture,
  Postcard,
  Rank,
  Tickets,
} from '@element-plus/icons-vue'
import { ElButton, ElEmpty, ElIcon } from 'element-plus'

defineProps({
  elements: { type: Array, required: true },
  selection: { type: Array, required: true },
})
defineEmits(['inspect', 'delete'])
const icons = {
  text: Tickets,
  longText: Document,
  image: Picture,
  table: Grid,
  html: Postcard,
  barcode: MoreFilled,
  qrcode: Grid,
  hline: Minus,
  vline: Minus,
  rect: FullScreen,
  oval: Rank,
}
</script>

<template>
  <ElEmpty
    v-if="!elements.length"
    description="当前页暂无元素"
    :image-size="48"
  />
  <ul v-else class="structure-list">
    <li v-for="element in elements" :key="element.id">
      <button
        type="button"
        :aria-current="selection.includes(element.id) ? 'true' : undefined"
        :title="element.label"
        @click="$emit('inspect', element.id)"
      >
        <ElIcon
          aria-hidden="true"
          :class="{ vertical: element.type === 'vline' }"
        >
          <component :is="icons[element.type] || Document" />
        </ElIcon>
        <span>{{ element.label }}</span>
        <ElIcon v-if="element.locked" aria-label="已锁定移动">
          <Lock />
        </ElIcon>
      </button>
      <ElButton
        text
        :icon="Delete"
        :aria-label="`删除${element.label}`"
        @click="$emit('delete', element.id)"
      />
    </li>
  </ul>
</template>

<style scoped>
.structure-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.structure-list li {
  display: flex;
  align-items: center;
}
.structure-list button:first-child {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 1;
  min-width: 0;
  padding: 7px;
  text-align: start;
  border: 0;
  border-radius: 4px;
  color: var(--el-text-color-primary);
  background: transparent;
  cursor: pointer;
}
.structure-list button:first-child span:not(.el-icon) {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.structure-list .vertical {
  transform: rotate(90deg);
}
.structure-list button:first-child:hover,
.structure-list button[aria-current] {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
</style>
