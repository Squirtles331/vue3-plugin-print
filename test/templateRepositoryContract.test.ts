import type { TemplateDocument } from '../src/print-designer/types.js'
import assert from 'node:assert/strict'
import { it } from 'vitest'
import { createBlankTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { createLocalTemplateRepository, createRestTemplateRepository } from '../src/print-designer/template/templateRepository.js'
import { MemoryStorage } from './testUtils.js'

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })
}

it('implements the REST summary and full-document contract with fresh headers per request', async () => {
  const document = createBlankTemplateDocument({ id: 'invoice', meta: { name: 'Invoice' } })
  const responses = [
    jsonResponse([{ id: document.id, name: document.meta.name, updatedAt: document.meta.updatedAt }]),
    jsonResponse(document),
    jsonResponse(document),
    new Response(null, { status: 204 }),
  ]
  const requests: Array<{ url: string, init: RequestInit | undefined }> = []
  let tokenRevision = 0
  const fetchImpl: typeof fetch = async (input, init) => {
    requests.push({ url: String(input), init })
    const response = responses.shift()
    if (!response)
      throw new Error('Unexpected request')
    return response
  }
  const repository = createRestTemplateRepository({
    baseUrl: 'https://templates.example.test/api/',
    fetchImpl,
    getHeaders: () => ({ Authorization: `Bearer token-${++tokenRevision}` }),
  })

  assert.deepEqual(await repository.list(), [{ id: document.id, name: document.meta.name, updatedAt: document.meta.updatedAt }])
  assert.deepEqual(await repository.get(document.id), document)
  assert.deepEqual(await repository.save(document), document)
  assert.equal(await repository.delete(document.id), true)

  assert.deepEqual(requests.map(request => request.url), [
    'https://templates.example.test/api/templates',
    'https://templates.example.test/api/templates/invoice',
    'https://templates.example.test/api/templates/invoice',
    'https://templates.example.test/api/templates/invoice',
  ])
  assert.deepEqual(requests.map(request => new Headers(request.init?.headers).get('Authorization')), [
    'Bearer token-1',
    'Bearer token-2',
    'Bearer token-3',
    'Bearer token-4',
  ])
  assert.equal(requests[2]?.init?.method, 'PUT')
  assert.deepEqual(JSON.parse(String(requests[2]?.init?.body)), document)
  assert.equal(requests[3]?.init?.method, 'DELETE')
})

it('rejects non-summary REST lists and noncanonical repository writes', async () => {
  const invalidListFetch: typeof fetch = async () => jsonResponse([{ id: 'invoice', meta: { name: 'Wrong shape', updatedAt: '' } }])
  const rest = createRestTemplateRepository({ baseUrl: 'https://templates.example.test', fetchImpl: invalidListFetch })
  await assert.rejects(() => rest.list(), /invalid summary/)

  const local = createLocalTemplateRepository({ storage: new MemoryStorage(), key: 'strict-save' })
  const document = createBlankTemplateDocument()
  const invalid = {
    ...document,
    pageSettings: { ...document.pageSettings, pageWidthMm: 210 },
  } as unknown as TemplateDocument
  await assert.rejects(() => local.save(invalid), /Template validation failed/)
})
