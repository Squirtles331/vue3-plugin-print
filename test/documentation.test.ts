import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'vitest'

const commonDocumentation = [
  'README.md',
  'docs/index.md',
  'docs/guide/quick-start.md',
  'docs/guide/usage.md',
  'docs/guide/comparison.md',
  'docs/examples/repository.md',
]

it('keeps the first-use path free of advanced template and removed API terminology', () => {
  const source = commonDocumentation.map(path => readFileSync(path, 'utf8')).join('\n')
  for (const forbidden of [
    'v-model:template',
    'TemplateDocument v1',
    'TemplateDocument v2',
    'schemaVersion',
    'storage-key',
    'storageKey',
    'loadTemplateDocument',
    'replaceTemplateDocument',
    'getTemplateDocument',
    'getPublishReadyTemplatePayload',
  ]) {
    assert.doesNotMatch(source, new RegExp(forbidden.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `Common documentation must not contain ${forbidden}.`)
  }
})

it('documents the named component, one-way runtime data, and host-safe global registration', () => {
  const readme = readFileSync('README.md', 'utf8')
  const quickStart = readFileSync('docs/guide/quick-start.md', 'utf8')
  assert.match(readme, /import \{ PrintTemplateStudio \}/)
  assert.match(quickStart, /:runtime-data="orderData"/)
  assert.match(readme, /只会全局注册 `PrintTemplateStudio`/)
  assert.match(readme, /不会向宿主应用注册设计器内部组件/)
})
