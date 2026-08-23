import type { PrintElementType } from '../src/print-designer/types.js'
import assert from 'node:assert/strict'
import { it } from 'vitest'
import { getElementPropertyCapabilities, validateElementProperty } from '../src/print-designer/core/propertyCapabilities.js'
import { ELEMENT_PROPERTY_MATRIX, PAGE_PROPERTY_MATRIX } from '../src/print-designer/core/propertyMatrix.js'
import { normalizeTableColumns } from '../src/print-designer/core/tableModel.js'
import { formatTableValue, imageObjectPosition, machineCodeOptions, resolveRelativeRecordPath } from '../src/print-designer/runtime/propertySemantics.js'
import { createBlankTemplateDocument, serializeTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { required } from './testUtils.js'

it('property matrix covers the page and every supported element type', () => {
  assert.equal(PAGE_PROPERTY_MATRIX.paper.effect, 'preview-and-print')
  const elementTypes: PrintElementType[] = ['text', 'image', 'table', 'barcode', 'qrcode', 'pageNumber', 'line', 'rect', 'circle', 'multiLabel']
  elementTypes.forEach((type) => {
    assert.ok(ELEMENT_PROPERTY_MATRIX[type])
    assert.ok(getElementPropertyCapabilities(type).fields.length > 0)
  })
  assert.equal(required(getElementPropertyCapabilities('barcode').fields.find(field => field.key === 'margin')).default, 0)
  assert.equal(required(getElementPropertyCapabilities('table').fields.find(field => field.source === 'editorHints' && field.key === 'rowCount')).editorOnly, true)
})
it('normalizes editor hints, mappings, and options without losing unknown safe props', () => {
  const source = {
    schemaVersion: 2,
    id: 'property-parity',
    pages: [{ id: 'page-1', elements: [
      { id: 'table', type: 'table', editorHints: { omitRows: false, rowCount: 12 }, props: { columns: [{ key: 'total', valuePath: 'invoice.amount', title: 'Total', width: '20', formatter: { type: 'currency', symbol: '$' } }], vendorOption: 'preserve' }, style: {} },
      { id: 'labels', type: 'multiLabel', props: { rows: 1, cols: 1, primaryPath: 'product.name', secondaryPath: 'sku', cellPadding: 3 }, style: {} },
    ] }],
  }
  const serialized = serializeTemplateDocument(source)
  const page = required(required(serialized.document, `Expected serialized document: ${JSON.stringify(serialized.issues)}`).pages[0], 'Expected serialized page.')
  const table = required(page.elements[0], 'Expected table element.')
  const labels = required(page.elements[1], 'Expected labels element.')
  const columns = normalizeTableColumns(table.props.columns)
  assert.deepEqual(table.editorHints, { omitRows: false, rowCount: 12 })
  assert.equal(columns[0]?.valuePath, 'invoice.amount')
  assert.deepEqual(columns[0]?.formatter, { type: 'currency', symbol: '$' })
  assert.equal(table.props.vendorOption, 'preserve')
  assert.deepEqual(labels.props.primaryPath, 'product.name')
  assert.equal(labels.props.cellPadding, 3)
  assert.equal(serialized.valid, true, JSON.stringify(serialized.issues))
})
it('safe property semantics are deterministic and reject unsupported formatter values', () => {
  assert.equal(imageObjectPosition({}), '50% 50%')
  assert.deepEqual(machineCodeOptions({ margin: 100, textMargin: -2, textFontSize: 99 }), { margin: 40, textMargin: 0, textFontSize: 72 })
  assert.equal(formatTableValue(12.5, { type: 'currency', symbol: '$', decimals: 2 }), '$12.50')
  assert.equal(formatTableValue('2026-08-09', { type: 'date' }), '2026-08-09')
  assert.deepEqual(resolveRelativeRecordPath({ product: { name: 'Tea' } }, 'product.name'), { found: true, value: 'Tea', path: 'product.name' })
  assert.match(required(validateElementProperty('table', 'props', 'columns', [{ key: 'amount', formatter: { type: 'javascript' } }])), /formatter/)
  assert.match(required(validateElementProperty('table', 'props', 'columns', [{ key: 'amount', valuePath: 'items[bad]' }])), /安全/)
})
it('runtime data never overrides a template\'s static geometry or style', () => {
  const document = createBlankTemplateDocument({
    pages: [{ id: 'page-1', elements: [{ id: 'text', type: 'text', x: 10, y: 12, width: 40, height: 8, variable: 'title', style: { color: '#123456' }, props: {} }] }],
  })
  const serialized = serializeTemplateDocument(document)
  const element = required(required(serialized.document, 'Expected serialized document.').pages[0]?.elements[0], 'Expected serialized element.')
  assert.equal(element.x, 10)
  assert.equal(element.style.color, '#123456')
})
it('normalization keeps a circle circular and stores opacity in print style', () => {
  const source = createBlankTemplateDocument({
    pages: [{ id: 'page-1', elements: [{ id: 'circle', type: 'circle', width: 30, height: 12, props: {}, style: { opacity: 0.4 } }] }],
  })
  const circleResult = serializeTemplateDocument(source)
  const circle = required(required(circleResult.document, `Expected serialized circle document: ${JSON.stringify(circleResult.issues)}`).pages[0]?.elements[0], 'Expected circle element.')
  assert.equal(circle.width, circle.height)
  assert.equal(circle.style.opacity, 0.4)
})
