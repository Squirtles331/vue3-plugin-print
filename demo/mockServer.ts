import type { Connect } from 'vite'
import type { Scenario } from './scenarios'
import { text } from 'node:stream/consumers'
import { createMockFetch } from './mock'

export function createMockMiddleware(scenarios: Scenario[]): Connect.NextHandleFunction {
  const handle = createMockFetch(scenarios)
  return async (req, res, next) => {
    const url = req.url ?? '/'
    if (!/^\/api\/print(?:\/|\?|$)/.test(url)) {
      next()
      return
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    try {
      const method = req.method ?? 'GET'
      const init: RequestInit = { method }
      if (method === 'POST' || method === 'PUT')
        init.body = await text(req)
      const response = await handle(url, init)
      res.statusCode = response.status
      res.end(await response.text())
    }
    catch {
      res.statusCode = 400
      res.end(JSON.stringify({ message: '请求读取失败' }))
    }
  }
}
