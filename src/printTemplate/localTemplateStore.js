import { parseTemplateFile } from './templateFile.js'

const STORAGE_KEY = 'vue3-plugin-print.hiprint.v1'

function parseEntry(entry) {
  if (
    !entry
    || typeof entry.id !== 'string'
    || typeof entry.name !== 'string'
    || typeof entry.updatedAt !== 'string'
    || !entry.printData
    || typeof entry.printData !== 'object'
    || Array.isArray(entry.printData)
  ) {
    throw new Error('本地模板记录格式错误')
  }
  return { ...entry, template: parseTemplateFile(entry.template) }
}

// 浏览器模板与业务配置分开存储，沿用同一份 hiprint JSON。
export function readLocalTemplates(
  storage = window.localStorage,
  storageKey = STORAGE_KEY,
) {
  const content = storage.getItem(storageKey)
  if (content == null)
    return []
  let templates
  try {
    templates = JSON.parse(content)
  }
  catch {
    throw new Error('本地模板数据无法读取，请先导出浏览器数据后检查')
  }
  if (!Array.isArray(templates))
    throw new Error('本地模板列表格式错误')
  return templates.map(parseEntry)
}

export function saveLocalTemplate(
  entry,
  storage = window.localStorage,
  storageKey = STORAGE_KEY,
) {
  const templates = readLocalTemplates(storage, storageKey)
  const saved = parseEntry(entry)
  const index = templates.findIndex(template => template.id === saved.id)
  if (index === -1)
    templates.unshift(saved)
  else templates.splice(index, 1, saved)
  storage.setItem(storageKey, JSON.stringify(templates))
}

export function removeLocalTemplate(
  id,
  storage = window.localStorage,
  storageKey = STORAGE_KEY,
) {
  const templates = readLocalTemplates(storage, storageKey).filter(
    template => template.id !== id,
  )
  storage.setItem(storageKey, JSON.stringify(templates))
}
