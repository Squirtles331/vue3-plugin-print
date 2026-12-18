import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { createMockFetch } from '../demo/mock'
import { scenarios } from '../demo/scenarios'
import { createPrintApi, PrintApiError } from '../src/business/api'

it.each(['README.md', 'docs/hiprint/backend.md'])('accepts the scenario responses in %s', async (file) => {
  const samples = [...readFileSync(file, 'utf8').matchAll(/```json(?: \[.*?\])?\r?\n([\s\S]+?)```/g)]
  expect(samples).toHaveLength(2)
  const client = createPrintApi('/api/print/', async input => Response.json(JSON.parse(samples[String(input).endsWith('/scenarios') ? 0 : 1]![1]!)))
  const [first] = await client.list()
  const detail = await client.load(first!.code)
  expect(detail.sample.documentNo).toBe(first?.documentId)
  expect(detail.template.panels[0]?.printElements?.[0]?.options).toMatchObject({ field: 'documentNo' })
})

it('uses the same five routes as the mock and preserves the published snapshot', async () => {
  const api = createPrintApi('/api/print/', createMockFetch(scenarios))
  const list = await api.list()
  expect(list).toHaveLength(10)
  for (const { code, documentId } of list) {
    const { revision, template, sample } = await api.load(code)
    const updated = { panels: [{ index: 0, name: code, paperType: 'A4' }] }
    const next = await api.saveDraft(code, updated, revision)
    expect(next).toEqual({ revision: 2, publishedRevision: 1 })
    await expect(api.publish(code, revision)).rejects.toMatchObject({ status: 409 })
    expect(await api.getDocument(code, documentId)).toEqual({ template, printData: sample, revision })
    await api.publish(code, next.revision)
    expect(await api.getDocument(code, documentId)).toEqual({ template: updated, printData: sample, revision: 2 })
  }
})

it('surfaces HTTP errors and refuses invalid responses without substituting a blank template', async () => {
  const missing = createPrintApi('/api/print', createMockFetch(scenarios))
  await expect(missing.getDocument('ERP_SALES_ORDER', 'no-order')).rejects.toBeInstanceOf(PrintApiError)
  const malformed = createPrintApi('/test', async () => Response.json({ data: { printData: {}, revision: 1, template: { pages: [] } } }))
  await expect(malformed.getDocument('customer', 'order')).rejects.toThrow(/面板/)
  const nonJSON = createPrintApi('/test', async () => new Response('html'))
  await expect(nonJSON.list()).rejects.toThrow(/JSON/)
})
