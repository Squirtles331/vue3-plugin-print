import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { existsSync, readFileSync } from 'node:fs'
import { it } from 'vitest'
import { ELEMENT_DEFINITIONS } from '../src/print-designer/core/elementRegistry'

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

it('keeps the open-source README entry points complete for domestic and GitHub access', () => {
  const readme = readFileSync('README.md', 'utf8')
  for (const section of [
    '访问入口',
    '为什么使用它',
    '界面预览',
    '安装',
    '快速开始',
    '文档地图',
    '典型场景',
    '兼容性与能力边界',
    '本地运行演示',
    '项目开发',
    '参与贡献',
  ]) {
    assert.match(readme, new RegExp(`## ${escapePattern(section)}`), `README must include ${section}.`)
  }
  assert.match(readme, /https:\/\/gitee\.com\/songtonngxue\/vue3-plugin-print\/tree\/master\/docs/)
  assert.match(readme, /https:\/\/gitee\.com\/songtonngxue\/vue3-plugin-print/)
  assert.match(readme, /https:\/\/squirtles331\.github\.io\/vue3-plugin-print\//)
  assert.match(readme, /https:\/\/squirtles331\.github\.io\/vue3-plugin-print\/demo\//)
  assert.match(readme, /http:\/\/localhost:5173/)
  assert.match(readme, /docs\/public\/manual\/designer-overview\.png/)
  assert.doesNotMatch(readme, /songtonngxue\.gitee\.io/, 'README must not advertise the unpublished Gitee Pages URL.')
})

const manualPages = [
  'docs/manual/overview.md',
  'docs/manual/templates-and-pages.md',
  'docs/manual/elements-and-layout.md',
  'docs/manual/data-binding.md',
  'docs/manual/tables-and-labels.md',
  'docs/manual/preview-and-print.md',
  'docs/manual/troubleshooting.md',
]

const manualScreenshots = [
  'docs/public/manual/designer-overview.png',
  'docs/public/manual/starter-template.png',
  'docs/public/manual/data-binding.png',
  'docs/public/manual/table-pagination.png',
  'docs/public/manual/runtime-preview.png',
  'docs/public/manual/template-library.png',
  'docs/public/manual/page-settings.png',
  'docs/public/manual/element-properties.png',
  'docs/public/manual/preflight-error.png',
]

const elementPages: Record<keyof typeof ELEMENT_DEFINITIONS, string> = {
  text: 'docs/elements/text.md',
  image: 'docs/elements/image.md',
  table: 'docs/elements/table.md',
  barcode: 'docs/elements/barcode.md',
  qrcode: 'docs/elements/qrcode.md',
  pageNumber: 'docs/elements/page-number.md',
  line: 'docs/elements/line.md',
  rect: 'docs/elements/rect.md',
  circle: 'docs/elements/circle.md',
  multiLabel: 'docs/elements/multi-label.md',
}

const recipePages = [
  'docs/recipes/first-print.md',
  'docs/recipes/order-template.md',
  'docs/recipes/dispatch-barcode.md',
  'docs/recipes/long-table.md',
  'docs/recipes/shelf-labels.md',
  'docs/recipes/controlled-template.md',
  'docs/recipes/repository.md',
  'docs/recipes/error-handling.md',
]

const developerPages = [
  'docs/guide/runtime-data.md',
  'docs/guide/controlled-template.md',
  'docs/guide/instance-control.md',
  'docs/guide/repository-and-tenancy.md',
  'docs/guide/errors.md',
  'docs/guide/typescript-and-compatibility.md',
]

function escapePattern(value: string): string {
  return value.replace(/[.*+?^{}()|[\]\\]/g, '\\$&')
}

it('keeps the operator manual, navigation, and real screenshots complete', () => {
  const config = readFileSync('docs/.vitepress/config.ts', 'utf8')
  for (const page of manualPages) {
    assert.equal(existsSync(page), true, `Missing manual page: ${page}`)
    const route = page.replace(/^docs/, '').replace(/\.md$/, '')
    assert.match(config, new RegExp(escapePattern(route)), `Sidebar must link to ${route}`)
  }

  const pngSignature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])
  for (const screenshot of manualScreenshots) {
    assert.equal(existsSync(screenshot), true, `Missing manual screenshot: ${screenshot}`)
    const source = readFileSync(screenshot)
    assert.deepEqual(source.subarray(0, 8), pngSignature, `Invalid PNG screenshot: ${screenshot}`)
  }
})

