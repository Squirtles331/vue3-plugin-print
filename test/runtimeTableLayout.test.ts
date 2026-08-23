import type { ElementProperties } from '../src/print-designer/types.js'
// @vitest-environment jsdom
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it } from 'vitest'
import { createElement } from '../src/print-designer/core/elementFactory.js'
import { buildTableInsertOverrides, TABLE_INSERT_MODES } from '../src/print-designer/core/tableInsertBuilder.js'
import { calculateTableSummary, formatTableSummaryCell } from '../src/print-designer/core/tableSummary.js'
import RuntimeDocument from '../src/print-designer/runtime/RuntimeDocument.vue'
import { createBlankTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { required } from './testUtils.js'

function createTableDocument(props: ElementProperties, editorHints = { omitRows: false, rowCount: 10 }) {
  return createBlankTemplateDocument({
    pages: [{
      id: 'page-1',
      title: 'Page 1',
      elements: [createElement('table', {
        id: 'items',
        type: 'table',
        x: 10,
        y: 10,
        width: 80,
        height: 32,
        props,
        editorHints,
        style: {},
      })],
    }],
  })
}
it('summary tokens format page and document totals from shared table helpers', () => {
  const pageRows = [{ qty: '1', total: '10' }, { qty: '2', total: '20' }]
  const totalRows = [...pageRows, { qty: '3', total: '30' }]
  assert.deepEqual(calculateTableSummary(totalRows), { totalQty: 6, totalAmount: 60 })
  assert.equal(formatTableSummaryCell('{#pageQty}/{#totalQty}/{#pageSum}/{#totalSum}', { pageRows, totalRows }), '3/6/30.00/60.00')
  assert.doesNotMatch(formatTableSummaryCell('{#totalCap}', { pageRows, totalRows }), /\{#/)
  const nestedRows = [{ metrics: { count: '2', amount: '12.5' } }, { metrics: { count: 3, amount: 7.5 } }]
  assert.deepEqual(calculateTableSummary(nestedRows, { quantityPath: 'metrics.count', amountPath: 'metrics.amount' }), { totalQty: 5, totalAmount: 20 })
  assert.equal(formatTableSummaryCell('{#totalQty}/{#totalSum}', { totalRows: nestedRows, summaryFields: { quantityPath: 'metrics.count', amountPath: 'metrics.amount' } }), '5/20.00')
})
it('runtime table summaries use fragment rows for page totals and all rows for grand totals', () => {
  const sampleData = [
    { name: 'A', qty: '1', total: '10' },
    { name: 'B', qty: '2', total: '20' },
    { name: 'C', qty: '3', total: '30' },
  ]
  const footerData = [{ name: 'Summary', qty: '{#pageQty}', total: '{#totalSum}' }]
  const document = createTableDocument({
    columns: [{ key: 'name' }, { key: 'qty' }, { key: 'total' }],
    sampleData,
    footerData,
    showFooter: true,
    headerHeight: 8,
    rowHeight: 8,
    footerHeight: 8,
    autoPaginate: true,
  })
  const wrapper = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'preview' } })
  const pages = wrapper.findAll('.runtime-page')
  assert.equal(pages.length, 2)
  assert.deepEqual(required(pages[0]).findAll('tfoot td').map(cell => cell.text()), ['Summary', '3', '60.00'])
  assert.deepEqual(required(pages[1]).findAll('tfoot td').map(cell => cell.text()), ['Summary', '3', '60.00'])
  wrapper.unmount()
})
it('sample-data table previews and prints its fixed rows across repeated page fragments', () => {
  const sample = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.SAMPLE })
  const document = createTableDocument(sample.props, sample.editorHints)
  const element = required(required(document.pages[0]).elements[0])
  element.width = sample.width
  element.height = sample.height
  for (const mode of ['preview', 'print'] as const) {
    const wrapper = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode } })
    const pages = wrapper.findAll('.runtime-page')
    assert.equal(pages.length, 2)
    assert.deepEqual(pages.map(page => page.findAll('tbody tr').length), [15, 11])
    assert.deepEqual(pages.map(page => page.findAll('thead tr').length), [1, 1])
    assert.deepEqual(pages.map(page => page.findAll('tfoot tr').length), [3, 3])
    assert.deepEqual(pages.flatMap(page => page.findAll('tbody tr').map(row => required(row.find('td')).text())), Array.from({ length: 26 }, (_, index) => String(index + 1)))
    wrapper.unmount()
  }
})
it('runtime table uses a single preview placeholder row and omits it when printing', () => {
  const document = createTableDocument({ columns: [{ key: 'name' }], sampleData: [], footerData: [], showFooter: false, autoPaginate: true })
  const preview = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'preview' } })
  const printed = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'print' } })
  assert.equal(preview.findAll('.runtime-table tbody tr').length, 1)
  assert.equal(preview.find('.runtime-table__empty').text(), 'No data')
  const tableElement = preview.get('.runtime-element--table').element
  assert.ok(tableElement instanceof HTMLElement)
  assert.equal(tableElement.style.height, 'auto')
  assert.equal(printed.findAll('.runtime-table tbody tr').length, 0)
  preview.unmount()
  printed.unmount()
})
it('runtime preview and printing render a five-column unconfigured table grid', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM })
  const document = createTableDocument({ ...custom.props, columns: [] }, custom.editorHints)
  const element = required(required(document.pages[0]).elements[0])
  element.width = custom.width
  element.height = custom.height
  const preview = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'preview' } })
  const printed = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'print' } })
  assert.equal(preview.findAll('.runtime-table col').length, 5)
  assert.equal(preview.findAll('.runtime-table tbody tr').length, 10)
  assert.equal(preview.findAll('.runtime-table tbody td').length, 50)
  assert.equal(preview.find('.runtime-table__empty').exists(), false)
  assert.equal(printed.findAll('.runtime-table thead th').length, 0)
  assert.equal(printed.findAll('.runtime-table col').length, 5)
  assert.equal(printed.findAll('.runtime-table tbody tr').length, 10)
  assert.equal(printed.findAll('.runtime-table tbody td').length, 50)
  assert.equal(printed.findAll('.runtime-table tfoot td').length, 0)
  preview.unmount()
  printed.unmount()
})
it('runtime paginates structural rows for a columnless empty table', () => {
  const custom = buildTableInsertOverrides({ mode: TABLE_INSERT_MODES.CUSTOM, rowCount: 4 })
  const document = createTableDocument({ ...custom.props, columns: [], rowHeight: 8, autoPaginate: true }, custom.editorHints)
  required(required(document.pages[0]).elements[0]).height = 20
  const wrapper = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'print' } })
  const pages = wrapper.findAll('.runtime-page')
  assert.equal(pages.length, 2)
  assert.deepEqual(pages.map(page => page.findAll('tbody tr').length), [2, 2])
  assert.deepEqual(pages.map(page => page.findAll('tbody td').length), [10, 10])
  wrapper.unmount()
})
it('runtime pagination keeps a merged row group in one table fragment', () => {
  const document = createTableDocument({
    columns: [{ key: 'name' }, { key: 'amount' }],
    sampleData: [
      { name: { value: 'Merged', rowSpan: 2 }, amount: '1' },
      { name: { value: '', rowSpan: 0, colSpan: 0 }, amount: '2' },
      { name: 'Last', amount: '3' },
    ],
    footerData: [],
    showFooter: false,
    headerHeight: 5,
    rowHeight: 8,
    autoPaginate: true,
  })
  required(required(document.pages[0]).elements[0]).height = 20
  const wrapper = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'preview' } })
  const pages = wrapper.findAll('.runtime-page')
  assert.equal(pages.length, 2)
  assert.equal(required(pages[0]).findAll('tbody tr').length, 2)
  assert.equal(required(pages[0]).find('tbody td').attributes('rowspan'), '2')
  assert.deepEqual(required(pages[1]).findAll('tbody td').map(cell => cell.text()), ['Last', '3'])
  wrapper.unmount()
})
it('pagination subtracts every visible footer row using its authored height', () => {
  const document = createTableDocument({
    columns: [{ key: 'name' }],
    sampleData: [{ name: '1' }, { name: '2' }, { name: '3' }, { name: '4' }],
    footerData: [{ name: 'Subtotal' }, { name: 'Total' }],
    showHeader: true,
    showFooter: true,
    headerHeight: 5,
    rowHeight: 8,
    footerHeight: 4,
    rowHeights: { body: {}, footer: { 0: 7, 1: 9 } },
    autoPaginate: true,
    tfootRepeat: true,
  })
  required(required(document.pages[0]).elements[0]).height = 40
  const wrapper = mount(RuntimeDocument, { props: { document, runtimeData: {}, mode: 'print' } })
  const pages = wrapper.findAll('.runtime-page')
  assert.deepEqual(pages.map(page => page.findAll('tbody tr').length), [2, 2])
  assert.deepEqual(pages.map(page => page.findAll('tfoot tr').length), [2, 2])
  wrapper.unmount()
})
