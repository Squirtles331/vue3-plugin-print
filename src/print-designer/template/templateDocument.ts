import type { ElementProperties, ElementStyle, TemplateDocument, TemplateElement, TemplateGroup, TemplateIssue, TemplatePage, TemplatePageSettings, TemplateResult, UnknownRecord } from '../types.js'
import { createElement, getElementSizeRule, isElementType } from '../core/elementFactory.js'
import { validateElementProperties } from '../core/propertyCapabilities.js'
import { normalizeTableRowHeights, normalizeTableRows } from '../core/tableModel.js'
import { isRecord } from '../types.js'

export const TEMPLATE_SCHEMA_VERSION = 2
export const TEMPLATE_LIMITS = Object.freeze({
  maxPages: 100,
  maxElementsPerPage: 500,
  maxElements: 2000,
  maxSerializedCharacters: 5 * 1024 * 1024,
  maxStringCharacters: 2 * 1024 * 1024,
})
const DEFAULT_PAPER = {
  preset: 'A4',
  widthMm: 210,
  heightMm: 297,
  orientation: 'portrait',
}
const DEFAULT_MARGIN = { top: 8, right: 8, bottom: 8, left: 8 }
function clone<T>(value: T): T {
  const rawValue = toRaw(value)
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(rawValue)
    }
    catch {
      // JSON template data should still serialize even if a reactive proxy leaks in.
    }
  }
  return JSON.parse(JSON.stringify(rawValue)) as T
}
function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}
function optionalText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}
function numeric(value: unknown, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}
function boundedNumber(value: unknown, fallback: number, min: number, max: number, precision = 2): number {
  const parsed = numeric(value, fallback)
  return +Math.min(max, Math.max(min, parsed)).toFixed(precision)
}
function boolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}
function object(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as UnknownRecord : {}
}
function newId(prefix = 'tpl'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
function toElementStyle(value: unknown): ElementStyle {
  return clone(object(value)) as ElementStyle
}
function toElementProperties(value: unknown): ElementProperties {
  return clone(object(value)) as ElementProperties
}
function normalizePageGroups(sourceGroups: unknown, elements: readonly TemplateElement[]): TemplateGroup[] {
  if (!Array.isArray(sourceGroups)) {
    return []
  }
  const knownElementIds = new Set(elements.map(element => element.id))
  const claimedElementIds = new Set<string>()
  const groupIds = new Set<string>()
  return sourceGroups.reduce<TemplateGroup[]>((groups, value, index) => {
    const source = object(value)
    const id = text(source.id, `group-${index + 1}`)
    if (groupIds.has(id)) {
      return groups
    }
    const elementIds = [...new Set(Array.isArray(source.elementIds) ? source.elementIds.map(item => String(item || '').trim()) : [])]
      .filter(elementId => elementId && knownElementIds.has(elementId) && !claimedElementIds.has(elementId))
    if (elementIds.length < 2) {
      return groups
    }
    groupIds.add(id)
    elementIds.forEach(elementId => claimedElementIds.add(elementId))
    groups.push({
      id,
      name: text(source.name, `Group ${groups.length + 1}`),
      elementIds,
    })
    return groups
  }, [])
}
function stripEditorState(page: unknown, index: number): TemplatePage {
  const source = object(page)
  const { elements = [], groups = [], isCurrent, size, orientation, thumbnail, selected, hovered, editing, interactionState, ...pageData } = source
  const id = text(pageData.id, `page-${index + 1}`)
  const normalizedElements = Array.isArray(elements) ? elements.map((element, elementIndex) => normalizeElement(element, elementIndex, id)) : []
  return {
    ...clone(pageData),
    id,
    title: text(pageData.title, `Page ${index + 1}`),
    elements: normalizedElements,
    groups: normalizePageGroups(groups, normalizedElements),
  }
}
function normalizeTableProps(sourceProps: unknown): ElementProperties {
  const source = object(sourceProps)
  const props = source
  const normalizeColumn = (column: unknown) => {
    const value = object(column)
    return {
      ...value,
      key: optionalText(value.key),
      valuePath: optionalText(value.valuePath || value.key),
      title: optionalText(value.title || value.key),
      width: boundedNumber(value.width, 20, 1, 240, 2),
      align: value.align === 'left' || value.align === 'center' || value.align === 'right' ? value.align : 'left',
      ...(Object.keys(object(value.formatter)).length ? { formatter: object(value.formatter) } : {}),
    }
  }
  const columns = Array.isArray(props.columns) ? props.columns : null
  const sampleData = Array.isArray(props.sampleData) ? props.sampleData : null
  const footerData = Array.isArray(props.footerData) ? props.footerData : null
  const normalizedColumns = columns ? columns.map(normalizeColumn) : []
  const result: ElementProperties = {}
  Object.entries(props).forEach(([key, value]) => {
    result[key] = clone(value)
  })
  if (columns)
    result.columns = normalizedColumns
  if (sampleData)
    result.sampleData = normalizedColumns.length ? normalizeTableRows(sampleData, normalizedColumns) : sampleData
  if (footerData)
    result.footerData = normalizedColumns.length ? normalizeTableRows(footerData, normalizedColumns) : footerData
  if (props.rowHeights != null)
    result.rowHeights = normalizeTableRowHeights(props.rowHeights)
  result.dataVariable = optionalText(props.dataVariable)
  result.footerDataVariable = optionalText(props.footerDataVariable)
  result.transform = object(props.transform)
  return result
}
function normalizeTableEditorHints(source: UnknownRecord): { omitRows: boolean, rowCount: number } {
  const hints = object(source.editorHints)
  return {
    omitRows: boolean(hints.omitRows, true),
    rowCount: boundedNumber(hints.rowCount, 10, 1, 500, 0),
  }
}
function normalizeElement(element: unknown, index: number, pageId: string): TemplateElement {
  const source = object(element)
  const { selected, hovered, editing, interactionState, ...elementData } = source
  const type = text(source.type)
  if (!isElementType(type)) {
    return {
      ...clone(elementData),
      id: text(source.id, `${pageId}-element-${index + 1}`),
      pageId,
      type,
      style: toElementStyle(source.style),
      props: toElementProperties(source.props),
    } as TemplateElement
  }
  const sourceProps = object(source.props)
  const normalizedProps = type === 'table' ? normalizeTableProps(sourceProps) : toElementProperties(sourceProps)
  const normalizedStyle = object(source.style)
  const normalized = createElement(type, {
    ...elementData,
    id: text(source.id, `${pageId}-element-${index + 1}`),
    pageId,
    ...(source.x != null ? { x: source.x } : {}),
    ...(source.y != null ? { y: source.y } : {}),
    rotation: source.rotation,
    variable: source.variable,
    visible: source.visible,
    locked: source.locked,
    printable: source.printable,
    style: toElementStyle(normalizedStyle),
    props: normalizedProps,
    ...(type === 'table' ? { editorHints: normalizeTableEditorHints(source) } : {}),
  } as Partial<TemplateElement>)
  return {
    ...normalized,
    id: text(source.id, `${pageId}-element-${index + 1}`),
    pageId,
    name: text(source.name, normalized.name),
    content: source.content == null ? '' : String(source.content),
    variable: optionalText(source.variable),
    visible: boolean(source.visible, true),
    locked: boolean(source.locked, false),
    printable: boolean(source.printable, true),
    repeatPerPage: boolean(source.repeatPerPage, false),
    rotation: boundedNumber(source.rotation, 0, -360, 360, 2),
    zIndex: Math.max(0, Math.round(numeric(source.zIndex, index))),
    style: {
      ...normalized.style,
      opacity: boundedNumber(normalizedStyle.opacity, numeric(normalized.style.opacity, 1), 0, 1, 3),
    },
    ...(type === 'table' ? { editorHints: normalizeTableEditorHints(source) } : {}),
  }
}
function normalizePageSettings(value: unknown = {}): TemplatePageSettings {
  const source = object(value)
  const paper = object(source.paper)
  const margin = object(source.margin)
  const widthMm = boundedNumber(paper.widthMm, DEFAULT_PAPER.widthMm, 20, 1000, 1)
  const heightMm = boundedNumber(paper.heightMm, DEFAULT_PAPER.heightMm, 20, 1500, 1)
  const cornerMarks = object(source.cornerMarks)
  const headerLine = object(source.headerLine)
  const footerLine = object(source.footerLine)
  const printMarks = object(source.printMarks)
  return {
    paper: {
      preset: text(paper.preset, DEFAULT_PAPER.preset),
      widthMm,
      heightMm,
      orientation: widthMm > heightMm ? 'landscape' : 'portrait',
    },
    margin: {
      top: boundedNumber(margin.top, DEFAULT_MARGIN.top, 0, 200, 1),
      right: boundedNumber(margin.right, DEFAULT_MARGIN.right, 0, 200, 1),
      bottom: boundedNumber(margin.bottom, DEFAULT_MARGIN.bottom, 0, 200, 1),
      left: boundedNumber(margin.left, DEFAULT_MARGIN.left, 0, 200, 1),
    },
    background: text(source.background, '#ffffff'),
    cornerMarks: {
      visible: boolean(cornerMarks.visible, true),
    },
    headerLine: {
      visible: boolean(headerLine.visible, false),
      offsetMm: boundedNumber(headerLine.offsetMm, 26.5, 0, 200, 1),
    },
    footerLine: {
      visible: boolean(footerLine.visible, false),
      offsetMm: boundedNumber(footerLine.offsetMm, 26.5, 0, 200, 1),
    },
    printMarks: {
      visible: boolean(printMarks.visible, false),
    },
  }
}
function normalizeSource(source: unknown): TemplateDocument {
  if (!source || typeof source !== 'object') {
    return createBlankTemplateDocument()
  }
  const rawTemplate = object(source)
  const meta = object(rawTemplate.meta)
  const pages = Array.isArray(rawTemplate.pages) ? rawTemplate.pages : []
  const now = new Date().toISOString()
  return {
    schemaVersion: TEMPLATE_SCHEMA_VERSION,
    id: text(rawTemplate.id, newId()),
    meta: {
      name: text(meta.name, 'Untitled print template'),
      unit: 'mm',
      createdAt: text(meta.createdAt, now),
      updatedAt: text(meta.updatedAt, now),
    },
    pageSettings: normalizePageSettings(rawTemplate.pageSettings),
    pages: pages.length ? pages.map(stripEditorState) : [createBlankPage()],
  }
}
function addRawBoundedIssues(rawTemplate: unknown, issues: TemplateIssue[]): void {
  const source = object(rawTemplate)
  const pages = Array.isArray(source.pages) ? source.pages : []
  const totalElements = pages.reduce((total, page) => {
    const elements = object(page).elements
    return total + (Array.isArray(elements) ? elements.length : 0)
  }, 0)
  if (pages.length > TEMPLATE_LIMITS.maxPages) {
    issues.push({ path: 'pages', message: `模板最多支持 ${TEMPLATE_LIMITS.maxPages} 个设计页。`, severity: 'error' })
  }
  if (totalElements > TEMPLATE_LIMITS.maxElements) {
    issues.push({ path: 'pages', message: `模板最多支持 ${TEMPLATE_LIMITS.maxElements} 个元素。`, severity: 'error' })
  }
  pages.forEach((page, pageIndex) => {
    const pageSource = object(page)
    const elements = Array.isArray(pageSource.elements) ? pageSource.elements : []
    if (elements.length > TEMPLATE_LIMITS.maxElementsPerPage) {
      issues.push({ path: `pages[${pageIndex}].elements`, message: `每个设计页最多支持 ${TEMPLATE_LIMITS.maxElementsPerPage} 个元素。`, severity: 'error' })
    }
    elements.forEach((element, elementIndex) => {
      const elementSource = object(element)
      const rule = getElementSizeRule(elementSource.type)
      if (!rule) {
        return
      }
      ['x', 'y', 'width', 'height', 'rotation', 'zIndex'].forEach((key) => {
        const value = elementSource[key]
        if (value != null && !Number.isFinite(Number(value))) {
          issues.push({ path: `pages[${pageIndex}].elements[${elementIndex}].${key}`, message: `${key} 必须是数值。`, severity: 'error' })
        }
      })
      if (elementSource.width != null && (Number(elementSource.width) < rule.minWidth || Number(elementSource.width) > rule.maxWidth)) {
        issues.push({ path: `pages[${pageIndex}].elements[${elementIndex}].width`, message: `width 必须介于 ${rule.minWidth} 和 ${rule.maxWidth} 之间。`, severity: 'error' })
      }
      if (elementSource.height != null && (Number(elementSource.height) < rule.minHeight || Number(elementSource.height) > rule.maxHeight)) {
        issues.push({ path: `pages[${pageIndex}].elements[${elementIndex}].height`, message: `height 必须介于 ${rule.minHeight} 和 ${rule.maxHeight} 之间。`, severity: 'error' })
      }
    })
  })
}
const REMOVED_PAGE_SETTINGS_FIELDS = [
  'paperSize',
  'pageWidthMm',
  'pageHeightMm',
  'widthMm',
  'heightMm',
  'marginXMm',
  'marginYMm',
  'marginX',
  'marginY',
  'pageBackground',
  'pageCornerVisible',
  'headerLineVisible',
  'footerLineVisible',
  'headerOffsetMm',
  'footerOffsetMm',
  'printMarksVisible',
]
const REMOVED_ELEMENT_FIELDS = [
  'display',
  'isLocked',
  'isPrint',
  'angle',
  'left',
  'top',
  'dataKey',
  'imageUrl',
  'codeFormat',
  'errorCorrectionLevel',
  'pageNumberFormat',
  'opacity',
]
const REMOVED_TABLE_PROP_FIELDS = [
  'headers',
  'rows',
  'footerRows',
  'data',
  'dataKey',
  'footerKey',
  'columnKey',
  'columnsVariable',
  'transformConfig',
  'customScript',
  'customScriptVariable',
  'designOmitRows',
  'designRowCount',
  'embeddedCellTextPosition',
  'embeddedCellTextLayer',
]
const REMOVED_TABLE_COLUMN_FIELDS = ['field', 'header', 'format']
function addRemovedFieldIssues(rawTemplate: unknown, issues: TemplateIssue[]): void {
  const source = object(rawTemplate)
  const pageSettings = object(source.pageSettings)
  REMOVED_PAGE_SETTINGS_FIELDS.forEach((field) => {
    if (Object.hasOwn(pageSettings, field)) {
      issues.push({ path: `pageSettings.${field}`, message: `字段 ${field} 不属于当前模板格式。`, severity: 'error' })
    }
  });
  (Array.isArray(source.pages) ? source.pages : []).forEach((page, pageIndex) => {
    const elements = object(page).elements;
    (Array.isArray(elements) ? elements : []).forEach((element, elementIndex) => {
      const elementSource = object(element)
      REMOVED_ELEMENT_FIELDS.forEach((field) => {
        if (Object.hasOwn(object(element), field)) {
          issues.push({ path: `pages[${pageIndex}].elements[${elementIndex}].${field}`, message: `字段 ${field} 不属于当前模板格式。`, severity: 'error' })
        }
      })
      if (elementSource.type !== 'table') {
        return
      }
      const props = object(elementSource.props)
      REMOVED_TABLE_PROP_FIELDS.forEach((field) => {
        if (Object.hasOwn(props, field)) {
          issues.push({ path: `pages[${pageIndex}].elements[${elementIndex}].props.${field}`, message: `字段 ${field} 不属于当前表格格式。`, severity: 'error' })
        }
      });
      (Array.isArray(props.columns) ? props.columns : []).forEach((column, columnIndex) => {
        REMOVED_TABLE_COLUMN_FIELDS.forEach((field) => {
          if (Object.hasOwn(object(column), field)) {
            issues.push({ path: `pages[${pageIndex}].elements[${elementIndex}].props.columns[${columnIndex}].${field}`, message: `字段 ${field} 不属于当前表格列格式。`, severity: 'error' })
          }
        })
      })
    })
  })
}
function addRawGroupIssues(rawTemplate: unknown, issues: TemplateIssue[]): void {
  const source = object(rawTemplate)
  const claimedElementIds = new Set<string>()
  const groupIds = new Set<string>();
  (Array.isArray(source.pages) ? source.pages : []).forEach((page, pageIndex) => {
    const pageSource = object(page)
    const elements = Array.isArray(pageSource.elements) ? pageSource.elements : []
    const elementIds = new Set(elements.map(element => String(object(element).id || '').trim()).filter(Boolean))
    const groups = Array.isArray(pageSource.groups) ? pageSource.groups : []
    groups.forEach((group, groupIndex) => {
      const path = `pages[${pageIndex}].groups[${groupIndex}]`
      const groupSource = object(group)
      const id = String(groupSource.id || '').trim()
      if (!id || groupIds.has(id)) {
        issues.push({ path: `${path}.id`, message: '分组 ID 必须唯一。', severity: 'error' })
      }
      groupIds.add(id)
      const ids = Array.isArray(groupSource.elementIds) ? groupSource.elementIds.map(item => String(item || '').trim()) : []
      if (ids.length < 2 || new Set(ids).size !== ids.length) {
        issues.push({ path: `${path}.elementIds`, message: '一个分组必须包含至少两个不同元素。', severity: 'error' })
      }
      ids.forEach((elementId) => {
        if (!elementIds.has(elementId)) {
          issues.push({ path: `${path}.elementIds`, message: '分组成员必须属于同一个设计页。', severity: 'error' })
        }
        if (claimedElementIds.has(elementId)) {
          issues.push({ path: `${path}.elementIds`, message: '一个元素只能属于一个分组。', severity: 'error' })
        }
        claimedElementIds.add(elementId)
      })
    })
  })
}
function addStringSizeIssues(value: unknown, path: string, issues: TemplateIssue[], visited = new WeakSet<object>()): void {
  if (typeof value === 'string' && value.length > TEMPLATE_LIMITS.maxStringCharacters) {
    issues.push({ path, message: `字段内容不能超过 ${TEMPLATE_LIMITS.maxStringCharacters} 个字符。`, severity: 'error' })
    return
  }
  if (!value || typeof value !== 'object' || visited.has(value)) {
    return
  }
  visited.add(value)
  Object.entries(value).forEach(([key, child]) => addStringSizeIssues(child, `${path}.${key}`, issues, visited))
}
export function createBlankPage(): TemplatePage {
  return {
    id: 'page-1',
    title: 'Page 1',
    elements: [],
    groups: [],
  }
}
export function createBlankTemplateDocument(overrides: UnknownRecord = {}): TemplateDocument {
  const now = new Date().toISOString()
  const document = {
    schemaVersion: TEMPLATE_SCHEMA_VERSION,
    id: newId(),
    meta: {
      name: 'Untitled print template',
      unit: 'mm',
      createdAt: now,
      updatedAt: now,
    },
    pageSettings: normalizePageSettings(),
    pages: [createBlankPage()],
  }
  return normalizeSource({ ...document, ...clone(overrides) })
}
function addRequiredFieldIssue(issues: TemplateIssue[], source: UnknownRecord, field: string, path: string, predicate: (value: unknown) => boolean): void {
  if (!Object.hasOwn(source, field) || !predicate(source[field])) {
    issues.push({ path, message: '模板字段缺失或类型不正确。', severity: 'error' })
  }
}
function addUnexpectedFieldIssues(issues: TemplateIssue[], source: UnknownRecord, allowed: readonly string[], path: string): void {
  const allowedFields = new Set(allowed)
  Object.keys(source).filter(field => !allowedFields.has(field)).forEach((field) => {
    issues.push({ path: path ? `${path}.${field}` : field, message: `字段 ${field} 不属于当前模板格式。`, severity: 'error' })
  })
}
function addCanonicalStructureIssues(rawTemplate: UnknownRecord, issues: TemplateIssue[]): void {
  const nonEmptyString = (value: unknown): boolean => typeof value === 'string' && value.trim().length > 0
  const stringValue = (value: unknown): boolean => typeof value === 'string'
  const finiteNumber = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value)
  const booleanValue = (value: unknown): boolean => typeof value === 'boolean'
  const recordValue = (value: unknown): boolean => isRecord(value)
  addUnexpectedFieldIssues(issues, rawTemplate, ['schemaVersion', 'id', 'meta', 'pageSettings', 'pages'], '')
  addRequiredFieldIssue(issues, rawTemplate, 'id', 'id', nonEmptyString)
  addRequiredFieldIssue(issues, rawTemplate, 'meta', 'meta', recordValue)
  addRequiredFieldIssue(issues, rawTemplate, 'pageSettings', 'pageSettings', recordValue)
  addRequiredFieldIssue(issues, rawTemplate, 'pages', 'pages', Array.isArray)

  const meta = object(rawTemplate.meta)
  addUnexpectedFieldIssues(issues, meta, ['name', 'unit', 'createdAt', 'updatedAt'], 'meta')
  addRequiredFieldIssue(issues, meta, 'name', 'meta.name', nonEmptyString)
  addRequiredFieldIssue(issues, meta, 'unit', 'meta.unit', value => value === 'mm')
  addRequiredFieldIssue(issues, meta, 'createdAt', 'meta.createdAt', nonEmptyString)
  addRequiredFieldIssue(issues, meta, 'updatedAt', 'meta.updatedAt', nonEmptyString)

  const pageSettings = object(rawTemplate.pageSettings)
  const paper = object(pageSettings.paper)
  const margin = object(pageSettings.margin)
  addUnexpectedFieldIssues(issues, pageSettings, ['paper', 'margin', 'background', 'cornerMarks', 'headerLine', 'footerLine', 'printMarks'], 'pageSettings')
  addUnexpectedFieldIssues(issues, paper, ['preset', 'widthMm', 'heightMm', 'orientation'], 'pageSettings.paper')
  addUnexpectedFieldIssues(issues, margin, ['top', 'right', 'bottom', 'left'], 'pageSettings.margin')
  addRequiredFieldIssue(issues, pageSettings, 'paper', 'pageSettings.paper', recordValue)
  addRequiredFieldIssue(issues, pageSettings, 'margin', 'pageSettings.margin', recordValue)
  addRequiredFieldIssue(issues, pageSettings, 'background', 'pageSettings.background', stringValue)
  addRequiredFieldIssue(issues, paper, 'preset', 'pageSettings.paper.preset', nonEmptyString)
  addRequiredFieldIssue(issues, paper, 'widthMm', 'pageSettings.paper.widthMm', finiteNumber)
  addRequiredFieldIssue(issues, paper, 'heightMm', 'pageSettings.paper.heightMm', finiteNumber)
  addRequiredFieldIssue(issues, paper, 'orientation', 'pageSettings.paper.orientation', value => value === 'portrait' || value === 'landscape')
  ;(['top', 'right', 'bottom', 'left'] as const).forEach(field => addRequiredFieldIssue(issues, margin, field, `pageSettings.margin.${field}`, finiteNumber))

  const pages = Array.isArray(rawTemplate.pages) ? rawTemplate.pages : []
  if (!pages.length) {
    issues.push({ path: 'pages', message: '模板至少需要一个设计页。', severity: 'error' })
  }
  pages.forEach((page, pageIndex) => {
    const pageSource = object(page)
    const pagePath = `pages[${pageIndex}]`
    addUnexpectedFieldIssues(issues, pageSource, ['id', 'title', 'elements', 'groups'], pagePath)
    addRequiredFieldIssue(issues, pageSource, 'id', `${pagePath}.id`, nonEmptyString)
    addRequiredFieldIssue(issues, pageSource, 'title', `${pagePath}.title`, stringValue)
    addRequiredFieldIssue(issues, pageSource, 'elements', `${pagePath}.elements`, Array.isArray)
    addRequiredFieldIssue(issues, pageSource, 'groups', `${pagePath}.groups`, Array.isArray)
    const elements = Array.isArray(pageSource.elements) ? pageSource.elements : []
    elements.forEach((element, elementIndex) => {
      const elementSource = object(element)
      const path = `${pagePath}.elements[${elementIndex}]`
      addUnexpectedFieldIssues(issues, elementSource, ['id', 'pageId', 'type', 'name', 'x', 'y', 'width', 'height', 'content', 'variable', 'visible', 'printable', 'locked', 'repeatPerPage', 'rotation', 'zIndex', 'editorHints', 'props', 'style'], path)
      ;(['id', 'pageId', 'type', 'name', 'content', 'variable'] as const).forEach(field => addRequiredFieldIssue(issues, elementSource, field, `${path}.${field}`, stringValue))
      ;(['x', 'y', 'width', 'height', 'rotation', 'zIndex'] as const).forEach(field => addRequiredFieldIssue(issues, elementSource, field, `${path}.${field}`, finiteNumber))
      ;(['visible', 'printable', 'locked', 'repeatPerPage'] as const).forEach(field => addRequiredFieldIssue(issues, elementSource, field, `${path}.${field}`, booleanValue))
      addRequiredFieldIssue(issues, elementSource, 'props', `${path}.props`, recordValue)
      addRequiredFieldIssue(issues, elementSource, 'style', `${path}.style`, recordValue)
      if (elementSource.pageId !== pageSource.id) {
        issues.push({ path: `${path}.pageId`, message: '元素所属设计页与所在设计页不一致。', severity: 'error' })
      }
      if (elementSource.editorHints != null) {
        addUnexpectedFieldIssues(issues, object(elementSource.editorHints), ['omitRows', 'rowCount'], `${path}.editorHints`)
      }
    })
    const groups = Array.isArray(pageSource.groups) ? pageSource.groups : []
    groups.forEach((group, groupIndex) => {
      const groupSource = object(group)
      const path = `${pagePath}.groups[${groupIndex}]`
      addUnexpectedFieldIssues(issues, groupSource, ['id', 'name', 'elementIds'], path)
      addRequiredFieldIssue(issues, groupSource, 'id', `${path}.id`, nonEmptyString)
      addRequiredFieldIssue(issues, groupSource, 'name', `${path}.name`, stringValue)
      addRequiredFieldIssue(issues, groupSource, 'elementIds', `${path}.elementIds`, value => Array.isArray(value) && value.every(nonEmptyString))
    })
    const automaticTables = elements.filter(element => object(element).type === 'table' && object(object(element).props).autoPaginate === true)
    if (automaticTables.length > 1) {
      issues.push({ path: `${pagePath}.elements`, message: '每个设计页只能有一个自动分页表格。', severity: 'error' })
    }
  })
}
export function validateTemplateDocument(source: unknown): TemplateResult {
  const issues: TemplateIssue[] = []
  if (!isRecord(source)) {
    return { valid: false, document: null, issues: [{ path: 'document', message: '模板必须是 JSON 对象。', severity: 'error' }] }
  }
  const rawTemplate = object(source)
  if (rawTemplate.schemaVersion !== TEMPLATE_SCHEMA_VERSION) {
    return {
      valid: false,
      document: null,
      issues: [{
        path: 'schemaVersion',
        message: '模板格式不受支持。',
        severity: 'error',
      }],
    }
  }
  try {
    if (JSON.stringify(rawTemplate || {}).length > TEMPLATE_LIMITS.maxSerializedCharacters) {
      issues.push({ path: 'document', message: `模板内容不能超过 ${TEMPLATE_LIMITS.maxSerializedCharacters} 个序列化字符。`, severity: 'error' })
    }
  }
  catch {
    issues.push({ path: 'document', message: '模板必须是可序列化的 JSON 数据。', severity: 'error' })
  }
  addStringSizeIssues(rawTemplate, 'document', issues)
  addCanonicalStructureIssues(rawTemplate, issues)
  const rawMeta = object(rawTemplate.meta)
  if (rawMeta.unit && rawMeta.unit !== 'mm') {
    issues.push({ path: 'meta.unit', message: '模板单位必须是 mm。', severity: 'error' })
  }
  addRemovedFieldIssues(rawTemplate, issues)
  addRawBoundedIssues(rawTemplate, issues)
  addRawGroupIssues(rawTemplate, issues)
  const document = normalizeSource(source)
  const pageIds = new Set()
  const elementIds = new Set()
  document.pages.forEach((page, pageIndex) => {
    if (!page.id || pageIds.has(page.id)) {
      issues.push({ path: `pages[${pageIndex}].id`, message: '设计页 ID 必须唯一。', severity: 'error' })
    }
    pageIds.add(page.id);
    (page.elements || []).forEach((element, elementIndex) => {
      const path = `pages[${pageIndex}].elements[${elementIndex}]`
      if (!element?.id || elementIds.has(element.id)) {
        issues.push({ path: `${path}.id`, message: '元素 ID 必须唯一。', severity: 'error' })
      }
      elementIds.add(element.id)
      if (!isElementType(element?.type)) {
        issues.push({ path: `${path}.type`, message: `不支持的元素类型：${element?.type || 'unknown'}。`, severity: 'error' })
      }
      validateElementProperties(element).forEach((issue: TemplateIssue) => {
        issues.push({ ...issue, path: `${path}.${issue.path}` })
      })
    })
  })
  const paper = document.pageSettings.paper
  const margin = document.pageSettings.margin
  if (margin.left + margin.right >= paper.widthMm || margin.top + margin.bottom >= paper.heightMm) {
    issues.push({ path: 'pageSettings.margin', message: '页边距必须保留有效的可打印区域。', severity: 'error' })
  }
  const valid = !issues.some(item => item.severity === 'error')
  return { valid, document: valid ? document : null, issues }
}
export function serializeTemplateDocument(template: unknown, metadata: UnknownRecord = {}): TemplateResult {
  const rawTemplate = object(template)
  if (rawTemplate.schemaVersion !== TEMPLATE_SCHEMA_VERSION) {
    return validateTemplateDocument(template)
  }
  const inputIssues: TemplateIssue[] = []
  addRemovedFieldIssues(rawTemplate, inputIssues)
  if (inputIssues.length) {
    return { valid: false, document: null, issues: inputIssues }
  }
  const source = normalizeSource(template)
  const now = new Date().toISOString()
  const document = normalizeSource({
    ...source,
    ...clone(metadata),
    meta: {
      ...source.meta,
      ...object(metadata.meta),
      createdAt: object(metadata.meta).createdAt || source.meta.createdAt || now,
      updatedAt: now,
    },
  })
  return validateTemplateDocument(document)
}