it('keeps the official-style information architecture and every element reference complete', () => {
  const config = readFileSync('docs/.vitepress/config.ts', 'utf8')
  for (const label of ['开始使用', '操作手册', '开发者指南', '元素参考', 'API 参考', '示例与版本']) {
    assert.match(config, new RegExp(escapePattern(label)), `Navigation must include ${label}`)
  }

  assert.equal(existsSync('docs/elements/index.md'), true)
  assert.deepEqual(Object.keys(elementPages).sort(), Object.keys(ELEMENT_DEFINITIONS).sort())
  for (const [type, page] of Object.entries(elementPages)) {
    assert.equal(existsSync(page), true, `Missing element page: ${page}`)
    const source = readFileSync(page, 'utf8')
    assert.match(source, new RegExp(`<ElementProperties type="${escapePattern(type)}"`))
    const route = page.replace(/^docs/, '').replace(/\.md$/, '')
    assert.match(config, new RegExp(escapePattern(route)), `Sidebar must link to ${route}`)
  }

  for (const page of developerPages) {
    assert.equal(existsSync(page), true, `Missing developer page: ${page}`)
  }
  for (const page of recipePages) {
    assert.equal(existsSync(page), true, `Missing recipe page: ${page}`)
  }
})

it('keeps runnable scenario ids, typed examples, and documentation links synchronized', () => {
  const scenarioRegistry = readFileSync('docs-demo/scenarioRegistry.ts', 'utf8')
  const config = readFileSync('docs/.vitepress/config.ts', 'utf8')
  const libraryBuildConfig = readFileSync('tsconfig.build.json', 'utf8')
  const docsTypeConfig = readFileSync('tsconfig.docs.json', 'utf8')
  const expectedScenarios = [
    'first-print',
    'order-template',
    'dispatch-barcode',
    'long-table',
    'shelf-labels',
    'controlled-template',
    'repository',
    'error-handling',
  ]
  for (const scenario of expectedScenarios) {
    assert.match(scenarioRegistry, new RegExp(`'${escapePattern(scenario)}'`), `Missing scenario: ${scenario}`)
    assert.match(readFileSync('docs/playground.md', 'utf8'), new RegExp(escapePattern(scenario)), `Playground must link to ${scenario}`)
  }
  assert.match(readFileSync('docs-demo/App.vue', 'utf8'), /query\.get\('embed'\) === '1'/)
  assert.match(docsTypeConfig, /examples\/docs\/\*\*\/\*\.vue/)
  assert.match(docsTypeConfig, /docs-demo\/\*\*\/\*\.vue/)
  assert.doesNotMatch(libraryBuildConfig, /docs-demo/, 'Library declarations must not include the documentation demo application.')
  assert.doesNotMatch(libraryBuildConfig, /"examples\/docs/, 'Library declarations must not include documentation examples.')
  assert.match(config, /\/recipes\//)
})

it('keeps the product demo independent from the VitePress documentation experience', () => {
  const app = readFileSync('src/App.vue', 'utf8')
  const rootViteConfig = readFileSync('vite.config.ts', 'utf8')
  const scripts = readFileSync('package.json', 'utf8')
  assert.match(app, /import PrintDesigner from '.\/print-designer\/index\.vue'/)
  assert.match(app, /<PrintDesigner height="100dvh" \/>/)
  assert.equal(existsSync('src/demo/DemoShell.vue'), false, 'Documentation scenario components must not live under src/.')
  assert.equal(existsSync('src/demo/scenarioRegistry.ts'), false, 'Documentation scenario registries must not live under src/.')
  assert.doesNotMatch(rootViteConfig, /@squirtles331\/vue3-plugin-print/, 'The root Vite app must not resolve documentation consumer aliases.')
  for (const script of ['docs-demo:dev', 'build:docs-demo', 'typecheck:docs']) {
    assert.match(scripts, new RegExp(escapePattern(script)), `Missing isolated documentation script: ${script}`)
  }
})

it('uses a custom home and layout while retaining VitePress native behavior', () => {
  const home = readFileSync('docs/index.md', 'utf8')
  const theme = readFileSync('docs/.vitepress/theme/index.ts', 'utf8')
  const layout = readFileSync('docs/.vitepress/theme/components/DocsLayout.vue', 'utf8')
  const config = readFileSync('docs/.vitepress/config.ts', 'utf8')
  assert.match(home, /<DocsHome \/>/)
  assert.doesNotMatch(home, /^hero:/m)
  assert.doesNotMatch(home, /^features:/m)
  assert.match(theme, /Layout: DocsLayout/)
  assert.match(layout, /DefaultTheme/)
  for (const route of ['/guide/', '/manual/', '/elements/', '/api/', '/recipes/', '/resources/', '/releases/']) {
    assert.match(config, new RegExp(`'${escapePattern(route)}'`), `Missing contextual sidebar for ${route}`)
  }
})

it('documents the complete public component API without claiming unsupported output', () => {
  const componentApi = readFileSync('docs/api/component.md', 'utf8')
  const publicProps = ['runtimeData', 'repository', 'storageNamespace', 'height', 'printPolicy', 'template']
  const publicEvents = ['ready', 'template-change', 'update:template', 'update:runtimeData', 'error']
  const publicMethods = ['whenReady()', 'loadTemplate(document, options?)', 'getTemplate()', 'setRuntimeData(data)', 'print(data?)']
  const runtimeExports = [
    'PrintTemplateStudio',
    'createBlankTemplateDocument()',
    'validateTemplateDocument()',
    'createLocalTemplateRepository()',
    'createRestTemplateRepository()',
    'createLocalRuntimeDataDraftRepository()',
  ]
  for (const name of [...publicProps, ...publicEvents, ...publicMethods, ...runtimeExports]) {
    assert.match(componentApi, new RegExp(escapePattern(name)), `Component API must document ${name}`)
  }

  const printManual = readFileSync('docs/manual/preview-and-print.md', 'utf8')
  assert.match(printManual, /当前版本只提供浏览器原生打印/)
  assert.match(printManual, /PDF 或图片导出/)
  assert.match(printManual, /静默打印/)

  const header = readFileSync('src/print-designer/editor/shell/HeaderBar.vue', 'utf8')
  assert.match(header, />\s*导出模板\s*</)
})

it('keeps documented props, events, and exposed methods aligned with their source declarations', () => {
  const types = readFileSync('src/print-designer/types.ts', 'utf8')
  const component = readFileSync('src/print-designer/index.vue', 'utf8')
  const documentation = readFileSync('docs/api/component.md', 'utf8')

  const propsBody = types.match(/export interface PrintTemplateStudioProps \{([\s\S]*?)\n\}/)?.[1] || ''
  const sourceProps = [...propsBody.matchAll(/^\s+(\w+)\??:/gm)].map(match => match[1]).sort()
  assert.deepEqual(sourceProps, ['height', 'printPolicy', 'repository', 'runtimeData', 'storageNamespace', 'template'])

  const eventsBody = component.match(/defineEmits<\{([\s\S]*?)\}>\(\)/)?.[1] || ''
  const sourceEvents = [...eventsBody.matchAll(/^\s+'([^']+)'/gm)].map(match => match[1]).sort()
  assert.deepEqual(sourceEvents, ['error', 'ready', 'template-change', 'update:runtimeData', 'update:template'])

  const exposeBody = component.match(/defineExpose\(\{([\s\S]*?)\n\}\)/)?.[1] || ''
  const sourceMethods = [...exposeBody.matchAll(/^\s{2}(?:async )?(\w+)\(/gm)].map(match => match[1]).sort()
  assert.deepEqual(sourceMethods, ['getTemplate', 'loadTemplate', 'print', 'setRuntimeData', 'whenReady'])

  for (const name of [...sourceProps, ...sourceEvents, ...sourceMethods]) {
    assert.match(documentation, new RegExp(escapePattern(name)), `API documentation must include source declaration ${name}`)
  }
})
