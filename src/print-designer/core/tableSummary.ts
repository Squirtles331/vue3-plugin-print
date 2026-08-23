import type { ElementProperties } from '../types.js'
import { resolveDataPath } from '../runtime/dataResolver.js'

type TableSummaryRow = Record<string, unknown>
interface TableSummary {
  totalQty: number
  totalAmount: number
}
interface TableSummaryOptions {
  pageRows?: readonly TableSummaryRow[]
  totalRows?: readonly TableSummaryRow[]
  summaryFields?: ElementProperties['summaryFields']
}

function isRecord(value: unknown): value is TableSummaryRow {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
function numberValue(value: unknown): number {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : 0
}
export function calculateTableSummary(rows: readonly TableSummaryRow[] = [], summaryFields: ElementProperties['summaryFields'] = {}): TableSummary {
  const quantityPath = summaryFields?.quantityPath?.trim() || 'qty'
  const amountPath = summaryFields?.amountPath?.trim() || 'total'
  return rows.reduce<TableSummary>((summary, row) => ({
    totalQty: summary.totalQty + numberValue(resolveDataPath(row, quantityPath).value),
    totalAmount: summary.totalAmount + numberValue(resolveDataPath(row, amountPath).value),
  }), { totalQty: 0, totalAmount: 0 })
}
export function digitUppercase(value: unknown): string {
  const fraction = ['角', '分']
  const digit = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
  const unit = [
    ['元', '万', '亿'],
    ['', '拾', '佰', '仟'],
  ]
  let amount = Math.abs(numberValue(value))
  let result = ''
  for (let index = 0; index < fraction.length; index += 1) {
    const digitText = digit[Math.floor(amount * 10 * 10 ** index) % 10] ?? ''
    result += `${digitText}${fraction[index] ?? ''}`.replace(/零./, '')
  }
  result = result || '整'
  amount = Math.floor(amount)
  const sectionUnits = unit[0] ?? []
  const positionUnits = unit[1] ?? []
  for (let unitIndex = 0; unitIndex < sectionUnits.length && amount > 0; unitIndex += 1) {
    let part = ''
    for (let digitIndex = 0; digitIndex < positionUnits.length && amount > 0; digitIndex += 1) {
      part = `${digit[amount % 10] ?? ''}${positionUnits[digitIndex] ?? ''}${part}`
      amount = Math.floor(amount / 10)
    }
    result = `${part.replace(/(零.)*零$/, '').replace(/^$/, '零')}${sectionUnits[unitIndex] ?? ''}${result}`
  }
  return result.replace(/(零.)*零元/, '元').replace(/(零.)+/g, '零').replace(/^整$/, '零元整')
}
function authoredCellValue(value: unknown): string {
  if (isRecord(value)) {
    if (value.result != null && value.result !== '') {
      return String(value.result)
    }
    if (typeof value.field === 'string' && value.field) {
      return value.field
    }
    if (value.value != null && value.value !== '') {
      return String(value.value)
    }
  }
  return value == null ? '' : String(value)
}
export function formatTableSummaryCell(value: unknown, { pageRows = [], totalRows = pageRows, summaryFields = {} }: TableSummaryOptions = {}): string {
  const source = authoredCellValue(value)
  if (!source.includes('{#')) {
    return source
  }
  const page = calculateTableSummary(pageRows, summaryFields)
  const total = calculateTableSummary(totalRows, summaryFields)
  return source
    .replaceAll('{#pageQty}', String(page.totalQty))
    .replaceAll('{#totalQty}', String(total.totalQty))
    .replaceAll('{#pageSum}', page.totalAmount.toFixed(2))
    .replaceAll('{#totalSum}', total.totalAmount.toFixed(2))
    .replaceAll('{#totalCap}', digitUppercase(total.totalAmount))
}
