import { createElement, isElementType } from '../core/elementFactory.js'
import type { ElementOverrides } from '../core/elementRegistry.js'
import type { ElementPreset, ElementPresetBlueprint, ElementPresetRepository, PrintElementType, TemplateElement, UnknownRecord } from '../types.js'
import { isRecord } from '../types.js'

const DEFAULT_STORAGE_KEY = 'print-template-studio:element-presets:v1'
interface ElementPresetRepositoryOptions {
  storage?: Storage | null
  key?: string
}
interface InstantiatePresetOptions {
  pageId: string
  x?: number
  y?: number
  zIndex?: number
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
function isElementPreset(value: unknown): value is ElementPreset {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && isElementType(value.type)
    && typeof value.createdAt === 'string'
    && typeof value.updatedAt === 'string'
    && isRecord(value.blueprint)
}
function readCollection(storage: Storage | null, key: string): Record<string, ElementPreset> {
  if (!storage) {
    return {}
  }
  try {
    const parsed: unknown = JSON.parse(storage.getItem(key) || '{}')
    if (!isRecord(parsed))
      return {}
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, ElementPreset] => isElementPreset(entry[1])))
  }
  catch {
    return {}
  }
}
function writeCollection(storage: Storage | null, key: string, collection: Record<string, ElementPreset>): void {
  if (!storage) {
    throw new Error('Browser storage is not available.')
  }
  storage.setItem(key, JSON.stringify(collection))
}
function presetId(): string {
  return `preset-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
function normalizeName(name: unknown): string {
  const result = typeof name === 'string' ? name.trim() : ''
  if (!result || result.length > 120) {
    throw new Error('Preset name must contain 1 to 120 characters.')
  }
  return result
}
export function createElementPresetBlueprint(element: TemplateElement): ElementPresetBlueprint {
  if (!element || !isElementType(element.type)) {
    throw new Error('A supported element is required to create a preset.')
  }
  const normalized = createElement(element.type, clone(element))
  const { id: _id, pageId: _pageId, zIndex: _zIndex, selected: _selected, hovered: _hovered, editing: _editing, interactionState: _interactionState, runtime: _runtime, ...blueprint } = normalized
  return blueprint
}
export function instantiateElementPreset(preset: ElementPreset | null | undefined, { pageId, x = 10, y = 10, zIndex = 0 }: InstantiatePresetOptions): TemplateElement {
  if (!preset) {
    throw new Error('Preset was not found.')
  }
  const overrides: ElementOverrides = { ...clone(preset.blueprint), pageId, x, y, zIndex }
  return createElement(preset.type, overrides)
}
export function createLocalElementPresetRepository({ storage = getBrowserStorage(), key = DEFAULT_STORAGE_KEY }: ElementPresetRepositoryOptions = {}): ElementPresetRepository {
  return {
    async create({ name, element }: { name: string, element: TemplateElement }) {
      const normalizedName = normalizeName(name)
      const collection = readCollection(storage, key)
      if (Object.values(collection).some(preset => preset.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase())) {
        throw new Error('A preset with this name already exists.')
      }
      const now = new Date().toISOString()
      const preset: ElementPreset = { id: presetId(), name: normalizedName, type: element.type, createdAt: now, updatedAt: now, blueprint: createElementPresetBlueprint(element) }
      collection[preset.id] = preset
      writeCollection(storage, key, collection)
      return clone(preset)
    },
    async list() {
      return Object.values(readCollection(storage, key)).map(clone).sort((left, right) => left.name.localeCompare(right.name))
    },
    async get(id: string) {
      const preset = readCollection(storage, key)[id]
      return preset ? clone(preset) : null
    },
    async rename(id: string, name: string) {
      const collection = readCollection(storage, key)
      if (!collection[id]) {
        throw new Error('Preset was not found.')
      }
      const normalizedName = normalizeName(name)
      if (Object.entries(collection).some(([otherId, preset]) => otherId !== id && preset.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase())) {
        throw new Error('A preset with this name already exists.')
      }
      const current = collection[id]
      if (!current)
        throw new Error('Preset was not found.')
      collection[id] = { ...current, name: normalizedName, updatedAt: new Date().toISOString() }
      writeCollection(storage, key, collection)
      return clone(collection[id])
    },
    async delete(id: string) {
      const collection = readCollection(storage, key)
      if (!collection[id]) {
        return false
      }
      delete collection[id]
      writeCollection(storage, key, collection)
      return true
    },
  }
}
