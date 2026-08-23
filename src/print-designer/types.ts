import type { Component, CSSProperties, Plugin } from 'vue'

export type JsonPrimitive = boolean | null | number | string
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[]
export interface JsonObject {
  [key: string]: JsonValue
}
export type UnknownRecord = Record<string, unknown>
export function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
export interface RuntimeDataPathResult {
  found: boolean
  value: unknown
  path: string
}
export type PrintElementType = 'text' | 'image' | 'table' | 'barcode' | 'qrcode' | 'pageNumber' | 'line' | 'rect' | 'circle' | 'multiLabel'

export type ElementStyle = CSSProperties & Record<string, string | number | undefined>

export interface ElementProperties extends UnknownRecord {
  autoHeight?: boolean
  autoPaginate?: boolean
  blankHeaders?: boolean
  cellPadding?: number
  cols?: number
  columns?: unknown[]
  dataVariable?: string
  direction?: 'row' | 'column'
  displayValue?: boolean
  eccLevel?: 'L' | 'M' | 'Q' | 'H'
  footerData?: unknown[]
  footerDataVariable?: string
  footerHeight?: number
  format?: string
  gapX?: number
  gapY?: number
  headerHeight?: number
  keepAspectRatio?: boolean
  margin?: number
  placeholder?: string
  primaryPath?: string
  rowHeight?: number
  rowHeights?: { body: Record<string, number>, footer: Record<string, number> }
  rows?: number
  sampleData?: unknown[]
  secondaryPath?: string
  showFooter?: boolean
  showHeader?: boolean
  src?: string
  summaryFields?: {
    quantityPath?: string
    amountPath?: string
  }
  tertiaryPath?: string
  textFontSize?: number
  textMargin?: number
  tfootRepeat?: boolean
  totalPages?: number
  transform?: UnknownRecord
  whiteSpace?: string
  writingMode?: string
}
export interface TemplateMeta {
  name: string
  unit: 'mm'
  createdAt: string
  updatedAt: string
}
export interface TemplatePaperSettings {
  preset: string
  widthMm: number
  heightMm: number
  orientation: 'portrait' | 'landscape'
}
export interface TemplateMarginSettings {
  top: number
  right: number
  bottom: number
  left: number
}
export interface TemplatePageSettings {
  paper: TemplatePaperSettings
  margin: TemplateMarginSettings
  background: string
  cornerMarks?: {
    visible: boolean
  }
  headerLine?: {
    visible: boolean
    offsetMm: number
  }
  footerLine?: {
    visible: boolean
    offsetMm: number
  }
  printMarks?: {
    visible: boolean
  }
}
export interface TemplateElementStyle extends UnknownRecord {
  fontFamily?: string
  fontSize?: number
  fontWeight?: 'normal' | 'bold'
  fontStyle?: 'normal' | 'italic'
  color?: string
  backgroundColor?: string
  textAlign?: 'left' | 'center' | 'right'
}
export interface TemplateElement extends UnknownRecord {
  id: string
  pageId: string
  type: PrintElementType
  name: string
  x: number
  y: number
  width: number
  height: number
  content: string
  variable: string
  visible: boolean
  printable: boolean
  locked: boolean
  repeatPerPage: boolean
  rotation: number
  zIndex: number
  editorHints?: {
    omitRows: boolean
    rowCount: number
  }
  props: ElementProperties
  style: ElementStyle
}
export type TemplateElementPatch = Partial<Pick<TemplateElement, | 'content'
  | 'editorHints'
  | 'height'
  | 'id'
  | 'locked'
  | 'name'
  | 'pageId'
  | 'printable'
  | 'props'
  | 'repeatPerPage'
  | 'rotation'
  | 'style'
  | 'type'
  | 'variable'
  | 'visible'
  | 'width'
  | 'x'
  | 'y'
  | 'zIndex'>>
export interface TemplateGroup {
  id: string
  name: string
  elementIds: string[]
}
export interface TemplatePage {
  id: string
  title: string
  elements: TemplateElement[]
  groups: TemplateGroup[]
}

export interface EditorPage extends TemplatePage {
  isCurrent: boolean
  orientation?: string
  size?: string
}

export interface EditorPageState {
  [key: string]: unknown
  id: string
  title: string
  size?: string
  orientation?: string
  isCurrent: boolean
  groups: TemplateGroup[]
}

export interface EditorPageSnapshot {
  currentPageId: string
  objectsById: Record<string, TemplateElement>
  pageObjectMap: Record<string, string[]>
  pages: EditorPageState[]
}

