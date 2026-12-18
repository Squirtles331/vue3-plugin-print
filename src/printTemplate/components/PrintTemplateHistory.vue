<script setup>
import { Clock } from '@element-plus/icons-vue'
import { ElIcon } from 'element-plus'
import { useTemplateRef, watch } from 'vue'

const props = defineProps({
  entries: { type: Array, required: true },
  position: { type: Number, required: true },
})
defineEmits(['restore'])
const list = useTemplateRef('list')
watch(
  () => [props.position, props.entries.length],
  () =>
    list.value
      ?.querySelector('[aria-current="step"]')
      ?.scrollIntoView({ block: 'nearest' }),
  { flush: 'post' },
)
</script>

<template>
  <div class="history-position" role="status" aria-label="当前历史位置">
    {{ entries.length ? position + 1 : 0 }} / {{ entries.length }} / 50
  </div>
  <ol ref="list" class="history-list">
    <li v-for="(entry, index) in entries" :key="entry.id">
      <button
        type="button"
        :aria-current="index === position ? 'step' : undefined"
        @click="$emit('restore', index)"
      >
        <ElIcon aria-hidden="true">
          <Clock />
        </ElIcon>
        <span>{{ entry.type }}</span>
      </button>
    </li>
  </ol>
</template>

<style scoped>
.history-position {
  padding: 0 5px 6px;
  border-bottom: 1px solid var(--el-border-color-light);
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.history-list {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}
.history-list button {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  padding: 7px 5px;
  border: 0;
  border-radius: var(--el-border-radius-base);
  background: transparent;
  color: var(--el-text-color-primary);
  text-align: start;
  cursor: pointer;
}
.history-list button:hover,
.history-list button[aria-current] {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
</style>
