import type { PaginatedRuntimeDocument, RuntimeTemplateDocument, RuntimeTemplateElement, RuntimeTemplatePage } from '../types.js'
import { shouldRenderTableCell, tableCellRowSpan, tableRowHeight } from '../core/tableModel.js'
import { isRecord } from '../types.js'

function tableFooterHeight(element: RuntimeTemplateElement): number {
  if (element.props?.showFooter === false) {
    return 0
  }
  const footerRows = element.runtime?.table?.footerRows || []
  return footerRows.reduce<number>((height, _row, index) => height + Math.max(1, Number(tableRowHeight(element.props, 'footer', index)) || 8), 0)
}
function availableTableBodyHeight(element: RuntimeTemplateElement, includeFooter: boolean): number {
  const props = element.props || {}
  const tableHeight = Math.max(1, Number(element.height) || 1)
  const header = props.showHeader === false ? 0 : Math.max(0, Number(props.headerHeight) || 0)
  const footer = includeFooter ? tableFooterHeight(element) : 0
  return Math.max(1, tableHeight - header - footer)
}
function rowHeight(element: RuntimeTemplateElement, index: number): number {
  return Math.max(1, Number(tableRowHeight(element.props, 'body', index)) || 8)
}
function mergedGroupEnd(rows: readonly unknown[], startIndex: number): number {
  let end = startIndex
  for (let rowIndex = startIndex; rowIndex <= end && rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]
    Object.values(isRecord(row) ? row : {}).forEach((cell) => {
      if (!shouldRenderTableCell(cell))
        return
      end = Math.max(end, rowIndex + tableCellRowSpan(cell) - 1)
    })
  }
  return Math.min(rows.length - 1, end)
}
function tableRowFragments(element: RuntimeTemplateElement): unknown[][] {
  const rows = element.runtime?.table?.rows || []
  if (!rows.length)
    return [[]]
  const repeatFooter = element.props?.tfootRepeat !== false
  const finalPageHeight = availableTableBodyHeight(element, true)
  const intermediatePageHeight = availableTableBodyHeight(element, repeatFooter)
  const fragments: unknown[][] = []
  let start = 0
  while (start < rows.length) {
    let remainingHeight = 0
    for (let index = start; index < rows.length; index += 1)
      remainingHeight += rowHeight(element, index)
    const availableHeight = !repeatFooter && remainingHeight <= finalPageHeight ? finalPageHeight : intermediatePageHeight
    let end = start - 1
    let usedHeight = 0
    while (end + 1 < rows.length) {
      const groupStart = end + 1
      const groupEnd = mergedGroupEnd(rows, groupStart)
      let groupHeight = 0
      for (let index = groupStart; index <= groupEnd; index += 1)
        groupHeight += rowHeight(element, index)
      if (end >= start && usedHeight + groupHeight > availableHeight)
        break
      end = groupEnd
      usedHeight += groupHeight
      if (usedHeight >= availableHeight)
        break
    }
    if (end < start)
      end = mergedGroupEnd(rows, start)
    fragments.push(rows.slice(start, end + 1))
    start = end + 1
  }
  return fragments
}
function tablePageCount(element: RuntimeTemplateElement): number {
  if (element.type !== 'table' || element.props?.autoPaginate === false)
    return 1
  return Math.max(1, tableRowFragments(element).length)
}
function fragmentElement(element: RuntimeTemplateElement, fragmentIndex: number): RuntimeTemplateElement | null {
  if (element.type !== 'table') {
    return fragmentIndex === 0 || element.repeatPerPage === true ? element : null
  }
  if (element.props?.autoPaginate === false) {
    return fragmentIndex === 0 || element.repeatPerPage === true ? element : null
  }
  const table = element.runtime.table
  if (!table)
    return fragmentIndex === 0 || element.repeatPerPage === true ? element : null
  const fragments = tableRowFragments(element)
  const rows = fragments[fragmentIndex]
  if (!rows)
    return null
  const rowOffset = fragments.slice(0, fragmentIndex).reduce((count, fragment) => count + fragment.length, 0)
  return {
    ...element,
    runtime: {
      ...element.runtime,
      table: {
        ...table,
        rows,
        rowOffset,
        allRows: table.allRows || table.rows,
        footerRows: element.props?.tfootRepeat === false && fragmentIndex !== fragments.length - 1 ? [] : table.footerRows,
      },
    },
  }
}
interface PendingPaginatedPage extends RuntimeTemplatePage {
  sourcePageId: string
}
export function paginateRuntimeDocument(document: RuntimeTemplateDocument | null): PaginatedRuntimeDocument {
  if (!document)
    return { pages: [], pageCount: 0 }
  const pages: PendingPaginatedPage[] = []
  document.pages.forEach((page) => {
    const count = Math.max(1, ...page.elements.map(tablePageCount))
    for (let fragmentIndex = 0; fragmentIndex < count; fragmentIndex += 1) {
      pages.push({
        ...page,
        id: `${page.id}--${fragmentIndex + 1}`,
        sourcePageId: page.id,
        elements: page.elements.map(element => fragmentElement(element, fragmentIndex)).filter((element): element is RuntimeTemplateElement => element !== null),
      })
    }
  })
  const pageCount = pages.length
  return {
    pageCount,
    pages: pages.map((page, index) => ({ ...page, runtime: { pageNumber: index + 1, pageCount } })),
  }
}
