import type { RuntimeDataDraftRepository, UnknownRecord } from '../types.js'
import { isRecord } from '../types.js'

interface LocalRuntimeDataDraftRepositoryOptions {
  storage?: Storage | null
  key?: string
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
function readCollection(storage: Storage | null, key: string): Record<string, UnknownRecord> {
  if (!storage) {
    throw new Error('Browser draft storage is not available.')
  }
  const raw = storage.getItem(key)
  if (!raw) {
    return {}
  }
  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value)) {
      throw new Error('draft collection must be an object')
    }
    return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, UnknownRecord] => isRecord(entry[1])))
  }
  catch (error) {
    throw new Error(`Unable to read runtime data drafts: ${errorMessage(error, 'stored drafts are corrupted.')}`, { cause: error })
  }
}
function writeCollection(storage: Storage | null, key: string, value: Record<string, UnknownRecord>): void {
  if (!storage) {
    throw new Error('Browser draft storage is not available.')
  }
  try {
    storage.setItem(key, JSON.stringify(value))
  }
  catch (error) {
    throw new Error(`Unable to save runtime data draft: ${errorMessage(error, 'storage write failed.')}`, { cause: error })
  }
}
/**
 * Stores design-time example data separately from the template document.
 * The draft is never included in repository saves, exports, or print payloads.
 */
export function createLocalRuntimeDataDraftRepository({ storage = getBrowserStorage(), key = 'print-template-studio:default:runtime-data-drafts' }: LocalRuntimeDataDraftRepositoryOptions = {}): RuntimeDataDraftRepository {
  return {
    async get(templateId) {
      const id = String(templateId || '').trim()
      if (!id) {
        return null
      }
      const value = readCollection(storage, key)[id]
      return value ? clone(value) : null
    },
    async save(templateId, runtimeData) {
      const id = String(templateId || '').trim()
      if (!id) {
        throw new Error('A template id is required to save runtime data.')
      }
      const collection = readCollection(storage, key)
      collection[id] = clone(runtimeData)
      writeCollection(storage, key, collection)
      return clone(runtimeData)
    },
    async delete(templateId) {
      const id = String(templateId || '').trim()
      if (!id) {
        return false
      }
      const collection = readCollection(storage, key)
      if (!Object.hasOwn(collection, id)) {
        return false
      }
      delete collection[id]
      writeCollection(storage, key, collection)
      return true
    },
  }
}
