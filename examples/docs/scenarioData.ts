import type { TemplateDocument, TemplateElement, TemplateRepository } from '@squirtles331/vue3-plugin-print'
import { createBlankTemplateDocument } from '@squirtles331/vue3-plugin-print'

let elementSequence = 0

function element(pageId: string, type: TemplateElement['type'], overrides: Partial<TemplateElement>): TemplateElement {
  elementSequence += 1
  return {
    id: `docs-${type}-${elementSequence}`,
    pageId,
    type,
    name: type,
    x: 12,
    y: 12,
    width: 40,
    height: 10,
    content: '',
    variable: '',
    visible: true,
    printable: true,
    locked: false,
    repeatPerPage: false,
    rotation: 0,
    zIndex: elementSequence,
    ...overrides,
    props: { ...overrides.props },
    style: { ...overrides.style },
  }
}

function documentWithElements(name: string, elements: (pageId: string) => TemplateElement[], paper: 'A4' | 'A5' = 'A4'): TemplateDocument {
  const document = createBlankTemplateDocument({ meta: { name, unit: 'mm' } })
  const page = document.pages[0]
  if (!page)
    throw new Error('Blank template did not contain a page.')
  if (paper === 'A5') {
    document.pageSettings.paper = {
      preset: 'A5',
      widthMm: 148,
      heightMm: 210,
      orientation: 'portrait',
    }
  }
  page.title = name
  page.elements = elements(page.id)
  return document
}

export const orderData = {
  order: {
    number: 'SO-2026-001',
    date: '2026-08-23',
    total: '¥ 1,268.00',
    items: [
      { sku: 'SKU-1001', name: '工业标签纸 A', quantity: 4, amount: 320 },
      { sku: 'SKU-2048', name: '碳带 B', quantity: 2, amount: 468 },
      { sku: 'SKU-3099', name: '包装耗材 C', quantity: 6, amount: 480 },
    ],
  },
  customer: { name: '华东示例商贸有限公司' },
}

export const dispatchData = {
  dispatch: {
    number: 'CK-2026-0823',
    date: '2026-08-23',
    trackingNumber: 'PD202608230001',
    items: [
      { sku: 'SKU-1001', name: '工业标签纸 A', qty: 4 },
      { sku: 'SKU-2048', name: '碳带 B', qty: 2 },
    ],
  },
  recipient: { name: '示例仓库一号库' },
}

export const longTableData = {
  report: {
    title: '月度出库明细',
    items: Array.from({ length: 48 }, (_, index) => ({
      line: index + 1,
      sku: `SKU-${String(index + 1).padStart(4, '0')}`,
      name: `示例物料 ${index + 1}`,
      quantity: (index % 8) + 1,
      amount: ((index % 8) + 1) * 19.8,
    })),
    footer: [{ label: '合计', quantity: 216, amount: 4276.8 }],
  },
}

export const shelfLabelData = {
  products: Array.from({ length: 12 }, (_, index) => ({
    title: `商品 ${index + 1}`,
    code: `P-${String(index + 1).padStart(3, '0')}`,
    price: `¥${(9.9 + index * 2.5).toFixed(2)}`,
  })),
}

export function createOrderTemplate(): TemplateDocument {
  return documentWithElements('订单摘要', pageId => [
    element(pageId, 'text', { name: '标题', x: 45, y: 14, width: 120, height: 12, content: '销售订单', style: { fontSize: 22, fontWeight: 'bold', textAlign: 'center' } }),
    element(pageId, 'text', { name: '订单编号', x: 14, y: 36, width: 80, height: 8, variable: 'order.number', style: { fontSize: 12 } }),
    element(pageId, 'text', { name: '客户名称', x: 104, y: 36, width: 92, height: 8, variable: 'customer.name', style: { fontSize: 12, textAlign: 'right' } }),
    element(pageId, 'table', {
      name: '订单明细',
      x: 14,
      y: 52,
      width: 182,
      height: 150,
      props: {
        dataVariable: 'order.items',
        columns: [
          { key: 'sku', title: 'SKU', width: 42 },
          { key: 'name', title: '商品', width: 72 },
          { key: 'quantity', title: '数量', width: 28, align: 'right' },
          { key: 'amount', title: '金额', width: 40, align: 'right', formatter: { type: 'currency', symbol: '¥', decimals: 2 } },
        ],
        showHeader: true,
        autoPaginate: true,
        rowHeight: 9,
        headerHeight: 10,
      },
      style: { fontSize: 11, borderColor: '#94a3b8', borderWidth: 1, headerBackgroundColor: '#e2e8f0' },
    }),
    element(pageId, 'text', { name: '总计', x: 130, y: 214, width: 66, height: 10, variable: 'order.total', style: { fontSize: 15, fontWeight: 'bold', textAlign: 'right' } }),
    element(pageId, 'pageNumber', { name: '页码', x: 90, y: 276, width: 30, height: 7, content: '1 / 1', repeatPerPage: true, props: { format: '1/N', totalPages: 1 }, style: { textAlign: 'center', fontSize: 10 } }),
  ])
}

