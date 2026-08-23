// @vitest-environment jsdom
import type { TemplateDocument, UnknownRecord } from '../src/print-designer/types.js'
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it, vi } from 'vitest'
import PrintTemplateStudio from '../src/print-designer/index.vue'

const calls = vi.hoisted(() => ({ hostData: [] as unknown[], printData: [] as unknown[] }))

vi.mock('../src/print-designer/editor/EditorRoot.vue', async () => {
  const { defineComponent, h } = await import('vue')
  const { createBlankTemplateDocument } = await import('../src/print-designer/template/templateDocument.js')
  return { default: defineComponent({
    name: 'EditorRootStub',
    setup(_props, { expose }) {
      const document = createBlankTemplateDocument()
      expose({
        async loadTemplate(template: TemplateDocument) { return { document: template, issues: [] } },
        getTemplate() { return { valid: true, document, issues: [] } },
        setHostRuntimeData(data: UnknownRecord) { calls.hostData.push(data) },
        setRuntimeData(data: UnknownRecord) { calls.hostData.push(data) },
        setPrintPolicy() {},
        async print(data?: UnknownRecord) { calls.printData.push(data) },
      })
      return () => h('div', { class: 'editor-root-stub' })
    },
  }) }
})

it('uses print data once without replacing the current preview data', async () => {
  calls.hostData.length = 0
  calls.printData.length = 0
  const previewData = { orderNo: 'preview' }
  const oneTimeData = { orderNo: 'one-time' }
  const wrapper = mount(PrintTemplateStudio, { props: { runtimeData: previewData } })
  await (wrapper.vm as unknown as { whenReady: () => Promise<unknown> }).whenReady()
  assert.deepEqual(calls.hostData.at(-1), previewData)
  const hostUpdateCount = calls.hostData.length

  await (wrapper.vm as unknown as { print: (data?: UnknownRecord) => Promise<void> }).print(oneTimeData)
  assert.deepEqual(calls.printData.at(-1), oneTimeData)
  assert.equal(calls.hostData.length, hostUpdateCount)

  await (wrapper.vm as unknown as { print: (data?: UnknownRecord) => Promise<void> }).print()
  assert.equal(calls.printData.at(-1), undefined)
  wrapper.unmount()
})
