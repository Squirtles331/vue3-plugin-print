import type { Scenario } from '../demo/scenarios'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { expect, it } from 'vitest'
import { createMockFetch } from '../demo/mock'
import { createMockMiddleware } from '../demo/mockServer'

const base = '/api/print/scenarios'
const path = `${base}/SALES`
const documentPath = `${path}/documents/SO%2F1`
const draft = { panels: [{ name: '新版订单', paperType: 'A5' }] }

function scenario(): Scenario {
  return {
    code: 'SALES',
    name: '销售单',
    category: 'ERP',
    documentId: 'SO/1',
    fields: [{ key: 'quantity', label: '数量', type: 'decimal' }],
    template: { panels: [{ paperType: 'A4' }] },
    sample: { quantity: 0 },
  }
}

function storage(): Storage {
  const values = new Map<string, string>()
  return {
    get length() { return values.size },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  }
}

function save(expectedRevision: number, template: unknown = draft) {
  return { method: 'PUT', body: JSON.stringify({ template, expectedRevision }) }
}

function publish(expectedRevision: number) {
  return { method: 'POST', body: JSON.stringify({ expectedRevision }) }
}

async function check(response: Response, status: number, data?: unknown) {
  expect(response.status).toBe(status)
  expect(response.headers.get('content-type')).toMatch(/application\/json/)
  expect(await response.json()).toEqual(status === 200 ? { data } : { message: expect.any(String) })
}

it('drafts stay isolated from issued documents until publication', async () => {
  const source = scenario()
  const api = createMockFetch([source])
  source.sample.quantity = 5
  await check(await api(new URL(`https://example.org${base}?page=1`)), 200, [
    { code: 'SALES', name: '销售单', category: 'ERP', documentId: 'SO/1' },
  ])
  await check(await api(new Request(`https://example.org${path}`)), 200, { ...scenario(), revision: 1, publishedRevision: 1 })
  await check(await api(`${path}/draft`, save(1)), 200, { revision: 2, publishedRevision: 1 })
  await check(await api(path), 200, { ...scenario(), template: draft, revision: 2, publishedRevision: 1 })
  await check(await api(documentPath), 200, { template: scenario().template, printData: scenario().sample, revision: 1 })
  await check(await api(`${path}/publish`, publish(1)), 409)
  await check(await api(`${path}/publish`, publish(2)), 200, { revision: 2, publishedRevision: 2 })
  await check(await api(documentPath), 200, { template: draft, printData: scenario().sample, revision: 2 })
})

it('two clients sharing storage cannot both save the same revision', async () => {
  const shared = storage()
  const clients = [createMockFetch([scenario()], shared), createMockFetch([scenario()], shared)]
  const attempts = await Promise.all(clients.map(api => api(`${path}/draft`, save(1))))
  expect(attempts.map(res => res.status).sort()).toEqual([200, 409])
  const reloaded = createMockFetch([scenario(), { ...scenario(), code: 'SECOND' }], shared)
  await check(await reloaded(path), 200, { ...scenario(), template: draft, revision: 2, publishedRevision: 1 })
  await check(await reloaded(`${base}/SECOND`), 200, { ...scenario(), code: 'SECOND', revision: 1, publishedRevision: 1 })
  await check(await reloaded(`${path}/publish`, publish(2)), 200, { revision: 2, publishedRevision: 2 })
  await check(await createMockFetch([scenario()], shared)(documentPath), 200, { template: draft, printData: scenario().sample, revision: 2 })
})

it('bad routes, bodies and template bindings never change the stored revision', async () => {
  const api = createMockFetch([scenario()])
  await check(await api(`${path}/documents/OTHER`), 404)
  await check(await api(`${base}/MISSING`), 404)
  await check(await api(`${path}/draft`, { method: 'PUT', body: '{' }), 400)
  await check(await api(`${path}/publish`, publish(0)), 400)
  for (const options of [{ field: 'missing' }, { formatter: 'custom' }]) {
    const template = { panels: [{ printElements: [{ tid: 'defaultModule.text', options }] }] }
    await check(await api(`${path}/draft`, save(1, template)), 422)
  }
  await check(await api(path), 200, { ...scenario(), revision: 1, publishedRevision: 1 })
})

it('corrupt or inaccessible storage fails explicitly and does not overwrite data', async () => {
  const shared = storage()
  const api = createMockFetch([scenario()], shared)
  await check(await api(`${path}/draft`, save(1)), 200, { revision: 2, publishedRevision: 1 })
  const key = shared.key(0)
  if (!key)
    throw new Error('Expected a persisted draft')
  const corrupt = JSON.stringify({ template: draft, publishedTemplate: {}, revision: 2, publishedRevision: 1 })
  shared.setItem(key, corrupt)
  await check(await api(`${path}/draft`, save(2)), 422)
  expect(shared.getItem(key)).toBe(corrupt)
  shared.clear()
  shared.setItem = () => { throw new Error('quota') }
  await check(await api(`${path}/draft`, save(1)), 422)
  await check(await api(path), 200, { ...scenario(), revision: 1, publishedRevision: 1 })
  shared.getItem = () => { throw new Error('denied') }
  await check(await api(path), 422)
})

it('the HTTP middleware shares the mock API and passes unrelated paths through', async () => {
  const middleware = createMockMiddleware([scenario()])
  const server = createServer((req, res) => middleware(req, res, () => res.end('other')))
  server.listen(0, '127.0.0.1')
  try {
    await once(server, 'listening')
    const address = server.address()
    if (!address || typeof address === 'string')
      throw new Error('Missing local TCP address')
    const origin = `http://127.0.0.1:${address.port}`
    expect(await (await fetch(`${origin}/api/printer`)).text()).toBe('other')
    await check(await fetch(`${origin}${path}/draft`, save(1)), 200, { revision: 2, publishedRevision: 1 })
    await check(await fetch(`${origin}${path}/publish`, publish(2)), 200, { revision: 2, publishedRevision: 2 })
    await check(await fetch(origin + documentPath), 200, { template: draft, printData: scenario().sample, revision: 2 })
  }
  finally {
    server.close()
  }
})
