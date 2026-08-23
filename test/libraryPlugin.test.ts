import type { PrintTemplateStudioInstance, TemplateRepository } from '../src/index.js'
// @vitest-environment jsdom
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it } from 'vitest'
import { createApp, nextTick } from 'vue'
import PrintTemplateStudioPlugin, { createBlankTemplateDocument, PrintTemplateStudio } from '../src/index.js'
import * as packageEntry from '../src/index.js'
import { required } from './testUtils.js'

class TestResizeObserver implements ResizeObserver {
  constructor(_callback: ResizeObserverCallback) {}
  observe() { }
  unobserve() { }
  disconnect() { }
}
globalThis.ResizeObserver = TestResizeObserver
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  configurable: true,
  value: () => ({
    setTransform() { },
    clearRect() { },
    fillRect() { },
    beginPath() { },
    moveTo() { },
    lineTo() { },
    stroke() { },
    fillText() { },
    save() { },
    translate() { },
    rotate() { },
    restore() { },
  }),
})
function assertStudioInstance(value: unknown): asserts value is PrintTemplateStudioInstance {
  assert.ok(value !== null && typeof value === 'object')
  for (const method of ['whenReady', 'loadTemplate', 'getTemplate', 'setRuntimeData', 'print']) {
    assert.equal(typeof Reflect.get(value, method), 'function')
  }
}
it('registers the package component through the Vue plugin', () => {
  const app = createApp({ template: '<div />' })
  app.use(PrintTemplateStudioPlugin)
  assert.equal(app.component('PrintTemplateStudio'), PrintTemplateStudio)
  assert.equal(app.component('PdButton'), undefined)
  assert.equal(app.component('ElButton'), undefined)
})
it('does not expose removed low-level template helpers from the root package', () => {
  for (const removedExport of ['serializeTemplateDocument', 'createPublishReadyTemplatePayload', 'TEMPLATE_SCHEMA_VERSION']) {
    assert.equal(removedExport in packageEntry, false)
  }
})
it('isolates template state for multiple mounted designers', async () => {
  const first = mount(PrintTemplateStudio, { props: { storageNamespace: 'library-test-one', height: 320 }, attachTo: document.body })
  const second = mount(PrintTemplateStudio, { props: { storageNamespace: 'library-test-two', height: 320 }, attachTo: document.body })
  await nextTick()
  await nextTick()
  const template = createBlankTemplateDocument({ meta: { name: 'First instance' } })
  assertStudioInstance(first.vm)
  assertStudioInstance(second.vm)
  await first.vm.loadTemplate(template)
  await nextTick()
  await nextTick()
  assert.equal(required(first.vm.getTemplate().document).meta.name, 'First instance')
  assert.notEqual(required(second.vm.getTemplate().document).meta.name, 'First instance')
  const emittedTemplate = required(required(first.emitted('update:template')).at(-1))[0]
  assert.ok(emittedTemplate !== null && typeof emittedTemplate === 'object')
  assert.equal(Reflect.get(emittedTemplate, 'meta') && Reflect.get(Reflect.get(emittedTemplate, 'meta'), 'name'), 'First instance')
  first.unmount()
  second.unmount()
})
it('exposes a readiness promise for host integration', async () => {
  const wrapper = mount(PrintTemplateStudio, { props: { storageNamespace: 'library-ready', height: 320 }, attachTo: document.body })
  assertStudioInstance(wrapper.vm)
  const editor = await wrapper.vm.whenReady()
  for (const method of ['loadTemplate', 'getTemplate', 'setRuntimeData', 'print']) {
    assert.equal(typeof Reflect.get(editor, method), 'function')
  }
  assert.equal('setHostRuntimeData' in editor, false)
  assert.equal('setPrintPolicy' in editor, false)
  wrapper.unmount()
})
it('forwards repository failures through the component error event', async () => {
  const repository = {
    async list() { return [] },
    async get() { return null },
    async save() { throw new Error('Save rejected by host') },
    async delete() { return false },
  } satisfies TemplateRepository
  const wrapper = mount(PrintTemplateStudio, { props: { repository, height: 320 }, attachTo: document.body })
  await nextTick()
  await nextTick()
  await wrapper.find('.header-bar__chip.is-primary').trigger('click')
  await new Promise(resolve => setTimeout(resolve, 0))
  const payload = required(required(wrapper.emitted('error')).at(-1))[0]
  assert.ok(payload !== null && typeof payload === 'object')
  assert.equal(Reflect.get(payload, 'scope'), 'repository.save')
  assert.equal(Reflect.get(payload, 'code'), 'REPOSITORY_FAILED')
  assert.equal(Reflect.get(payload, 'message'), '保存模板失败')
  assert.equal(Reflect.get(Reflect.get(payload, 'cause') as object, 'message'), 'Save rejected by host')
  wrapper.unmount()
})
it('rejects invalid component and instance template inputs with a stable error code', async () => {
  const invalidTemplate = { ...createBlankTemplateDocument(), schemaVersion: 1 } as unknown as ReturnType<typeof createBlankTemplateDocument>
  const wrapper = mount(PrintTemplateStudio, { props: { template: invalidTemplate, height: 320 }, attachTo: document.body })
  assertStudioInstance(wrapper.vm)
  await wrapper.vm.whenReady()
  await nextTick()
  const initialPayload = required(required(wrapper.emitted('error')).at(-1))[0]
  assert.ok(initialPayload !== null && typeof initialPayload === 'object')
  assert.equal(Reflect.get(initialPayload, 'code'), 'TEMPLATE_INVALID')
  const result = await wrapper.vm.loadTemplate(invalidTemplate, { force: true })
  assert.equal(result?.document, null)
  const loadPayload = required(required(wrapper.emitted('error')).at(-1))[0]
  assert.ok(loadPayload !== null && typeof loadPayload === 'object')
  assert.equal(Reflect.get(loadPayload, 'scope'), 'template.load')
  assert.equal(Reflect.get(loadPayload, 'code'), 'TEMPLATE_INVALID')
  wrapper.unmount()
})
it('keeps the repository fixed until the component is remounted', async () => {
  let firstSaves = 0
  let secondSaves = 0
  const firstRepository: TemplateRepository = {
    async list() { return [] },
    async get() { return null },
    async save(document) { firstSaves += 1; return document },
    async delete() { return false },
  }
  const secondRepository: TemplateRepository = {
    async list() { return [] },
    async get() { return null },
    async save(document) { secondSaves += 1; return document },
    async delete() { return false },
  }
  const wrapper = mount(PrintTemplateStudio, { props: { repository: firstRepository, height: 320 }, attachTo: document.body })
  assertStudioInstance(wrapper.vm)
  await wrapper.vm.whenReady()
  await wrapper.setProps({ repository: secondRepository })
  await wrapper.find('.header-bar__chip.is-primary').trigger('click')
  await new Promise(resolve => setTimeout(resolve, 0))
  assert.equal(firstSaves, 1)
  assert.equal(secondSaves, 0)
  wrapper.unmount()
})