export interface EditorTemplateElement extends TemplateElement {
  selected?: boolean
}
export interface TemplateDocument {
  schemaVersion: 2
  id: string
  meta: TemplateMeta
  pageSettings: TemplatePageSettings
  pages: TemplatePage[]
}
export interface TemplateIssue {
  code?: string
  path: string
  message: string
  severity: 'warning' | 'error'
  elementId?: string
  binding?: string
}
export type RuntimeBindingStatus = 'resolved' | 'missing' | 'authored' | 'empty'
export interface RuntimeResolvedValue {
  value: string
  status: RuntimeBindingStatus
  path: string
}
export interface RuntimeTableResult {
  columns: unknown[]
  rows: unknown[]
  footerRows: unknown[]
  dataStatus: RuntimeBindingStatus
  dataPath: string
  footerStatus: RuntimeBindingStatus
  footerPath: string
  issues: TemplateIssue[]
  allRows?: unknown[]
  rowOffset?: number
}
export interface RuntimeMultiLabelResult {
  rows: unknown[]
  status: RuntimeBindingStatus
  path: string
}
export interface RuntimeElementState {
  value?: RuntimeResolvedValue
  table?: RuntimeTableResult
  multiLabel?: RuntimeMultiLabelResult
}
export interface RuntimeTemplateElement extends TemplateElement {
  runtime: RuntimeElementState
}
export interface RuntimeTemplatePage extends Omit<TemplatePage, 'elements'> {
  elements: RuntimeTemplateElement[]
}
export interface RuntimeTemplateDocument extends Omit<TemplateDocument, 'pages'> {
  pages: RuntimeTemplatePage[]
}
export interface PaginatedRuntimePage extends RuntimeTemplatePage {
  sourcePageId: string
  runtime: {
    pageNumber: number
    pageCount: number
  }
}
export interface PaginatedRuntimeDocument {
  pages: PaginatedRuntimePage[]
  pageCount: number
}
export type RuntimeTemplateResult
  = | { document: RuntimeTemplateDocument, issues: TemplateIssue[] }
    | { document: null, issues: TemplateIssue[] }
export interface NormalizedPrintPolicy {
  allowIncomplete: boolean
}
export interface PrintRuntimeResult {
  valid: boolean
  document: TemplateDocument | null
  runtimeDocument: RuntimeTemplateDocument | null
  issues: TemplateIssue[]
  templateIssues: TemplateIssue[]
  runtimeIssues: TemplateIssue[]
  policy: NormalizedPrintPolicy
}
export interface TemplateResult {
  valid: boolean
  document: TemplateDocument | null
  issues: TemplateIssue[]
}
export interface TemplateSummary {
  id: string
  name: string
  updatedAt: string
}
export interface TemplateLoadResult {
  document: TemplateDocument | null
  issues: TemplateIssue[]
}
export interface TemplateRepository {
  create?: (overrides?: Partial<TemplateDocument>) => Promise<TemplateDocument>
  list: () => Promise<TemplateSummary[]>
  get: (id: string) => Promise<TemplateDocument | null>
  save: (document: TemplateDocument) => Promise<TemplateDocument>
  delete: (id: string) => Promise<boolean>
  clear?: () => Promise<void>
}
export interface RuntimeDataDraftRepository {
  get: (templateId: string) => Promise<UnknownRecord | null>
  save: (templateId: string, runtimeData: UnknownRecord) => Promise<UnknownRecord>
  delete: (templateId: string) => Promise<boolean>
}
export type ElementPresetBlueprint = Omit<TemplateElement, 'id' | 'pageId' | 'zIndex'>
export interface ElementPreset {
  id: string
  name: string
  type: PrintElementType
  createdAt: string
  updatedAt: string
  blueprint: ElementPresetBlueprint
}
export interface ElementPresetRepository {
  create: (input: { name: string, element: TemplateElement }) => Promise<ElementPreset>
  list: () => Promise<ElementPreset[]>
  get: (id: string) => Promise<ElementPreset | null>
  rename: (id: string, name: string) => Promise<ElementPreset>
  delete: (id: string) => Promise<boolean>
}
export interface StarterTemplateThumbnailBlock {
  x: number
  y: number
  w: number
  h: number
  tone?: 'strong' | 'accent' | 'soft' | 'outline'
}
export interface StarterTemplateCatalogItem {
  id: string
  category: string
  categoryLabel: string
  name: string
  description: string
  thumbnail: {
    blocks: StarterTemplateThumbnailBlock[]
  }
}
export interface PrintPolicy {
  allowIncomplete?: boolean
}
export type PrintTemplateStudioErrorCode
  = | 'TEMPLATE_INVALID'
    | 'IMPORT_INVALID'
    | 'REPOSITORY_FAILED'
    | 'RUNTIME_DATA_INVALID'
    | 'PRINT_PREFLIGHT_FAILED'
    | 'PRINT_RESOURCE_FAILED'
export interface PrintTemplateStudioErrorPayload {
  code: PrintTemplateStudioErrorCode
  scope: string
  message: string
  issues?: TemplateIssue[]
  cause?: unknown
}
export interface PrintTemplateStudioEditorInstance {
  loadTemplate: (document: TemplateDocument, options?: { force?: boolean }) => Promise<TemplateLoadResult | null>
  getTemplate: () => TemplateResult
  setRuntimeData: (data: UnknownRecord) => void
  print: (data?: UnknownRecord) => Promise<void>
}
export interface PrintTemplateStudioInstance {
  whenReady: () => Promise<PrintTemplateStudioEditorInstance>
  loadTemplate: (document: TemplateDocument, options?: { force?: boolean }) => Promise<TemplateLoadResult | null>
  getTemplate: () => TemplateResult
  setRuntimeData: (data: UnknownRecord) => void
  print: (data?: UnknownRecord) => Promise<void>
}
export interface PrintTemplateStudioProps {
  template?: TemplateDocument | null
  runtimeData?: UnknownRecord
  repository?: TemplateRepository | null
  storageNamespace?: string
  height?: string | number
  printPolicy?: PrintPolicy
}
export type PrintTemplateStudioComponent = Component<PrintTemplateStudioProps>
export type PrintTemplateStudioPlugin = Plugin
