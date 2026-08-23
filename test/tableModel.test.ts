import assert from 'node:assert/strict'
import { it } from 'vitest'
import { applyTableCellStyle, createTableStructuralRows, insertTableColumn, insertTableRow, mergeTableCells, removeTableColumn, removeTableRow, renameTableColumn, resolveTableDisplayColumns, splitTableCell, tableCellDisplayValue, toTableCellDescriptor } from '../src/print-designer/core/tableModel.js'
import { required } from './testUtils.js'

const columns = [
  { key: 'name', title: 'Name', width: 1 },
  { key: 'amount', title: 'Amount', width: 1 },
]
it('table model provides presentation-only columns and bounded structural rows for columnless tables', () => {
  const virtualColumns = resolveTableDisplayColumns([])
  const configuredColumns = resolveTableDisplayColumns(columns)
  const rows = createTableStructuralRows(10)
  assert.equal(virtualColumns.length, 5)
  assert.equal(new Set(virtualColumns.map(column => column.key)).size, 5)
  assert.ok(virtualColumns.every(column => column.title === '' && column.width === 100))
  assert.deepEqual(configuredColumns.map(column => column.key), ['name', 'amount'])
  assert.equal(rows.length, 10)
  assert.notEqual(rows[0], rows[1])
  assert.equal(createTableStructuralRows(1000).length, 500)
})
it('table model merges, splits and styles descriptor cells without mutating source rows', () => {
  const rows = [{ name: 'A', amount: 3 }, { name: 'B', amount: 4 }]
  const merged = mergeTableCells(rows, columns, [
    { rowIndex: 0, colField: 'name' },
    { rowIndex: 0, colField: 'amount' },
  ])
  assert.equal(merged.changed, true)
  assert.deepEqual(rows, [{ name: 'A', amount: 3 }, { name: 'B', amount: 4 }])
  assert.equal(toTableCellDescriptor(required(merged.rows[0]).name).colSpan, 2)
  assert.equal(toTableCellDescriptor(required(merged.rows[0]).amount).colSpan, 0)
  const styled = applyTableCellStyle(merged.rows, columns, [{ rowIndex: 0, colField: 'amount' }], { backgroundColor: '#ffffff', fontWeight: 'bold', unknown: 'x' })
  assert.deepEqual(toTableCellDescriptor(required(styled.rows[0]).name).style, { backgroundColor: '#ffffff', fontWeight: 'bold' })
  const split = splitTableCell(styled.rows, columns, 0, 'amount')
  assert.equal(split.changed, true)
  assert.equal(toTableCellDescriptor(required(split.rows[0]).name).value, 'A')
  assert.deepEqual(toTableCellDescriptor(required(split.rows[0]).name).style, { backgroundColor: '#ffffff', fontWeight: 'bold' })
  assert.equal(required(split.rows[0]).amount, 3)
})
it('table model keeps data, spans and row-height indexes aligned through structural edits', () => {
  const data = [{ name: { value: 'A', rowSpan: 2 }, amount: 1 }, { name: { value: '', rowSpan: 0, colSpan: 0 }, amount: 2 }]
  const insertedRow = insertTableRow(data, columns, 1, { body: { 1: 9 }, footer: {} })
  assert.equal(insertedRow.rows.length, 3)
  assert.equal(toTableCellDescriptor(required(insertedRow.rows[0]).name).rowSpan, 3)
  assert.deepEqual(insertedRow.rowHeights.body, { 2: 9 })
  const removedRow = removeTableRow(insertedRow.rows, columns, 1, insertedRow.rowHeights)
  assert.equal(removedRow.rows.length, 2)
  assert.equal(toTableCellDescriptor(required(removedRow.rows[0]).name).rowSpan, 2)
  const insertedColumn = insertTableColumn(columns, removedRow.rows, [{ name: 'Total', amount: { value: '', field: 'amount' } }], 1)
  assert.equal(insertedColumn.columns.length, 3)
  assert.equal(toTableCellDescriptor(required(insertedColumn.sampleData[0]).name).colSpan, 2)
  const removedColumn = removeTableColumn(insertedColumn.columns, insertedColumn.sampleData, insertedColumn.footerData, 1)
  assert.equal(removedColumn.columns.length, 2)
  assert.equal(toTableCellDescriptor(required(removedColumn.sampleData[0]).name).colSpan, undefined)
})
it('renaming a column follows cell values and safe footer summaries', () => {
  const renamed = renameTableColumn(columns, [{ name: 'A', amount: 5 }], [{ name: 'Total', amount: { value: 'Σ ', field: 'amount' } }], 1, 'price', 'Price')
  assert.ok(renamed && !('error' in renamed), 'Expected column rename to succeed.')
  assert.equal(renamed.columns[1]?.key, 'price')
  assert.equal(required(renamed.sampleData[0]).price, 5)
  assert.equal(toTableCellDescriptor(required(renamed.footerData[0]).price).field, 'price')
  assert.equal(tableCellDisplayValue(required(renamed.footerData[0]).price, renamed.sampleData), 'Σ 5')
})
