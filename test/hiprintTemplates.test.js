import { expect, it } from 'vitest'
import { checkBusinessTemplate, tableColumnsForField } from '../src/printTemplate/businessTemplate.js'
import { PRINT_TEMPLATE_EXAMPLES } from '../src/printTemplate/examples.js'
import {
  readLocalTemplates,
  removeLocalTemplate,
  saveLocalTemplate,
} from '../src/printTemplate/localTemplateStore.js'
import { parseTemplateFile } from '../src/printTemplate/templateFile.js'
import { makeEmptyTemplate, normalizeTemplate, parseSavedTemplate } from '../src/printTemplate/templateModel.js'

function withElements(...printElements) {
  return { panels: [{ paperType: 'A4', printElements }] }
}

it('only tolerant initialization falls back to a fresh A4 template', () => {
  for (const input of ['{', null, { elements: [] }, { panels: [] }, { panels: [{}, null] }]) {
    expect(() => parseSavedTemplate(input)).toThrow()
    expect(normalizeTemplate(input)).toEqual(makeEmptyTemplate())
  }
  const empty = makeEmptyTemplate()
  empty.panels[0].paperType = 'A5'
  expect(makeEmptyTemplate().panels[0].paperType).toBe('A4')
})

it('file import supports registered and inline elements and checks every panel', () => {
  const template = withElements(
    { tid: 'defaultModule.text', options: { title: '名称' } },
    { printElementType: { type: 'image' }, options: { width: 32 } },
  )
  expect(parseTemplateFile(JSON.stringify(template))).toEqual(template)
  expect(normalizeTemplate(JSON.stringify(template))).toEqual(template)
  for (const printElements of [null, {}, [null], [[]], [{}], [{ tid: 'defaultModule.text', options: [] }]]) {
    expect(() => parseTemplateFile({ panels: [...template.panels, { printElements }] }))
      .toThrow(/元素格式/)
  }
})

it.each(PRINT_TEMPLATE_EXAMPLES)('example $id round-trips as editable hiprint JSON', (example) => {
  const { template, printData } = example.create()
  expect(parseTemplateFile(JSON.stringify(template))).toEqual(template)
  if (example.fields)
    expect(checkBusinessTemplate(template, example.fields)).toEqual(template)
  template.panels.length = 0
  printData.modified = true
  const fresh = example.create()
  expect(fresh.template.panels.length).toBeGreaterThan(0)
  expect(fresh.printData.modified).toBeUndefined()
})

const fields = [
  { key: 'order', type: 'string' },
  {
    key: 'items',
    type: 'array',
    children: [
      { key: 'sku', label: '商品', type: 'string' },
      { key: 'quantity', label: '数量', type: 'decimal' },
    ],
  },
]

it('business table binding keeps numeric alignment and validates the detail schema', () => {
  const columns = tableColumnsForField(fields[1], 200)
  expect(columns[0]).toMatchObject([
    { field: 'sku', title: '商品', align: 'left', width: 100 },
    { field: 'quantity', title: '数量', align: 'right', width: 100 },
  ])
  const table = { printElementType: { type: 'table' }, options: { field: 'items', columns } }
  const document = withElements({ tid: 'defaultModule.text', options: { field: 'order' } }, table)
  expect(checkBusinessTemplate(document, fields)).toEqual(document)
  columns[0][0].field = 'unknown'
  expect(() => checkBusinessTemplate(document, fields)).toThrow(/明细列.*unknown/)
  table.options.field = 'order'
  expect(() => checkBusinessTemplate(document, fields)).toThrow(/绑定字段.*order/)
})

it('managed templates reject markup, nested formatter hooks, and HTML elements', () => {
  for (const element of [
    { tid: 'defaultModule.text', options: { title: '<b>name</b>' } },
    { tid: 'defaultModule.table', options: { columns: [[{ formatter: 'custom' }]] } },
    { printElementType: { type: 'html' } },
    { tid: 'defaultModule.html', printElementType: { type: 'text' } },
  ]) {
    expect(() => checkBusinessTemplate(withElements(element), fields)).toThrow(/HTML/)
  }
})

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

const entry = {
  id: '1',
  name: '订单',
  updatedAt: '2026-01-01T00:00:00.000Z',
  template: makeEmptyTemplate(),
  printData: { order: 'SO001', items: [{ sku: 'A', quantity: 0 }] },
}

it('browser storage upserts by ID and isolates hosts with different keys', () => {
  const storage = createMemoryStorage()
  expect(readLocalTemplates(storage)).toEqual([])
  saveLocalTemplate(entry, storage)
  expect(readLocalTemplates(storage, 'vue3-plugin-print.hiprint.v1')).toEqual([entry])
  saveLocalTemplate(entry, storage, 'warehouse')
  const updated = { ...entry, name: '入库单' }
  saveLocalTemplate({ ...updated, template: JSON.stringify(entry.template) }, storage, 'warehouse')
  expect(readLocalTemplates(storage, 'warehouse')).toEqual([updated])
  removeLocalTemplate(entry.id, storage, 'warehouse')
  expect(readLocalTemplates(storage, 'warehouse')).toEqual([])
  expect(readLocalTemplates(storage)).toEqual([entry])
})

it('invalid entries and existing corrupt storage never overwrite saved content', () => {
  const storage = createMemoryStorage()
  saveLocalTemplate(entry, storage)
  expect(() => saveLocalTemplate({ ...entry, printData: [] }, storage)).toThrow(/记录格式/)
  expect(() => saveLocalTemplate({ ...entry, template: '{}' }, storage)).toThrow(/打印面板/)
  expect(readLocalTemplates(storage)).toEqual([entry])
  storage.setItem('broken', '{')
  expect(() => saveLocalTemplate(entry, storage, 'broken')).toThrow(/无法读取/)
  expect(() => removeLocalTemplate(entry.id, storage, 'broken')).toThrow(/无法读取/)
  expect(storage.getItem('broken')).toBe('{')
})
