import type { TemplateDocument, TemplateIssue, TemplateRepository, UnknownRecord } from '../types.js'
import { isRecord } from '../types.js'
import { createBlankTemplateDocument, serializeTemplateDocument, validateTemplateDocument } from './templateDocument.js'

const DEFAULT_STORAGE_KEY = 'print-template-studio:templates:v2'
interface LocalTemplateRepositoryOptions {
  storage?: Storage | null
  key?: string
}
interface RestTemplateRepositoryOptions {
  baseUrl?: string
  fetchImpl?: typeof fetch
  getHeaders?: () => Record<string, string>
}
interface TemplateSummary {
  id: string
  name: string
  updatedAt: string
}
class TemplateValidationError extends Error {
  readonly issues: TemplateIssue[]

  constructor(message: string, issues: TemplateIssue[]) {
    super(message)
    this.issues = issues
  }
}
function clone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value)
  }
  return JSON.parse(JSON.stringify(value)) as T
}
function getBrowserStorage(): Storage | null {
  try {
    return globalThis.localStorage
  }
  catch {
    return null
  }
}
function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}
function readCollection(storage: Storage | null, key: string): Record<string, unknown> {
  if (!storage) {
    throw new Error('Browser template storage is not available.')
  }
  try {
    const value = storage.getItem(key)
    if (!value) {
      return {}
    }
    const collection: unknown = JSON.parse(value)
    if (!isRecord(collection)) {
      throw new Error('Template collection must be a JSON object.')
    }
    return collection
  }
  catch (error) {
    throw new Error(`Unable to read local template storage: ${errorMessage(error, 'stored templates are corrupted.')}`, { cause: error })
  }
}
function writeCollection(storage: Storage | null, key: string, collection: Record<string, unknown>): void {
  if (!storage) {
    throw new Error('Browser storage is not available.')
  }
  try {
    storage.setItem(key, JSON.stringify(collection))
  }
  catch (error) {
    throw new Error(`Unable to save local template storage: ${errorMessage(error, 'storage write failed.')}`, { cause: error })
  }
}
function normalizeRepositoryDocument(document: unknown): TemplateDocument {
  const result = validateTemplateDocument(document)
  if (!result.valid || !result.document)
    throw new TemplateValidationError('Stored template validation failed.', result.issues)
  return result.document
}
function templateSummary(value: unknown): TemplateSummary | null {
  if (!isRecord(value) || typeof value.id !== 'string')
    return null
  const meta = isRecord(value.meta) ? value.meta : {}
  return {
    id: value.id,
    name: typeof meta.name === 'string' && meta.name ? meta.name : 'Untitled print template',
    updatedAt: typeof meta.updatedAt === 'string' ? meta.updatedAt : '',
  }
}
export function createLocalTemplateRepository({ storage = getBrowserStorage(), key = DEFAULT_STORAGE_KEY }: LocalTemplateRepositoryOptions = {}): TemplateRepository {
  return {
    async create(overrides = {}) {
      return createBlankTemplateDocument({ ...overrides })
    },
    async list() {
      return Object.values(readCollection(storage, key))
        .map(templateSummary)
        .filter((summary): summary is TemplateSummary => summary !== null)
        .sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt)))
    },
    async get(id: string) {
      const document = readCollection(storage, key)[id]
      return document ? clone(normalizeRepositoryDocument(document)) : null
    },
    async save(document: TemplateDocument) {
      const result = serializeTemplateDocument(document)
      if (!result.valid || !result.document)
        throw new TemplateValidationError('Template validation failed.', result.issues)
      const collection = readCollection(storage, key)
      collection[result.document.id] = result.document
      writeCollection(storage, key, collection)
      return clone(result.document)
    },
    async delete(id: string) {
      const collection = readCollection(storage, key)
      if (!Object.hasOwn(collection, id)) {
        return false
      }
      delete collection[id]
      writeCollection(storage, key, collection)
      return true
    },
    async clear() {
      writeCollection(storage, key, {})
    },
  }
}
export function createRestTemplateRepository({ baseUrl, fetchImpl = globalThis.fetch, getHeaders = () => ({}) }: RestTemplateRepositoryOptions = {}): TemplateRepository {
  if (!baseUrl || typeof fetchImpl !== 'function') {
    throw new Error('A baseUrl and fetch implementation are required for the REST template repository.')
  }
  const normalizedBaseUrl = baseUrl.replace(/\/$/, '')
  const request = async (path: string, options: RequestInit = {}): Promise<unknown> => {
    let response: Response
    try {
      const headers = new Headers({ Accept: 'application/json', 'Content-Type': 'application/json', ...getHeaders() })
      new Headers(options.headers).forEach((value, name) => headers.set(name, value))
      response = await fetchImpl(`${normalizedBaseUrl}${path}`, {
        ...options,
        headers,
      })
    }
    catch (error) {
      throw new Error(`Template request could not reach the server: ${errorMessage(error, 'network error.')}`, { cause: error })
    }
    if (!response.ok) {
      if (response.status === 409 || response.status === 412) {
        throw new Error(`Template update conflict (${response.status}). Refresh the template before saving again.`)
      }
      throw new Error(`Template request failed (${response.status} ${response.statusText || ''.trim()}).`)
    }
    if (response.status === 204) {
      return null
    }
    try {
      return await response.json() as unknown
    }
    catch {
      throw new Error('Template request returned invalid JSON.')
    }
  }
  return {
    async create(overrides = {}) {
      return createBlankTemplateDocument({ ...overrides })
    },
    async list() {
      const value = await request('/templates')
      if (!Array.isArray(value))
        throw new Error('Template list response must be an array.')
      return value.map(templateSummary).filter((summary): summary is TemplateSummary => summary !== null)
    },
    async get(id: string) {
      const document = await request(`/templates/${encodeURIComponent(id)}`)
      return document ? normalizeRepositoryDocument(document) : null
    },
    async save(document: TemplateDocument) {
      const result = serializeTemplateDocument(document)
      if (!result.valid || !result.document)
        throw new TemplateValidationError('Template validation failed.', result.issues)
      const saved = await request(`/templates/${encodeURIComponent(result.document.id)}`, {
        method: 'PUT',
        body: JSON.stringify(result.document),
      })
      return normalizeRepositoryDocument(saved)
    },
    async delete(id: string) {
      await request(`/templates/${encodeURIComponent(id)}`, { method: 'DELETE' })
      return true
    },
  }
}
