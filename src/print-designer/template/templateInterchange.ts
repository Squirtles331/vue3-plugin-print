import type { TemplateDocument, TemplateIssue, TemplateResult } from '../types.js'
import { isRecord } from '../types.js'
import { serializeTemplateDocument, TEMPLATE_LIMITS, validateTemplateDocument } from './templateDocument.js'

export const TEMPLATE_INTERCHANGE_FORMAT = 'print-template-studio/template'
export const TEMPLATE_INTERCHANGE_VERSION = 2
interface TemplateInterchangeEnvelope {
  format: typeof TEMPLATE_INTERCHANGE_FORMAT
  formatVersion: typeof TEMPLATE_INTERCHANGE_VERSION
  exportedAt: string
  template: TemplateDocument
}
interface TemplateInterchangeResult extends TemplateResult {
  envelope: TemplateInterchangeEnvelope | null
}
interface TemplateInterchangeStringResult extends TemplateInterchangeResult {
  json: string | null
}
function clone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value)
  }
  return JSON.parse(JSON.stringify(value)) as T
}
function freshId(): string {
  return `tpl-import-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
function error(path: string, message: string): { document: null, issues: TemplateIssue[] } {
  return { document: null, issues: [{ path, message, severity: 'error' }] }
}
export function createTemplateInterchange(template: unknown): TemplateInterchangeResult {
  const result = serializeTemplateDocument(template)
  if (!result.valid || !result.document) {
    return { ...result, envelope: null }
  }
  return {
    ...result,
    envelope: {
      format: TEMPLATE_INTERCHANGE_FORMAT,
      formatVersion: TEMPLATE_INTERCHANGE_VERSION,
      exportedAt: new Date().toISOString(),
      template: result.document,
    },
  }
}
export function stringifyTemplateInterchange(template: unknown, space = 2): TemplateInterchangeStringResult {
  const result = createTemplateInterchange(template)
  if (!result.valid || !result.envelope) {
    return { ...result, json: null }
  }
  return { ...result, json: JSON.stringify(result.envelope, null, space) }
}
export function parseTemplateInterchange(input: unknown): { document: TemplateDocument | null, issues: TemplateIssue[] } {
  if (typeof input !== 'string') {
    return error('file', 'Template import must be JSON text.')
  }
  if (input.length > TEMPLATE_LIMITS.maxSerializedCharacters) {
    return error('file', `Template import exceeds ${TEMPLATE_LIMITS.maxSerializedCharacters} characters.`)
  }
  let envelope: unknown
  try {
    envelope = JSON.parse(input)
  }
  catch {
    return error('file', 'Template import is not valid JSON.')
  }
  if (!isRecord(envelope) || envelope.format !== TEMPLATE_INTERCHANGE_FORMAT) {
    return error('format', 'Template import uses an unsupported format.')
  }
  const formatVersion = Number(envelope.formatVersion)
  if (formatVersion !== TEMPLATE_INTERCHANGE_VERSION) {
    return error('formatVersion', `Template interchange version ${envelope.formatVersion ?? 'unknown'} is not supported.`)
  }
  const validation = validateTemplateDocument(envelope.template)
  if (!validation.valid || !validation.document) {
    return { document: null, issues: validation.issues }
  }
  const document = clone(validation.document)
  const now = new Date().toISOString()
  document.id = freshId()
  document.meta = { ...document.meta, createdAt: now, updatedAt: now }
  return { document, issues: [] }
}
export function downloadTemplateInterchange(template: unknown, filename = 'print-template.json') {
  const result = stringifyTemplateInterchange(template)
  if (!result.valid) {
    return result
  }
  if (!result.json || typeof document === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') {
    return { ...result, downloaded: false }
  }
  const anchor = document.createElement('a')
  const url = URL.createObjectURL(new Blob([result.json], { type: 'application/json' }))
  anchor.href = url
  anchor.download = filename.endsWith('.json') ? filename : `${filename}.json`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
  return { ...result, downloaded: true }
}
