import assert from 'node:assert/strict'
import { it } from 'vitest'
import { reactive } from 'vue'
import { createElement } from '../src/print-designer/core/elementFactory.js'
import { getElementPropertyCapability, validateElementProperty } from '../src/print-designer/core/propertyCapabilities.js'
import { buildTableInsertOverrides, TABLE_INSERT_MODES } from '../src/print-designer/core/tableInsertBuilder.js'
import { normalizeTableColumns } from '../src/print-designer/core/tableModel.js'
import { createLocalRuntimeDataDraftRepository } from '../src/print-designer/template/runtimeDataDraftRepository.js'
import { createBlankTemplateDocument, serializeTemplateDocument, validateTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { createLocalTemplateRepository } from '../src/print-designer/template/templateRepository.js'
import { isRecord } from '../src/print-designer/types.js'
import { MemoryStorage, required } from './testUtils.js'

it('new elements reserve business data for table line-item presets only', () => {
  const text = createElement('text')
  const barcode = createElement('barcode')
  const table = createElement('table')
  const labels = createElement('multiLabel')
  assert.equal(text.content, '')
  assert.equal(barcode.content, '')
  assert.equal(table.props.sampleData?.length, 26)
  assert.equal(table.props.footerData?.length, 3)
  assert.deepEqual(normalizeTableColumns(table.props.columns).map(column => column.key), ['id', 'name', 'qty', 'price', 'total'])
  assert.equal('customScript' in table.props, false)
  assert.deepEqual(table.props.transform, {})
  assert.equal(labels.props.dataVariable, '')
  assert.deepEqual(labels.props.sampleData, [])
})
it('sample table insertion always uses the fixed five-column, 26-row preset', () => {
  const sample = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.SAMPLE })
  assert.deepEqual(normalizeTableColumns(sample.props.columns).map(column => column.key), ['id', 'name', 'qty', 'price', 'total'])
  assert.equal(sample.props.sampleData.length, 26)
  assert.equal(sample.props.footerData.length, 3)
  assert.equal(sample.editorHints.rowCount, 26)
})
it('custom table insert keeps editable column and row dimensions without sample data', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM, columnCount: 3, rowCount: 4 })
  assert.deepEqual(normalizeTableColumns(custom.props.columns).map(column => column.key), ['field1', 'field2', 'field3'])
  assert.deepEqual(custom.props.sampleData, [])
  assert.deepEqual(custom.props.footerData, [])
  assert.equal(custom.props.showHeader, false)
  assert.equal(custom.props.showFooter, false)
  assert.equal(custom.props.rowHeight, 13)
  assert.equal(custom.editorHints.rowCount, 4)
  assert.equal(custom.width, 120)
})
it('custom table dimensions normalize to positive integers', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM, columnCount: 0, rowCount: -3 })
  assert.equal(normalizeTableColumns(custom.props.columns).length, 1)
  assert.equal(custom.editorHints.rowCount, 1)
})
it('default custom table is a five by ten editable blank grid', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM })
  assert.deepEqual(normalizeTableColumns(custom.props.columns).map(column => column.key), ['field1', 'field2', 'field3', 'field4', 'field5'])
  assert.equal(custom.editorHints.rowCount, 10)
  assert.equal(custom.props.showHeader, false)
  assert.equal(custom.props.showFooter, false)
  assert.equal(custom.props.rowHeight, 13)
  assert.equal(custom.width, 180)
  assert.equal(custom.height, 130)
})
it('empty table column configurations serialize as valid templates', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM })
  const document = createBlankTemplateDocument({
    pages: [{ id: 'page-1', title: 'Page 1', elements: [createElement('table', { id: 'blank-table', pageId: 'page-1', ...custom, props: { ...custom.props, columns: [] } })] }],
  })
  const serialized = serializeTemplateDocument(document)
  assert.equal(serialized.valid, true, JSON.stringify(serialized.issues))
  assert.deepEqual(required(serialized.document, 'Expected serialized template document.').pages[0]?.elements[0]?.props.columns, [])
  assert.deepEqual(required(serialized.document, 'Expected serialized template document.').pages[0]?.elements[0]?.props.sampleData, [])
  assert.equal(JSON.stringify(serialized.document).includes('__pd_empty_'), false)
})
it('custom editable columns serialize without injecting structural rows', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM, columnCount: 3, rowCount: 4 })
  const document = createBlankTemplateDocument({
    pages: [{ id: 'page-1', title: 'Page 1', elements: [createElement('table', { id: 'custom-table', pageId: 'page-1', ...custom })] }],
  })
  const serialized = serializeTemplateDocument(document)
  const table = required(required(serialized.document, 'Expected serialized template document.').pages[0]?.elements[0], 'Expected serialized custom table.')
  assert.deepEqual(normalizeTableColumns(table.props.columns).map(column => column.key), ['field1', 'field2', 'field3'])
  assert.deepEqual(table.props.sampleData, [])
  assert.equal(table.editorHints?.rowCount, 4)
})
it('normalizes canonical table data into the safe editable cell model', () => {
  const result = serializeTemplateDocument({
    schemaVersion: 2,
    pages: [{
      id: 'page-1',
      elements: [{
        id: 'table-1',
        type: 'table',
        props: {
          columns: [{ key: 'amount', title: 'Amount' }],
          sampleData: [{ amount: { value: 3, rowSpan: 2, style: { backgroundColor: '#ffffff', customCss: 'blocked' } } }],
          rowHeights: { body: { 0: 9, bad: 20 }, footer: { 1: 7 } },
        },
      }],
    }],
  })
  const document = required(result.document, `Expected normalized template document: ${JSON.stringify(result.issues)}`)
  const table = required(document.pages[0]?.elements[0], 'Expected normalized table element.')
  assert.equal(normalizeTableColumns(table.props.columns)[0]?.key, 'amount')
  const sampleRow = required(table.props.sampleData?.[0], 'Expected normalized sample row.')
  assert.ok(isRecord(sampleRow))
  const amount = sampleRow.amount
  assert.ok(isRecord(amount))
  assert.equal(amount.value, 3)
  assert.deepEqual(amount.style, { backgroundColor: '#ffffff' })
  assert.deepEqual(table.props.rowHeights, { body: { 0: 9 }, footer: { 1: 7 } })
})
it('template serialization strips editor-only page state', () => {
  const template = createBlankTemplateDocument({
    pages: [{ id: 'page-1', title: 'Page 1', isCurrent: true, elements: [{ ...createElement('text'), selected: true }] }],
  })
  const result = serializeTemplateDocument(template)
  assert.equal(result.valid, true)
  const document = required(result.document, 'Expected serialized template document.')
  const page = required(document.pages[0], 'Expected serialized page.')
  assert.equal(document.schemaVersion, 2)
  assert.deepEqual(page.groups, [])
  assert.equal('isCurrent' in page, false)
  assert.equal('selected' in required(page.elements[0], 'Expected serialized element.'), false)
})
it('local repository persists normalized templates', async () => {
  const storage = new MemoryStorage()
  const repository = createLocalTemplateRepository({ storage })
  const document = createBlankTemplateDocument({ meta: { name: 'Invoice' } })
  const saved = await repository.save(document)
  assert.equal((await repository.list()).length, 1)
  assert.deepEqual(await repository.get(saved.id), saved)
  assert.equal(validateTemplateDocument(saved).valid, true)
})
it('local repository deletes saved templates and clears only its own collection', async () => {
  const storage = new MemoryStorage()
  const repository = createLocalTemplateRepository({ storage, key: 'release-test-templates' })
  const first = await repository.save(createBlankTemplateDocument({ meta: { name: 'First' } }))
  const second = await repository.save(createBlankTemplateDocument({ meta: { name: 'Second' } }))
  storage.setItem('unrelated-preference', 'preserve-me')
  assert.equal(await repository.delete(first.id), true)
  assert.equal(await repository.delete(first.id), false)
  assert.deepEqual((await repository.list()).map(template => template.id), [second.id])
  assert.ok(repository.clear)
  await repository.clear()
  assert.deepEqual(await repository.list(), [])
  assert.equal(storage.getItem('unrelated-preference'), 'preserve-me')
})
it('local repository rejects unsupported records when they are read', async () => {
  const storage = new MemoryStorage()
  const repository = createLocalTemplateRepository({ storage, key: 'unsupported-read-templates' })
  const unsupported = { schemaVersion: 1, id: 'unsupported-record', meta: { name: 'Unsupported record', unit: 'mm' }, pages: [{ id: 'page-1', elements: [] }] }
  storage.setItem('unsupported-read-templates', JSON.stringify({ 'unsupported-record': unsupported }))
  await assert.rejects(() => repository.get('unsupported-record'), /Stored template validation failed/)
})
it('rejects unsupported template formats instead of converting them', () => {
  const result = validateTemplateDocument({
    schemaVersion: 1,
    id: 'unsupported-format',
    pages: [{ id: 'page-1', elements: [{ ...createElement('text'), id: 'text-1' }] }],
  })
  assert.equal(result.valid, false)
  assert.equal(result.document, null)
  assert.match(required(result.issues[0], 'Expected schema issue.').message, /模板格式不受支持/)
})
it('requires an exact numeric format marker', () => {
  const document = createBlankTemplateDocument()
  const result = validateTemplateDocument({ ...document, schemaVersion: '2' })
  assert.equal(result.valid, false)
  assert.equal(result.document, null)
})
it('allows at most one auto-paginated table on each design page', () => {
  const document = createBlankTemplateDocument({
    pages: [{ id: 'page-1', title: 'Page 1', elements: [
      createElement('table', { id: 'table-a', pageId: 'page-1', props: { autoPaginate: true } }),
      createElement('table', { id: 'table-b', pageId: 'page-1', props: { autoPaginate: true } }),
    ], groups: [] }],
  })
  const result = validateTemplateDocument(document)
  assert.equal(result.valid, false)
  assert.ok(result.issues.some(issue => issue.message.includes('只能有一个自动分页表格')))
})
it('rejects removed field aliases even when the format marker is current', () => {
  const result = validateTemplateDocument({
    schemaVersion: 2,
    pageSettings: { pageWidthMm: 210 },
    pages: [{
      id: 'page-1',
      elements: [{ id: 'table-1', type: 'table', left: 10, props: { headers: [{ field: 'sku', header: 'SKU' }] }, style: {} }],
    }],
  })
  assert.equal(result.valid, false)
  assert.ok(result.issues.some(issue => issue.path === 'pageSettings.pageWidthMm'))
  assert.ok(result.issues.some(issue => issue.path.endsWith('.left')))
  assert.ok(result.issues.some(issue => issue.path.endsWith('.props.headers')))
})
it('normalizes same-page groups and reports invalid group constraints', () => {
  const first = { ...createElement('text'), id: 'text-1' }
  const second = { ...createElement('text'), id: 'text-2' }
  const valid = serializeTemplateDocument({
    schemaVersion: 2,
    id: 'grouped',
    pages: [{ id: 'page-1', elements: [first, second], groups: [{ id: 'group-1', name: 'Address', elementIds: ['text-1', 'text-2'] }] }],
  })
  const invalid = validateTemplateDocument({
    ...required(valid.document, 'Expected valid grouped document.'),
    pages: [{ ...required(valid.document?.pages[0], 'Expected valid grouped page.'), groups: [{ id: 'group-1', elementIds: ['text-1', 'text-1'] }] }],
  })
  assert.equal(valid.valid, true)
  assert.deepEqual(required(valid.document?.pages[0]?.groups[0], 'Expected normalized group.').elementIds, ['text-1', 'text-2'])
  assert.equal(invalid.valid, false)
  assert.ok(invalid.issues.some(issue => issue.path.endsWith('groups[0].elementIds')))
})
it('runtime data drafts are isolated per template and never enter template JSON', async () => {
  const storage = new MemoryStorage()
  const drafts = createLocalRuntimeDataDraftRepository({ storage, key: 'test-runtime-drafts' })
  const document = createBlankTemplateDocument({ id: 'template-a' })
  await drafts.save('template-a', { customer: { name: 'Ada' } })
  await drafts.save('template-b', { customer: { name: 'Grace' } })
  assert.deepEqual(await drafts.get('template-a'), { customer: { name: 'Ada' } })
  assert.deepEqual(await drafts.get('template-b'), { customer: { name: 'Grace' } })
  assert.equal(JSON.stringify(serializeTemplateDocument(document).document).includes('Ada'), false)
  assert.equal(await drafts.delete('template-a'), true)
  assert.equal(await drafts.get('template-a'), null)
})
it('local repository surfaces corrupt browser storage', async () => {
  const storage = new MemoryStorage()
  storage.setItem('print-template-studio:default:templates', 'not-json')
  const repository = createLocalTemplateRepository({ storage })
  await assert.rejects(() => repository.list(), /Unable to read local template storage/)
})
it('rejects a non-millimetre document unit', () => {
  const result = validateTemplateDocument({
    schemaVersion: 2,
    meta: { name: 'Legacy pixels', unit: 'px' },
    pages: [{ id: 'page-1', elements: [] }],
  })
  assert.equal(result.valid, false)
  assert.ok(result.issues.some(issue => issue.path === 'meta.unit' && issue.severity === 'error'))
})
it('reports bounded invalid values without serializing invalid output', () => {
  const template = createBlankTemplateDocument()
  required(template.pages[0], 'Expected blank template page.').elements = [{ ...createElement('barcode'), width: 9, props: { format: 'NOT-A-CODE' } }]
  const result = validateTemplateDocument(template)
  assert.equal(result.valid, false)
  assert.ok(result.issues.some(issue => issue.path.endsWith('width')))
  assert.ok(result.issues.some(issue => issue.path.endsWith('props.format')))
})
it('property capability registry declares runtime-backed type-specific fields', () => {
  assert.equal(getElementPropertyCapability('image', 'style', 'objectFit')?.runtimeEffect, 'image')
  assert.match(required(validateElementProperty('qrcode', 'props', 'eccLevel', 'invalid'), 'Expected invalid eccLevel message.'), /eccLevel/)
  assert.equal(validateElementProperty('table', 'props', 'transform', { type: 'sort', by: 'sku' }), null)
})
it('reports unsupported reactive elements without throwing clone errors', () => {
  const template = reactive(createBlankTemplateDocument({
    pages: [{ id: 'page-1', title: 'Page 1', elements: [{ id: 'unsupported', type: 'unsupported', props: {}, style: {} }] }],
  }))
  const result = validateTemplateDocument(template)
  assert.equal(result.valid, false)
  assert.match(required(result.issues.find(issue => issue.path.endsWith('.type')), 'Expected unsupported element issue.').message, /不支持的元素类型/)
})
