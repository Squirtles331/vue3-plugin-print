import type {
  ElementProperties,
  RuntimeBindingStatus,
  RuntimeDataPathResult,
  RuntimeMultiLabelResult,
  RuntimeResolvedValue,
  RuntimeTableResult,
  RuntimeTemplateDocument,
  RuntimeTemplateElement,
  RuntimeTemplateResult,
  TemplateDocument,
  TemplateElement,
  TemplateIssue,
  UnknownRecord,
} from '../types.js'
import { createTableStructuralRows, resolveTableDisplayColumns } from '../core/tableModel.js'
import { isRecord } from '../types.js'

interface RuntimeCollectionResult {
  value: unknown[]
  status: RuntimeBindingStatus
  path: string
}

type TransformIssue = Omit<TemplateIssue, 'path'>

interface TableTransformResult {
  rows: unknown[]
  issues: TransformIssue[]
}

function clone<T>(value: T): T {
  const rawValue = toRaw(value)
  if (typeof structuredClone === 'function') {
    return structuredClone(rawValue) as T
  }
  return JSON.parse(JSON.stringify(rawValue)) as T
}
function normalizePath(path: unknown): string {
  return String(path || '')
    .trim()
    .replace(/^@/, '')
    .replace(/\[(?:"([^"]+)"|'([^']+)'|(\d+))\]/g, (_match: string, quoted: string | undefined, singleQuoted: string | undefined, numericIndex: string | undefined) => `.${quoted || singleQuoted || numericIndex || ''}`)
    .replace(/^\.+|\.+$/g, '')
}
export function resolveDataPath(data: unknown, path: unknown): RuntimeDataPathResult {
  const normalized = normalizePath(path)
  if (!normalized) {
    return { found: false, value: undefined, path: normalized }
  }
  let current: unknown = data
  for (const segment of normalized.split('.')) {
    if (!segment || current == null) {
      return { found: false, value: undefined, path: normalized }
    }
    if (Array.isArray(current)) {
      const index = Number(segment)
      if (!Number.isInteger(index) || index < 0 || !Object.hasOwn(current, index))
        return { found: false, value: undefined, path: normalized }
      current = current[index]
      continue
    }
    if (!isRecord(current) || !Object.hasOwn(current, segment))
      return { found: false, value: undefined, path: normalized }
    current = current[segment]
  }
  return { found: true, value: current, path: normalized }
}
export function bindingToken(path: unknown): string {
  return `{{${String(path || '').replace(/^@/, '')}}}`
}
function resolveElementValue(element: TemplateElement, runtimeData: UnknownRecord): RuntimeResolvedValue {
  if (element.variable) {
    const result = resolveDataPath(runtimeData, element.variable)
    return result.found
      ? { value: result.value == null ? '' : String(result.value), status: 'resolved', path: result.path }
      : { value: bindingToken(element.variable), status: 'missing', path: result.path }
  }
  const authoredValue = element.type === 'image' ? element.props?.src || element.content : element.content
  return {
    value: authoredValue == null ? '' : String(authoredValue),
    status: authoredValue == null || authoredValue === '' ? 'empty' : 'authored',
    path: '',
  }
}
function resolveTableColumns(props: ElementProperties): unknown[] {
  return Array.isArray(props.columns) ? props.columns : []
}
function resolveCollection(props: ElementProperties, variableKey: 'dataVariable' | 'footerDataVariable', dataKey: 'sampleData' | 'footerData', runtimeData: UnknownRecord): RuntimeCollectionResult {
  const variable = props[variableKey]
  if (typeof variable === 'string' && variable) {
    const result = resolveDataPath(runtimeData, variable)
    return {
      value: result.found && Array.isArray(result.value) ? result.value : [],
      status: result.found && Array.isArray(result.value) ? 'resolved' : 'missing',
      path: result.path,
    }
  }
  const authored = props[dataKey]
  return {
    value: Array.isArray(authored) ? authored : [],
    status: Array.isArray(authored) && authored.length ? 'authored' : 'empty',
    path: '',
  }
}
export function applyConstrainedTableTransform(rows: unknown, transform: unknown): TableTransformResult {
  const source = Array.isArray(rows) ? [...rows] : []
  if (!transform || (typeof transform === 'object' && !Array.isArray(transform) && Object.keys(transform).length === 0)) {
    return { rows: source, issues: [] }
  }
  if (!isRecord(transform)) {
    return { rows: source, issues: [{ message: 'Table transform must be a declarative object.', severity: 'error' }] }
  }
  if (transform.type === 'sort' && typeof transform.by === 'string') {
    const key = transform.by
    const direction = transform.direction === 'desc' ? -1 : 1
    return {
      rows: source.sort((left, right) => String(isRecord(left) ? left[key] ?? '' : '').localeCompare(String(isRecord(right) ? right[key] ?? '' : '')) * direction),
      issues: [],
    }
  }
  if (transform.type === 'filterEquals' && typeof transform.by === 'string') {
    const key = transform.by
    return {
      rows: source.filter(row => isRecord(row) && row[key] === transform.value),
      issues: [],
    }
  }
  return {
    rows: source,
    issues: [{ code: 'invalid-table-transform', message: `Unsupported table transform: ${transform.type || 'unknown'}.`, severity: 'error' }],
  }
}
function resolveTable(element: TemplateElement, runtimeData: UnknownRecord): RuntimeTableResult {
  const props = element.props || {}
  const configuredColumns = resolveTableColumns(props)
  const data = resolveCollection(props, 'dataVariable', 'sampleData', runtimeData)
  const footer = resolveCollection(props, 'footerDataVariable', 'footerData', runtimeData)
  const transformed = applyConstrainedTableTransform(data.value, props.transform)
  const rows = configuredColumns.length || transformed.rows.length
    ? transformed.rows
    : createTableStructuralRows(element.editorHints?.rowCount)
  const issues: TemplateIssue[] = transformed.issues.map(issue => ({ ...issue, path: `element:${element.id}` }))
  if (props.customScript) {
    issues.push({
      code: 'disabled-table-script',
      path: `element:${element.id}`,
      message: 'Custom table scripts are disabled at runtime. Use the declarative transform configuration instead.',
      severity: 'error',
    })
  }
  return {
    columns: configuredColumns.length ? configuredColumns : resolveTableDisplayColumns(configuredColumns),
    rows,
    footerRows: footer.value,
    dataStatus: data.status,
    dataPath: data.path,
    footerStatus: footer.status,
    footerPath: footer.path,
    issues,
  }
}
function resolveMultiLabel(element: TemplateElement, runtimeData: UnknownRecord): RuntimeMultiLabelResult {
  const props = element.props || {}
  const result = resolveCollection(props, 'dataVariable', 'sampleData', runtimeData)
  return {
    rows: result.value,
    status: result.status,
    path: result.path,
  }
}
export function resolveRuntimeTemplate(document: TemplateDocument | null | undefined, runtimeData: UnknownRecord = {}): RuntimeTemplateResult {
  const input = document ? clone(document) : null
  if (!input) {
    return { document: null, issues: [{ path: 'document', message: 'A template document is required.', severity: 'error' }] }
  }
  const issues: TemplateIssue[] = []
  const pages = (input.pages || []).map((page, pageIndex) => ({
    ...page,
    elements: (page.elements || []).map((element, elementIndex) => {
      const next: RuntimeTemplateElement = { ...element, runtime: {} }
      if (['text', 'image', 'barcode', 'qrcode'].includes(element.type)) {
        next.runtime.value = resolveElementValue(element, runtimeData)
        if (next.runtime.value.status === 'missing') {
          issues.push({
            code: 'missing-binding',
            path: `pages[${pageIndex}].elements[${elementIndex}].variable`,
            elementId: element.id,
            binding: next.runtime.value.path,
            message: `Missing binding value: ${bindingToken(next.runtime.value.path)}`,
            severity: 'warning',
          })
        }
      }
      if (element.type === 'table') {
        next.runtime.table = resolveTable(element, runtimeData)
        next.runtime.table.issues.forEach(issue => issues.push(issue))
        if (next.runtime.table.dataStatus === 'missing') {
          issues.push({
            code: 'missing-table-data',
            path: `pages[${pageIndex}].elements[${elementIndex}].props.dataVariable`,
            elementId: element.id,
            binding: next.runtime.table.dataPath,
            message: `Missing table data: ${bindingToken(next.runtime.table.dataPath)}`,
            severity: 'warning',
          })
        }
        if (next.runtime.table.footerStatus === 'missing') {
          issues.push({
            code: 'missing-table-footer-data',
            path: `pages[${pageIndex}].elements[${elementIndex}].props.footerDataVariable`,
            elementId: element.id,
            binding: next.runtime.table.footerPath,
            message: `Missing table footer data: ${bindingToken(next.runtime.table.footerPath)}`,
            severity: 'warning',
          })
        }
      }
      if (element.type === 'multiLabel') {
        next.runtime.multiLabel = resolveMultiLabel(element, runtimeData)
        if (next.runtime.multiLabel.status === 'missing') {
          issues.push({
            code: 'missing-label-data',
            path: `pages[${pageIndex}].elements[${elementIndex}].props.dataVariable`,
            elementId: element.id,
            binding: next.runtime.multiLabel.path,
            message: `Missing label data: ${bindingToken(next.runtime.multiLabel.path)}`,
            severity: 'warning',
          })
        }
      }
      return next
    }),
  }))
  const runtimeDocument: RuntimeTemplateDocument = { ...input, pages }
  return { document: runtimeDocument, issues }
}
