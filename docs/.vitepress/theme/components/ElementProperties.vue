<script setup lang="ts">
import type { InspectorField } from '../../../../src/print-designer/core/elementInspectorSchemas'
import type { PrintElementType, TemplateElement } from '../../../../src/print-designer/types'
import { computed } from 'vue'
import { createElement } from '../../../../src/print-designer/core/elementFactory'
import { getElementDefinition } from '../../../../src/print-designer/core/elementRegistry'

const props = defineProps<{ type: PrintElementType }>()

interface PropertyRow {
  key: string
  label: string
  location: string
  type: string
  defaultValue: string
}

function readDefault(element: TemplateElement, field: InspectorField): unknown {
  if (field.source === 'style')
    return element.style[field.key]
  if (field.source === 'props')
    return element.props[field.key]
  return element[field.key]
}

function fieldType(field: InspectorField): string {
  if (field.options?.length)
    return field.options.map(option => JSON.stringify(option.value)).join(' | ')
  if (field.control === 'switch')
    return 'boolean'
  if (field.control === 'number')
    return 'number'
  if (field.control === 'code' || field.control.includes('table') || field.control === 'multi-label-items')
    return 'JSON'
  if (field.control === 'actions' || field.control === 'buttons')
    return '操作'
  return 'string'
}

function formatDefault(value: unknown): string {
  if (value === undefined || value === '')
    return '—'
  if (typeof value === 'string')
    return value
  return JSON.stringify(value)
}

const rows = computed<PropertyRow[]>(() => {
  const definition = getElementDefinition(props.type)
  if (!definition)
    return []
  const element = createElement(props.type, { pageId: 'docs-page' })
  const seen = new Set<string>()
  return definition.inspectorSchema.tabs.flatMap(tab => tab.sections.flatMap(section => section.fields))
    .filter((field) => {
      const identity = `${field.source}:${field.key}`
      if (seen.has(identity))
        return false
      seen.add(identity)
      return true
    })
    .map(field => ({
      key: field.key,
      label: field.label,
      location: field.source === 'root' ? '元素' : field.source === 'style' ? '样式' : '属性',
      type: fieldType(field),
      defaultValue: formatDefault(readDefault(element, field)),
    }))
})
</script>

<template>
  <div class="element-properties">
    <table>
      <thead>
        <tr>
          <th>界面名称</th>
          <th>字段</th>
          <th>位置</th>
          <th>类型或可选值</th>
          <th>默认值</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="`${row.location}:${row.key}`">
          <td>{{ row.label }}</td>
          <td><code>{{ row.key }}</code></td>
          <td>{{ row.location }}</td>
          <td><code>{{ row.type }}</code></td>
          <td><code>{{ row.defaultValue }}</code></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
