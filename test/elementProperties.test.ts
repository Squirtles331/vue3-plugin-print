import type { RuntimeTemplateElement } from '../src/print-designer/types.js'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { it } from 'vitest'
import { createElement } from '../src/print-designer/core/elementFactory.js'
import { validateElementProperty } from '../src/print-designer/core/propertyCapabilities.js'
import { useEditorDocumentStore } from '../src/print-designer/editor/stores/documentStore.js'
import { resolveRuntimeTemplate } from '../src/print-designer/runtime/dataResolver.js'
import { createBlankTemplateDocument, serializeTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { isRecord } from '../src/print-designer/types.js'
import { required } from './testUtils.js'

it('locked elements reject property, order, and delete mutations until explicitly unlocked', () => {
  setActivePinia(createPinia())
  const store = useEditorDocumentStore()
  const element = createElement('text', { id: 'locked-text', pageId: 'page-1', locked: true, content: 'Locked' })
  store.loadTemplateDocument(createBlankTemplateDocument({ pages: [{ id: 'page-1', title: 'Page 1', elements: [element] }] }))
  assert.equal(store.updateObjectProps('locked-text', { content: 'Changed' }), false)
  assert.equal(store.reorderObject('locked-text', 'bringToFront'), false)
  assert.equal(store.removeObject('locked-text'), false)
  assert.equal(store.updateObjectProps('locked-text', { locked: false }), true)
  assert.equal(store.updateObjectProps('locked-text', { content: 'Changed' }), true)
  assert.equal(required(store.objectsById['locked-text']).content, 'Changed')
})
it('all supported data-aware elements resolve runtime values and preserve structural elements', () => {
  const pageId = 'page-1'
  const elements = [
    createElement('text', { id: 'text', pageId, variable: 'text' }),
    createElement('image', { id: 'image', pageId, variable: 'image' }),
    createElement('barcode', { id: 'barcode', pageId, variable: 'code', props: { format: 'CODE128', displayValue: true } }),
    createElement('qrcode', { id: 'qrcode', pageId, variable: 'code', props: { eccLevel: 'H' } }),
    createElement('table', { id: 'table', pageId, props: { columns: [{ key: 'sku', title: 'SKU' }], dataVariable: 'items', transform: { type: 'sort', by: 'sku' }, sampleData: [], footerData: [] } }),
    createElement('multiLabel', { id: 'labels', pageId, props: { rows: 1, cols: 2, dataVariable: 'labels', direction: 'column', sampleData: [] } }),
    createElement('pageNumber', { id: 'page', pageId, props: { format: '1/N' } }),
    createElement('line', { id: 'line', pageId }),
    createElement('rect', { id: 'rect', pageId }),
    createElement('circle', { id: 'circle', pageId }),
  ]
  const document = createBlankTemplateDocument({ pages: [{ id: pageId, title: 'Page 1', elements }] })
  const resolved = resolveRuntimeTemplate(document, { text: 'Hello', image: 'https://example.test/logo.png', code: 'ABC-123', items: [{ sku: 'B' }, { sku: 'A' }], labels: [{ title: 'First' }, { title: 'Second' }] })
  const runtimePage = required(required(resolved.document, 'Expected runtime document.').pages[0], 'Expected runtime page.')
  const byId: Record<string, RuntimeTemplateElement> = Object.fromEntries(runtimePage.elements.map(element => [element.id, element]))
  assert.equal(required(byId.text).runtime.value?.value, 'Hello')
  assert.equal(required(byId.image).runtime.value?.value, 'https://example.test/logo.png')
  assert.equal(required(byId.barcode).runtime.value?.value, 'ABC-123')
  assert.equal(required(byId.qrcode).runtime.value?.value, 'ABC-123')
  assert.deepEqual(required(byId.table).runtime.table?.rows.map(row => isRecord(row) ? row.sku : undefined), ['A', 'B'])
  assert.equal(required(byId.labels).runtime.multiLabel?.rows.length, 2)
  assert.equal(Object.keys(required(byId.line).runtime).length, 0)
  const serialized = serializeTemplateDocument(document)
  assert.equal(serialized.valid, true, JSON.stringify(serialized.issues))
})
it('property capability validation rejects invalid machine-code, binding, table, and label values', () => {
  assert.match(required(validateElementProperty('barcode', 'props', 'format', 'UNKNOWN')), /format/)
  assert.match(required(validateElementProperty('image', 'root', 'variable', 'bad path!')), /binding/)
  assert.equal(validateElementProperty('table', 'props', 'columns', []), null)
  assert.match(required(validateElementProperty('table', 'props', 'columns', {})), /array/)
  assert.match(required(validateElementProperty('multiLabel', 'props', 'rows', 0)), /rows/)
  assert.equal(validateElementProperty('qrcode', 'props', 'eccLevel', 'H'), null)
})
it('unresolved bindings stay explicit and removed table scripts are rejected', () => {
  const pageId = 'page-1'
  const document = createBlankTemplateDocument({
    pages: [{ id: pageId, title: 'Page 1', elements: [
      createElement('image', { id: 'image', pageId, variable: 'missing.image' }),
      createElement('barcode', { id: 'barcode', pageId, variable: 'missing.code' }),
      createElement('qrcode', { id: 'qrcode', pageId, variable: 'missing.code' }),
      createElement('table', { id: 'table', pageId, props: { columns: [{ key: 'id', title: 'ID' }], dataVariable: 'missing.rows', sampleData: [], footerData: [] } }),
      createElement('multiLabel', { id: 'labels', pageId, props: { rows: 1, cols: 1, dataVariable: 'missing.labels', sampleData: [] } }),
    ] }],
  })
  const page = required(document.pages[0], 'Expected template page.')
  required(page.elements.find(element => element.id === 'table'), 'Expected table element.').props.customScript = 'throw new Error(\'must not run\')'
  const resolved = resolveRuntimeTemplate(document, {})
  const runtimePage = required(required(resolved.document, 'Expected runtime document.').pages[0], 'Expected runtime page.')
  const byId: Record<string, RuntimeTemplateElement> = Object.fromEntries(runtimePage.elements.map(element => [element.id, element]))
  const serialized = serializeTemplateDocument(document)
  assert.equal(required(byId.image).runtime.value?.status, 'missing')
  assert.equal(required(byId.barcode).runtime.value?.status, 'missing')
  assert.equal(required(byId.qrcode).runtime.value?.status, 'missing')
  assert.equal(required(byId.table).runtime.table?.dataStatus, 'missing')
  assert.equal(required(byId.labels).runtime.multiLabel?.status, 'missing')
  assert.ok(resolved.issues.some(issue => /Missing binding value/.test(issue.message)))
  assert.ok(resolved.issues.some(issue => /Missing table data/.test(issue.message)))
  assert.ok(resolved.issues.some(issue => /disabled/.test(issue.message)))
  assert.equal(serialized.valid, false)
  assert.ok(serialized.issues.some(issue => issue.path.endsWith('props.customScript')))
})
