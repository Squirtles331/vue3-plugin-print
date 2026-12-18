import { expect, it, vi } from 'vitest'
import { reactive } from 'vue'
import { createDesignerSession } from '../src/printTemplate/designerSession.js'

// Exercise the adapter's session boundaries without a browser or the UMD global.
function startSession(template) {
  const event = { on: vi.fn(), off: vi.fn(), trigger: vi.fn() }
  const view = {
    hinnn: { event },
    requestAnimationFrame: vi.fn(() => 1),
    cancelAnimationFrame: vi.fn(),
  }
  const document = Object.assign(new EventTarget(), {
    defaultView: view,
    body: {},
    querySelector: () => new EventTarget(),
  })
  const target = {
    find: () => target,
    removeClass: () => target,
    removeAttr: vi.fn(),
    hide: vi.fn(),
    empty: vi.fn(),
  }
  const $ = Object.assign(() => target, { _data: () => ({}) })
  const panel = {
    getTarget: () => target,
    designPaper: { zoom: vi.fn(), createWaterMark: vi.fn() },
    width: 210,
    height: 297,
    printElements: [],
  }
  class PrintTemplate {
    constructor(options) {
      this.content = options.template
      this.historyList = [{}]
      this.historyPos = 0
      this.printPanels = [panel]
      this.editingPanel = panel
    }

    design() {}
    setOnImageChooseClick() {}
    getPrintElementSelectEventKey() { return 'element-selected' }
    getJson() { return this.content }
    getPanel() { return panel }
    selectPanel() {}
    clear() {}
    update(next) {
      this.content = next
      // The engine may silently drop an unsupported element.
      panel.printElements = []
    }
  }
  const session = createDesignerSession({
    hiprint: { PrintTemplate },
    $,
    document,
    template,
    canvas: '#canvas',
    settings: '#settings',
    onChange: vi.fn(),
    onInspect: vi.fn(),
  })
  return { session, view, event, panel }
}

it('designer accepts reactive templates, detaches snapshots and cleans up pending work', () => {
  const template = reactive({ panels: [{ paperType: 'A4', name: 'A' }] })
  const { session, view, event, panel } = startSession(template)
  template.panels[0].name = 'B'
  expect(session.getTemplate().panels[0].name).toBe('A')
  session.setZoom(1.25)
  expect(panel.designPaper.zoom).toHaveBeenLastCalledWith(1.25)
  expect(event.trigger).not.toHaveBeenCalled()
  session.update(template)
  const snapshot = session.getTemplate()
  snapshot.panels[0].name = 'C'
  expect(session.getTemplate().panels[0].name).toBe('B')
  expect(template.panels[0]).not.toHaveProperty('index')
  session.dispose()
  expect(view.cancelAnimationFrame).toHaveBeenCalledWith(1)
  expect(event.off).toHaveBeenCalledWith(...event.on.mock.calls[0])
})

it('a failed import rolls back changes without recording a history entry', () => {
  const template = { panels: [{ index: 0, paperType: 'A4', name: 'Original' }] }
  const { session, event } = startSession(template)
  expect(() => session.update({ panels: [{ width: 0, height: 80 }] })).toThrow(/纸张尺寸/)
  const element = { printElementType: { type: 'unknown' }, options: {} }
  expect(() => session.update({ panels: [{ paperType: 'A5', printElements: [element] }] }))
    .toThrow(/加载失败/)
  expect(session.getTemplate()).toEqual(template)
  expect(event.trigger).not.toHaveBeenCalled()
  session.dispose()
})
