<script setup>
import { ArrowDown, ArrowRight } from '@element-plus/icons-vue'
import { ElButton, ElEmpty, ElInput } from 'element-plus'
import { computed, shallowRef } from 'vue'

const props = defineProps({
  printData: { type: Object, required: true },
  dragType: { type: String, required: true },
  fields: { type: Array, default: () => [] },
  selectable: Boolean,
  selectedField: { type: String, default: '' },
})
const emit = defineEmits(['choose'])
const search = shallowRef('')
const expanded = shallowRef(new Set())
const query = computed(() => search.value.trim().toLowerCase())

function visibleFields(data, parent = '', depth = 0) {
  return Object.entries(data).flatMap(([key, value], entryIndex) => {
    const path = parent ? `${parent}.${key}` : key
    const type = Array.isArray(value)
      ? 'array'
      : value === null
        ? 'null'
        : typeof value
    const expandable
      = (type === 'object' || type === 'array') && Object.keys(value).length > 0
    const open
      = expandable && (Boolean(query.value) || expanded.value.has(path))
    const children = open ? visibleFields(value, path, depth + 1) : []
    if (
      query.value
      && !path.toLowerCase().includes(query.value)
      && !children.length
    ) {
      return []
    }
    const id = `${parent}:${entryIndex}:${key}`
    return [{ id, path, key, type, depth, expandable, open }, ...children]
  })
}

const fieldList = computed(() => {
  if (!props.fields.length)
    return visibleFields(props.printData)
  return props.fields.flatMap(({ key, label, type, children }) => {
    const matches
      = label.includes(query.value) || key.toLowerCase().includes(query.value)
    const open
      = !props.selectable && children && (query.value || expanded.value.has(key))
    const rows = open
      ? children
          .filter(
            child =>
              matches
              || child.label.includes(query.value)
              || child.key.toLowerCase().includes(query.value),
          )
          .map(child => ({
            id: `${key}.${child.key}`,
            path: `${key}.${child.key}`,
            key: child.label,
            type: child.type,
            depth: 1,
            readOnly: true,
          }))
      : []
    if (!matches && !rows.length)
      return []
    return [
      {
        id: key,
        path: key,
        key: label,
        type: type === 'array' ? '明细' : type,
        depth: 0,
        expandable: !props.selectable && !!children,
        open: !!open,
      },
      ...rows,
    ]
  })
})

function toggleField(path) {
  const next = new Set(expanded.value)
  if (next.has(path))
    next.delete(path)
  else next.add(path)
  expanded.value = next
}

function dragField(event, path) {
  if (!event.dataTransfer)
    return
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData(props.dragType, path)
}
</script>

<template>
  <ElInput
    v-model="search"
    size="small"
    clearable
    aria-label="搜索字段"
    placeholder="搜索字段..."
  />
  <ElEmpty
    v-if="!fieldList.length"
    :description="query ? '没有匹配字段' : '暂无预览字段'"
    :image-size="48"
  />
  <ul v-else class="field-list">
    <li
      v-for="field in fieldList"
      :key="field.id"
      :style="{ paddingInlineStart: `${field.depth * 12}px` }"
    >
      <ElButton
        v-if="field.expandable"
        text
        :icon="field.open ? ArrowDown : ArrowRight"
        :aria-label="`${field.open ? '折叠' : '展开'} ${field.path}`"
        :aria-expanded="field.open"
        :disabled="Boolean(query)"
        @click="toggleField(field.path)"
      />
      <component
        :is="selectable ? 'button' : 'div'"
        class="field-name"
        :class="{
          'field-choice': selectable,
          'is-selected': selectable && selectedField === field.path,
        }"
        :type="selectable ? 'button' : undefined"
        :aria-pressed="selectable ? selectedField === field.path : undefined"
        :draggable="!field.readOnly"
        :title="field.path"
        @dragstart="dragField($event, field.path)"
        @click="selectable && emit('choose', field.path)"
      >
        <span>{{ field.key }}</span>
        <small>{{ field.type }}</small>
      </component>
    </li>
  </ul>
</template>

<style scoped>
.field-list {
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}
.field-list li {
  display: flex;
  align-items: center;
  min-height: 25px;
}
.field-list :deep(.el-button) {
  width: 18px;
  height: 22px;
  padding: 0;
}
.field-name {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  padding: 4px 5px;
  border-radius: var(--el-border-radius-base);
  gap: 5px;
  font-size: 12px;
  cursor: grab;
}
.field-name:hover {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.field-choice {
  border: 0;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}
.field-choice.is-selected {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.field-name span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.field-name small {
  flex: none;
  color: inherit;
}
</style>
