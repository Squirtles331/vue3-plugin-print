import type { HiprintTemplate } from '../src/index'
import type { Scenario } from './scenarios'
import { checkBusinessTemplate } from '../src/printTemplate/businessTemplate.js'

interface TemplateState {
  revision: number
  publishedRevision: number
  template: HiprintTemplate
  publishedTemplate: HiprintTemplate
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function readStoredState(text: string, scenario: Scenario): TemplateState {
  const value: unknown = JSON.parse(text)
  if (!isRecord(value) || !isRevision(value.revision) || !isRevision(value.publishedRevision)
    || value.publishedRevision > value.revision) {
    throw new Error('模板版本无效')
  }
  return {
    revision: value.revision,
    publishedRevision: value.publishedRevision,
    template: checkBusinessTemplate(value.template, scenario.fields),
    publishedTemplate: checkBusinessTemplate(value.publishedTemplate, scenario.fields),
  }
}

function createStore(storage?: Storage) {
  const memory = new Map<string, TemplateState>()
  const key = (code: string) => `vue3-plugin-print.mock.v1.${code}`

  function read(scenario: Scenario): TemplateState {
    if (storage) {
      let text
      try {
        text = storage.getItem(key(scenario.code))
      }
      catch {
        throw new Error('无法读取本地模板，请检查浏览器存储权限')
      }
      if (text !== null) {
        try {
          return readStoredState(text, scenario)
        }
        catch {
          throw new Error(`本地模板数据损坏，请备份并清理存储项 ${key(scenario.code)}`)
        }
      }
    }
    const saved = memory.get(scenario.code)
    if (saved)
      return saved
    const template = checkBusinessTemplate(scenario.template, scenario.fields)
    return { revision: 1, publishedRevision: 1, template, publishedTemplate: template }
  }

  function write(code: string, state: TemplateState) {
    if (!storage) {
      memory.set(code, state)
      return
    }
    try {
      storage.setItem(key(code), JSON.stringify(state))
    }
    catch {
      throw new Error('无法保存本地模板，请检查浏览器存储权限和剩余空间')
    }
  }
  return { read, write }
}

function errorResponse(status: 400 | 404 | 409 | 422, message: string) {
  return Response.json({ message }, { status })
}

// Pages 直接调用此函数。本地开发服务器也把 HTTP 请求交给相同的路由处理。
export function createMockFetch(scenarios: Scenario[], storage?: Storage): typeof fetch {
  const catalog: Scenario[] = JSON.parse(JSON.stringify(scenarios))
  const store = createStore(storage)
  const base = '/api/print/scenarios'

  return async (input, init) => {
    let request: Request
    let parts: string[]
    try {
      request = new Request(input instanceof Request ? input : new URL(input, 'http://localhost'), init)
      const path = new URL(request.url).pathname.replace(/\/$/, '')
      if (path === base && request.method === 'GET') {
        const data = catalog.map(({ code, name, category, documentId }) => ({ code, name, category, documentId }))
        return Response.json({ data })
      }
      if (!path.startsWith(`${base}/`))
        return errorResponse(404, '接口不存在')
      parts = path.slice(base.length + 1).split('/').map(decodeURIComponent)
    }
    catch {
      return errorResponse(400, '请求地址或参数无效')
    }
    const [code, action, documentId] = parts
    const scenario = catalog.find(item => item.code === code)
    if (!scenario)
      return errorResponse(404, '打印场景不存在')

    try {
      if (request.method === 'GET' && parts.length === 1) {
        const { template, revision, publishedRevision } = store.read(scenario)
        return Response.json({ data: { ...scenario, template, revision, publishedRevision } })
      }
      if (request.method === 'GET' && action === 'documents' && parts.length === 3) {
        if (documentId !== scenario.documentId)
          return errorResponse(404, '业务单据不存在')
        const { publishedTemplate, publishedRevision } = store.read(scenario)
        return Response.json({ data: { template: publishedTemplate, printData: scenario.sample, revision: publishedRevision } })
      }
      const save = request.method === 'PUT' && action === 'draft'
      const publish = request.method === 'POST' && action === 'publish'
      if (parts.length !== 2 || (!save && !publish))
        return errorResponse(404, '接口不存在')

      const body: unknown = await request.json().catch(() => null)
      if (!isRecord(body) || !isRevision(body.expectedRevision) || (save && !('template' in body)))
        return errorResponse(400, '请提交 JSON 对象并提供有效的 expectedRevision 和所需模板')

      // 读取请求体后再比较版本，避免并发请求在等待期间使用过期快照。
      const current = store.read(scenario)
      if (body.expectedRevision !== current.revision)
        return errorResponse(409, '模板版本已更新，请重新加载后再操作')
      const next = save
        ? { ...current, revision: current.revision + 1, template: checkBusinessTemplate(body.template, scenario.fields) }
        : { ...current, publishedRevision: current.revision, publishedTemplate: current.template }
      if (!isRevision(next.revision))
        return errorResponse(422, '模板版本超出范围')
      store.write(scenario.code, next)
      return Response.json({ data: { revision: next.revision, publishedRevision: next.publishedRevision } })
    }
    catch (error) {
      return errorResponse(422, error instanceof Error ? error.message : '模板处理失败')
    }
  }
}
