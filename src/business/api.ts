import type { HiprintTemplate, PrintData, PrintField } from '../index.js'
import { checkBusinessTemplate } from '../printTemplate/businessTemplate.js'
import { parseTemplateFile } from '../printTemplate/templateFile.js'

export interface ScenarioSummary {
  code: string
  name: string
  category: string
  documentId: string
}
export interface PrintVersions {
  revision: number
  publishedRevision: number
}
export interface PrintScenario extends ScenarioSummary, PrintVersions {
  template: HiprintTemplate
  sample: PrintData
  fields: PrintField[]
}
export interface PrintDocument {
  template: HiprintTemplate
  printData: PrintData
  revision: number
}

export class PrintApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'PrintApiError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isSummary(value: unknown): value is ScenarioSummary {
  return isRecord(value) && ['code', 'name', 'category', 'documentId'].every(key => typeof value[key] === 'string' && value[key].trim())
}

function isField(value: unknown): value is PrintField {
  return isRecord(value) && typeof value.key === 'string' && !!value.key && typeof value.label === 'string' && typeof value.type === 'string'
    && (value.type !== 'array' ? value.children == null || (Array.isArray(value.children) && value.children.length === 0) : Array.isArray(value.children) && value.children.length > 0 && value.children.every(isField))
}

function isRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function versions(value: unknown): PrintVersions {
  if (!isRecord(value) || !isRevision(value.revision) || !isRevision(value.publishedRevision) || value.publishedRevision > value.revision)
    throw new Error('模板版本号无效')
  return { revision: value.revision, publishedRevision: value.publishedRevision }
}

export function createPrintApi(apiBase = '/api/print', request: typeof fetch = globalThis.fetch) {
  const root = `${apiBase.replace(/\/+$/, '')}/scenarios`
  const path = (code: string) => `/${encodeURIComponent(code)}`

  async function send(route: string, method = 'GET', body?: object): Promise<unknown> {
    const response = await request(root + route, {
      method,
      cache: 'no-store',
      ...body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    })
    const value: unknown = await response.json().catch(() => null)
    if (!response.ok)
      throw new PrintApiError(isRecord(value) && typeof value.message === 'string' ? value.message : `打印接口请求失败 HTTP ${response.status}`, response.status)
    if (!isRecord(value) || !('data' in value))
      throw new Error('打印接口应返回包含 data 的 JSON 对象')
    return value.data
  }

  return {
    async list(): Promise<ScenarioSummary[]> {
      const result = await send('')
      if (!Array.isArray(result) || !result.every(isSummary))
        throw new Error('单据列表格式错误')
      return result
    },
    async load(code: string): Promise<PrintScenario> {
      const value = await send(path(code))
      if (!isRecord(value) || !isSummary(value) || value.code !== code || !Array.isArray(value.fields) || !value.fields.every(isField) || !isRecord(value.sample))
        throw new Error('单据类型、字段或预览数据格式错误')
      return {
        ...value,
        ...versions(value),
        fields: value.fields,
        sample: value.sample,
        template: checkBusinessTemplate(value.template, value.fields),
      }
    },
    async saveDraft(code: string, template: HiprintTemplate, expectedRevision: number) {
      return versions(await send(`${path(code)}/draft`, 'PUT', { template, expectedRevision }))
    },
    async publish(code: string, expectedRevision: number) {
      return versions(await send(`${path(code)}/publish`, 'POST', { expectedRevision }))
    },
    async getDocument(code: string, documentId: string): Promise<PrintDocument> {
      const value = await send(`${path(code)}/documents/${encodeURIComponent(documentId)}`)
      if (!isRecord(value) || !isRecord(value.printData) || !isRevision(value.revision))
        throw new Error('正式打印数据格式错误')
      return { template: parseTemplateFile(value.template), printData: value.printData, revision: value.revision }
    },
  }
}
