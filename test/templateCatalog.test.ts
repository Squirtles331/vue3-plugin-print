import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'vitest'
import { instantiateStarterTemplate, listStarterTemplates, STARTER_TEMPLATE_CATALOG } from '../src/print-designer/template/templateCatalog.js'
import { validateTemplateDocument } from '../src/print-designer/template/templateDocument.js'
import { required } from './testUtils.js'

it('starter catalog provides independent category coverage and asset-free thumbnails', () => {
  assert.deepEqual(new Set(STARTER_TEMPLATE_CATALOG.map(template => template.category)), new Set(['sales', 'warehouse', 'labels', 'blank']))
  assert.ok(STARTER_TEMPLATE_CATALOG.every(template => Array.isArray(template.thumbnail.blocks) && template.thumbnail.blocks.length))
  assert.ok(STARTER_TEMPLATE_CATALOG.every(template => !JSON.stringify(template).match(/https?:|data:image/i)))
  assert.equal(listStarterTemplates('labels').length, 1)
})
it('starter instantiation creates isolated valid documents with fresh IDs', () => {
  const first = instantiateStarterTemplate('order-summary')
  const second = instantiateStarterTemplate('order-summary')
  assert.equal(validateTemplateDocument(first).valid, true)
  assert.notEqual(first.id, second.id)
  const firstPage = required(first.pages[0])
  const secondPage = required(second.pages[0])
  const firstElement = required(firstPage.elements[0])
  const secondElement = required(secondPage.elements[0])
  assert.notEqual(firstPage.id, secondPage.id)
  assert.notEqual(firstElement.id, secondElement.id)
  firstElement.content = 'Changed'
  assert.equal(secondElement.content, 'ORDER SUMMARY')
})
it('catalog implementation has no known reference-product identifiers', () => {
  const source = readFileSync(new URL('../src/print-designer/template/templateCatalog.ts', import.meta.url), 'utf8');
  ['0ldfive', 'vue-print-designer', 'printdot', 'agpl'].forEach(term => assert.equal(source.toLowerCase().includes(term), false))
})
