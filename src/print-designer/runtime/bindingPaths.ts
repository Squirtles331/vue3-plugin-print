import { isRecord } from '../types.js'
import { resolveDataPath } from './dataResolver.js'

const DEFAULT_MAX_DEPTH = 8
const DEFAULT_MAX_ARRAY_ITEMS = 20
const DEFAULT_MAX_PATHS = 500
const IDENTIFIER_PATTERN = /^[A-Z_$][\w$]*$/i
export interface RuntimeBindingPathOptions {
  maxDepth?: number
  maxArrayItems?: number
  maxPaths?: number
}
export type RuntimeBindingValueKind = 'array' | 'object' | 'scalar'
export interface RuntimeBindingPathDescription {
  path: string
  kind: RuntimeBindingValueKind
}
function isObject(value: unknown): value is object {
  return value !== null && typeof value === 'object'
}
function propertyPath(parent: string, key: string): string {
  const stringKey = String(key)
  if (IDENTIFIER_PATTERN.test(stringKey)) {
    return parent ? `${parent}.${stringKey}` : stringKey
  }
  if (stringKey.includes('"')) {
    return ''
  }
  return `${parent}["${stringKey}"]`
}
export function collectRuntimeBindingPaths(data: unknown, { maxDepth = DEFAULT_MAX_DEPTH, maxArrayItems = DEFAULT_MAX_ARRAY_ITEMS, maxPaths = DEFAULT_MAX_PATHS }: RuntimeBindingPathOptions = {}): string[] {
  if (!isRecord(data)) {
    return []
  }
  const paths: string[] = []
  const visited = new WeakSet<object>()
  const add = (path: string): void => {
    if (path && paths.length < maxPaths) {
      paths.push(path)
    }
  }
  const walk = (value: unknown, path: string, depth: number): void => {
    if (!isObject(value) || depth >= maxDepth || paths.length >= maxPaths || visited.has(value)) {
      return
    }
    visited.add(value)
    if (Array.isArray(value)) {
      value.slice(0, maxArrayItems).forEach((item, index) => {
        const itemPath = `${path}[${index}]`
        add(itemPath)
        walk(item, itemPath, depth + 1)
      })
      return
    }
    if (!isRecord(value))
      return
    Object.keys(value).forEach((key) => {
      if (paths.length >= maxPaths) {
        return
      }
      const nextPath = propertyPath(path, key)
      if (!nextPath) {
        return
      }
      add(nextPath)
      walk(value[key], nextPath, depth + 1)
    })
  }
  walk(data, '', 0)
  return paths
}
/** Returns the runtime shape displayed next to a bindable JSON path. */
export function getRuntimeBindingValueKind(value: unknown): RuntimeBindingValueKind {
  if (Array.isArray(value)) {
    return 'array'
  }
  if (value !== null && typeof value === 'object') {
    return 'object'
  }
  return 'scalar'
}
export function describeRuntimeBindingPaths(data: unknown, options: RuntimeBindingPathOptions = {}): RuntimeBindingPathDescription[] {
  return collectRuntimeBindingPaths(data, options).map((path) => {
    const result = resolveDataPath(data, path)
    return { path, kind: getRuntimeBindingValueKind(result.found ? result.value : undefined) }
  })
}
