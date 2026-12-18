<script setup>
import {
  ElButton,
  ElDialog,
  ElInput,
  ElSpace,
  ElTable,
  ElTableColumn,
} from 'element-plus'
import { computed, shallowRef } from 'vue'

const props = defineProps({ templates: { type: Array, required: true } })
defineEmits(['load', 'remove'])
const visible = defineModel({ type: Boolean, default: false })
const search = shallowRef('')
const filteredTemplates = computed(() =>
  props.templates.filter(entry =>
    entry.name.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)
</script>

<template>
  <ElDialog
    v-model="visible"
    title="本地模板"
    width="min(640px, calc(100vw - 24px))"
    append-to-body
    destroy-on-close
    @closed="search = ''"
  >
    <ElInput
      v-model="search"
      placeholder="搜索模板"
      aria-label="搜索本地模板"
      clearable
    />
    <ElTable
      :data="filteredTemplates"
      row-key="id"
      max-height="55dvh"
      :empty-text="search.trim() ? '没有匹配模板' : '暂无本地模板'"
    >
      <ElTableColumn
        prop="name"
        label="模板名称"
        min-width="140"
        show-overflow-tooltip
      />
      <ElTableColumn label="保存时间" width="180">
        <template #default="{ row }">
          {{ new Date(row.updatedAt).toLocaleString() }}
        </template>
      </ElTableColumn>
      <ElTableColumn label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <ElSpace :size="8">
            <ElButton type="primary" link @click="$emit('load', row)">
              打开
            </ElButton>
            <ElButton type="danger" link @click="$emit('remove', row)">
              删除
            </ElButton>
          </ElSpace>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElDialog>
</template>
