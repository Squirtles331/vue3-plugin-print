import printStyles from 'vue-plugin-hiprint/dist/print-lock.css?raw'
import { parseTemplateFile } from './templateFile.js'

// The upstream UMD module reads window immediately. Only load it in a browser.
let engine
let pending
export function getHiprint() {
  if (!engine)
    throw new Error('打印引擎尚未就绪')
  return engine
}

export async function initDefaultPrintElements() {
  if (typeof window === 'undefined')
    throw new Error('请在浏览器中加载打印引擎')
  if (engine)
    return engine
  if (!pending) {
    pending = import('vue-plugin-hiprint').then((module) => {
      const bundle = module.default || module
      const plugin = bundle.hiprint ? bundle : window['vue-plugin-hiprint']
      if (!plugin?.hiprint?.PrintTemplate)
        throw new Error('vue-plugin-hiprint 加载失败')
      // Prevent the upstream document-ready callback from opening a local socket.
      plugin.disAutoConnect()
      const { hiprint, defaultElementTypeProvider: DefaultElementTypeProvider } = plugin
      hiprint.init({ providers: [new DefaultElementTypeProvider()], lang: 'cn' })
      hiprint.setConfig()
      engine = hiprint
      return engine
    }).finally(() => { pending = undefined })
  }
  return pending
}

function createPrintTemplate(content) {
  const template = JSON.parse(JSON.stringify(parseTemplateFile(content)))
  const hiprint = getHiprint()
  return new hiprint.PrintTemplate({ template })
}

export function renderTemplateHtml(template, data = {}) {
  const result = createPrintTemplate(template).getHtml(prepareData(data))
  const html = result?.[0]?.outerHTML
  if (!html)
    throw new Error('打印引擎未生成预览内容')
  return html
}

// hiprint passes styleHandler to its print iframe. No CDN or host page CSS is required.
export function printTemplate(template, data = {}) {
  createPrintTemplate(template).print(prepareData(data), {}, {
    styleHandler: () => `<style>${printStyles}</style>`,
  })
}

// Support both snake_case and camelCase without replacing explicit fields.
function prepareData(data) {
  const parsed = parseJsonLike(data)
  if (Array.isArray(parsed))
    return parsed.map(value => value && typeof value === 'object' ? prepareData(value) : value)
  if (!parsed || typeof parsed !== 'object')
    return {}

  const result = Object.create(null)
  Object.keys(parsed).forEach((key) => {
    const value = parsed[key]
    result[key]
      = Array.isArray(value) || (value && typeof value === 'object')
        ? prepareData(value)
        : value
  })
  Object.keys(parsed).forEach((key) => {
    [toCamelCase(key), toSnakeCase(key)].forEach((alias) => {
      if (alias && alias !== key && !(alias in result)) {
        result[alias] = result[key]
      }
    })
  })
  return result
}

function toCamelCase(key) {
  return String(key).replace(/_([a-z0-9])/gi, (_, letter) =>
    letter.toUpperCase())
}

function toSnakeCase(key) {
  return String(key)
    .replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
    .replace(/^_/, '')
}

function parseJsonLike(value) {
  if (typeof value !== 'string')
    return value
  const text = value.trim()
  if (!text || !['{', '['].includes(text[0]))
    return value
  try {
    return JSON.parse(text)
  }
  catch {
    return value
  }
}
