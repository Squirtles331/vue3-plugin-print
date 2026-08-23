import assert from 'node:assert/strict'
import { it } from 'vitest'
import { createElement } from '../src/print-designer/core/elementFactory.js'
import { createBlankTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { createTemplateInterchange, parseTemplateInterchange, stringifyTemplateInterchange, TEMPLATE_INTERCHANGE_FORMAT } from '../src/print-designer/template/templateInterchange.js'
import { required } from './testUtils.js'

it('exports a normalized interchange envelope without editor state', () => {
  const document = createBlankTemplateDocument({ pages: [{ id: 'page-1', title: 'Page 1', isCurrent: true, elements: [{ ...createElement('text'), selected: true }] }] })
  const result = createTemplateInterchange(document)
  assert.equal(result.valid, true)
  const envelope = required(result.envelope)
  const page = required(envelope.template.pages[0])
  const element = required(page.elements[0])
  assert.equal(envelope.format, TEMPLATE_INTERCHANGE_FORMAT)
  assert.equal('isCurrent' in page, false)
  assert.equal('selected' in element, false)
})
it('imports only supported valid interchange and detaches its document ID', () => {
  const document = createBlankTemplateDocument({ meta: { name: 'Source' } })
  const exported = stringifyTemplateInterchange(document)
  const imported = parseTemplateInterchange(exported.json)
  const importedDocument = required(imported.document)
  assert.notEqual(importedDocument.id, document.id)
  assert.equal(importedDocument.meta.name, 'Source')
  assert.equal(parseTemplateInterchange('not json').document, null)
  assert.equal(parseTemplateInterchange(JSON.stringify({ format: 'other', formatVersion: 1 })).document, null)
})
it('rejects v1 interchange documents', () => {
  const legacy = {
    format: TEMPLATE_INTERCHANGE_FORMAT,
    formatVersion: 1,
    template: {
      schemaVersion: 1,
      id: 'legacy-import',
      meta: { name: 'Legacy import', unit: 'mm' },
      pages: [{ id: 'page-1', elements: [] }],
    },
  }
  const imported = parseTemplateInterchange(JSON.stringify(legacy))
  assert.equal(imported.document, null)
  assert.match(required(imported.issues[0]).message, /version 1 is not supported/)
})