export function createDispatchTemplate(): TemplateDocument {
  return documentWithElements('出库交接单', pageId => [
    element(pageId, 'text', { name: '标题', x: 12, y: 12, width: 120, height: 11, content: '出库交接单', style: { fontSize: 20, fontWeight: 'bold' } }),
    element(pageId, 'text', { name: '接收人', x: 12, y: 32, width: 90, height: 8, variable: 'recipient.name' }),
    element(pageId, 'table', { name: '出库明细', x: 12, y: 48, width: 124, height: 82, props: { dataVariable: 'dispatch.items', columns: [{ key: 'sku', title: 'SKU', width: 38 }, { key: 'name', title: '名称', width: 60 }, { key: 'qty', title: '数量', width: 26, align: 'right' }], showHeader: true, autoPaginate: true, rowHeight: 8, headerHeight: 9 }, style: { fontSize: 10, borderColor: '#99f6e4', borderWidth: 1, headerBackgroundColor: '#ccfbf1' } }),
    element(pageId, 'barcode', { name: '追踪条码', x: 12, y: 145, width: 90, height: 24, variable: 'dispatch.trackingNumber', props: { format: 'CODE128', displayValue: true, margin: 0, textMargin: 2, textFontSize: 10 } }),
  ], 'A5')
}

export function createLongTableTemplate(): TemplateDocument {
  return documentWithElements('长表格分页', pageId => [
    element(pageId, 'text', { name: '报表标题', x: 45, y: 14, width: 120, height: 10, variable: 'report.title', repeatPerPage: true, style: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' } }),
    element(pageId, 'table', {
      name: '长表格',
      x: 14,
      y: 32,
      width: 182,
      height: 220,
      props: {
        dataVariable: 'report.items',
        footerDataVariable: 'report.footer',
        columns: [{ key: 'line', title: '#', width: 16 }, { key: 'sku', title: 'SKU', width: 40 }, { key: 'name', title: '名称', width: 66 }, { key: 'quantity', title: '数量', width: 26, align: 'right' }, { key: 'amount', title: '金额', width: 34, align: 'right', formatter: { type: 'currency', symbol: '¥', decimals: 2 } }],
        showHeader: true,
        showFooter: true,
        autoPaginate: true,
        tfootRepeat: false,
        rowHeight: 8,
        headerHeight: 9,
        footerHeight: 9,
      },
      style: { fontSize: 10, borderColor: '#64748b', borderWidth: 1, headerBackgroundColor: '#e2e8f0', footerBackgroundColor: '#f8fafc' },
    }),
  ])
}

export function createShelfLabelsTemplate(): TemplateDocument {
  return documentWithElements('货架标签页', pageId => [
    element(pageId, 'text', { name: '标题', x: 45, y: 12, width: 120, height: 9, content: '货架标签', style: { fontSize: 17, fontWeight: 'bold', textAlign: 'center' } }),
    element(pageId, 'multiLabel', { name: '标签网格', x: 15, y: 30, width: 180, height: 140, props: { rows: 4, cols: 3, gapX: 5, gapY: 5, direction: 'row', dataVariable: 'products', primaryPath: 'title', secondaryPath: 'code', tertiaryPath: 'price', cellPadding: 2 }, style: { fontSize: 12, borderWidth: 1, borderColor: '#fdba74', color: '#7c2d12', backgroundColor: '#fff7ed', padding: 2 } }),
  ])
}

export function createMemoryRepository(initial: TemplateDocument[] = []): TemplateRepository {
  const documents = new Map(initial.map(document => [document.id, structuredClone(document)]))
  return {
    async create(overrides = {}) {
      return createBlankTemplateDocument(overrides)
    },
    async list() {
      return [...documents.values()].map(document => ({ id: document.id, name: document.meta.name, updatedAt: document.meta.updatedAt }))
    },
    async get(id) {
      const document = documents.get(id)
      return document ? structuredClone(document) : null
    },
    async save(document) {
      documents.set(document.id, structuredClone(document))
      return structuredClone(document)
    },
    async delete(id) {
      return documents.delete(id)
    },
  }
}
