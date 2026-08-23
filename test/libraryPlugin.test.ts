import type { PrintTemplateStudioInstance, TemplateRepository } from '../src/index.js'
// @vitest-environment jsdom
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it } from 'vitest'
import { createApp, nextTick } from 'vue'
import PrintTemplateStudioPlugin, { createBlankTemplateDocument, PrintTemplateStudio } from '../src/index.js'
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
  for (const method of ['whenReady', 'loadTemplateDocument', 'replaceTemplateDocument', 'getTemplateDocument', 'getPublishReadyTemplatePayload', 'setRuntimeData', 'print']) {
    assert.equal(typeof Reflect.get(value, method), 'function')
  }
}
it('registers the package component through the Vue plugin', () => {
  const app = createApp({ template: '<div />' })
  app.use(PrintTemplateStudioPlugin)
  assert.equal(app.component('PrintTemplateStudio'), PrintTemplateStudio)
  assert.ok(app.component('PdButton'))
  assert.equal(app.component('ElButton'), undefined)
})
it('isolates template state for multiple mounted designers', async () => {
  const first = mount(PrintTemplateStudio, { props: { storageKey: 'library-test-one', height: 320 }, attachTo: document.body })
  const second = mount(PrintTemplateStudio, { props: { storageKey: 'library-test-two', height: 320 }, attachTo: document.body })
  await nextTick()
  await nextTick()
  const template = createBlankTemplateDocument({ meta: { name: 'First instance' } })
  assertStudioInstance(first.vm)
  assertStudioInstance(second.vm)
  first.vm.loadTemplateDocument(template)
  await nextTick()
  await nextTick()
  assert.equal(required(first.vm.getTemplateDocument()?.document).meta.name, 'First instance')
  assert.notEqual(required(second.vm.getTemplateDocument()?.document).meta.name, 'First instance')
  const emittedTemplate = required(required(first.emitted('update:template')).at(-1))[0]
  assert.ok(emittedTemplate !== null && typeof emittedTemplate === 'object')
  assert.equal(Reflect.get(emittedTemplate, 'meta') && Reflect.get(Reflect.get(emittedTemplate, 'meta'), 'name'), 'First instance')
  first.unmount()
  second.unmount()
})
it('exposes a readiness promise for host integration', async () => {
  const wrapper = mount(PrintTemplateStudio, { props: { storageKey: 'library-ready', height: 320 }, attachTo: document.body })
  assertStudioInstance(wrapper.vm)
  const editor = await wrapper.vm.whenReady()
  assert.equal(typeof editor.getTemplateDocument, 'function')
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
  assert.equal(Reflect.get(payload, 'message'), 'Save rejected by host')
  wrapper.unmount()
})
