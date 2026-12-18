import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { it } from 'vitest'

it('documents the current engine, trust boundary and template API', () => {
  const readme = readFileSync('README.md', 'utf8')
  for (const term of ['vue-plugin-hiprint', 'PrintTemplateStudio', '可信', 'panels', 'style.css', 'github.com/Squirtles331', 'gitee.com/songtonngxue']) {
    assert.ok(readme.includes(term), term)
  }
  const api = readFileSync('docs/hiprint/api.md', 'utf8')
  for (const name of ['getTemplate', 'preview', 'print', 'markSaved', 'makeEmptyTemplate', 'parseTemplateFile', 'renderTemplateHtml', 'printTemplate']) {
    assert.ok(api.includes(name), name)
  }
})

it('publishes the same designer in the development app and Pages', () => {
  const pages = readFileSync('scripts/build-pages.ts', 'utf8')
  assert.match(pages, /'build:demo'/)
  assert.doesNotMatch(pages, /docs-demo/)
  const app = readFileSync('src/App.vue', 'utf8')
  assert.match(app, /<PrintTemplateStudio/)
  for (const path of ['src/print-designer', 'docs-demo', 'examples/docs']) {
    assert.equal(existsSync(path), false, path)
  }
})
