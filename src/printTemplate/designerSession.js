import { tableColumnsForField } from './businessTemplate.js'

// 宿主可以传入嵌套的 Vue 响应式对象。按 hiprint 的 JSON 格式复制，避免将代理传给引擎。
function cloneJson(value) {
  return JSON.parse(JSON.stringify(value))
}

// hiprint 0.0.62 的实例没有 destroy。设计态的挂载、选择和清理由此处负责。
export function createDesignerSession({
  hiprint,
  $,
  document,
  template,
  canvas,
  settings,
  onChange,
  onInspect,
  onChooseImage,
  managed = false,
}) {
  const canvasRoot = document.querySelector(canvas)
  const settingsRoot = document.querySelector(settings)
  const events = document.defaultView.hinnn.event
  const ownedHandlers = []
  const ownedEvents = []
  let instance
  let updateError
  let disposed = false
  let pendingRefresh
  let pendingPropertyChange
  let canvasGesture = false
  let zoom = 1
  let copiedElements = []

  function trackEngineHandlers(action) {
    const targets = [document, document.body]
    const previous = targets.map(
      target =>
        new Set(Object.values($._data(target, 'events') || {}).flat()),
    )
    const subscribe = events.on
    events.on = function (name, handler) {
      ownedEvents.push({ name, handler })
      return subscribe.call(this, name, handler)
    }
    try {
      return action()
    }
    finally {
      events.on = subscribe
      targets.forEach((target, index) => {
        for (const [type, handlers] of Object.entries(
          $._data(target, 'events') || {},
        )) {
          for (const entry of [...handlers]) {
            if (previous[index].has(entry))
              continue
            // 每个 hiprint 面板都会注册 Ctrl+Z，由工作台统一处理。
            if (target === document && type === 'keydown')
              $(target).off(type, entry.handler)
            else ownedHandlers.push({ target, type, entry })
          }
        }
      })
    }
  }

  function getTemplate() {
    return cloneJson(instance.getJson())
  }

  function panelIndex() {
    return instance.printPanels.indexOf(instance.editingPanel)
  }

  function selection() {
    const elements = instance.getSelectEls()
    const table = instance.editingPanel.printElements.find(element =>
      element.designTarget?.is('[data-designer-selected]'),
    )
    return elements.length || !table ? elements : [table]
  }

  function supportsOption(element, name) {
    const config = element.getConfigOptions()
    const options = config.tabs?.length
      ? config.tabs.flatMap(tab => tab.options)
      : config.supportOptions
    return options?.some(option => option.name === name)
  }

  function getSelectionOptions(element) {
    const options = {}
    if ($.data(element.designTarget[0], 'hidraggable')) {
      options.draggable = element.options.draggable !== false
    }
    for (const name of [
      'fontSize',
      'fontWeight',
      'textAlign',
      'textContentVerticalAlign',
      'fontFamily',
      'color',
      'backgroundColor',
      'zIndex',
      'transform',
    ]) {
      if (supportsOption(element, name)) {
        options[name] = element.options.getValueFromOptionsOrDefault(name)
      }
    }
    if ('fontSize' in options && options.fontSize == null) {
      const style = document.defaultView.getComputedStyle(
        element.designTarget[0],
      )
      options.fontSize = document.defaultView.hinnn.px.toPt(
        Number.parseFloat(style.fontSize),
      )
    }
    if ('fontFamily' in options) {
      // 与 hiprint 原生字体下拉保持一致，兼容元素自带的字体列表。
      options.fontChoices = element.getFontList() ?? [
        { value: 'SimSun', title: '宋体' },
        { value: 'Microsoft YaHei', title: '微软雅黑' },
      ]
    }
    return options
  }

  function clearTableSelection() {
    $(canvas)
      .find('[data-designer-selected]')
      .removeAttr('data-designer-selected')
  }

  function onElementInspected({ printElement }) {
    clearTableSelection()
    if (printElement.printElementType.type === 'table') {
      const panel = instance.editingPanel
      panel.mouseRect?.target?.remove()
      panel.mouseRect = undefined
      panel.getTarget().find('div[panelindex]').removeClass('selected').hide()
      printElement.designTarget.attr('data-designer-selected', '')
    }
    onInspect()
    scheduleRefresh()
  }

  function scheduleRefresh() {
    if (disposed || pendingRefresh !== undefined)
      return
    pendingRefresh = document.defaultView.requestAnimationFrame(() => {
      pendingRefresh = undefined
      onChange()
    })
  }

  function recordChange(description) {
    const latest = instance.historyList[instance.historyPos]?.json
    if (JSON.stringify(latest) !== JSON.stringify(getTemplate())) {
      events.trigger(`hiprintTemplateDataChanged_${instance.id}`, description)
    }
    scheduleRefresh()
  }

  function onNativeChange(type, json) {
    // 0.0.62 满 50 条时会截掉刚写入的快照。保留初始状态和最近的操作。
    if (instance.historyList.at(-1).json !== json) {
      if (
        JSON.stringify(instance.historyList.at(-1).json)
        === JSON.stringify(json)
      ) {
        scheduleRefresh()
        return
      }
      instance.historyList.splice(1, 1)
      instance.historyList.push({
        id: events.getNameWithId('designer-history'),
        type,
        json,
      })
    }
    // 原生列编辑会在失焦和“确定”时重复提交同一快照。
    const position = instance.historyPos
    if (
      position > 0
      && JSON.stringify(instance.historyList[position - 1].json)
      === JSON.stringify(json)
    ) {
      instance.historyList.splice(position, 1)
      instance.historyPos--
    }
    scheduleRefresh()
  }

  function onSettingsInput(event) {
    if (event.type === 'keydown' && event.key !== 'Enter')
      return
    scheduleHistoryCheck('属性修改')
  }

  function scheduleHistoryCheck(description) {
    if (pendingPropertyChange !== undefined)
      return
    // 等原生事件处理完成，再补记引擎未记录的更改。
    pendingPropertyChange = document.defaultView.requestAnimationFrame(() => {
      pendingPropertyChange = undefined
      recordChange(description)
    })
  }

  function onCanvasClick(event) {
    const target = event.target
    if (target.closest('.hiprint-paperNumber')) {
      // 页码点击也使用工作台的纸张设置，避免原生设置与其重复显示。
      event.stopPropagation()
      clearSelection()
      onInspect()
      scheduleRefresh()
      return
    }
    const element = target.closest('.hiprint-printElement.design')
    if (!element || !element.classList.contains('hiprint-printElement-table')) {
      clearTableSelection()
    }
    if (
      !element
      && target.closest('.hiprint-printPaper')
      && !instance.editingPanel.mouseRect?.target?.[0]?.isConnected
    ) {
      clearSelection()
    }
    // 表头的原生点击会打开列属性。其他表格区域打开整表属性。
    if (
      element?.classList.contains('hiprint-printElement-table')
      && !target.closest('thead')
    ) {
      const table = instance.editingPanel.printElements.find(
        item => item.designTarget?.[0] === element,
      )
      if (table && !target.closest('.resizebtn, .del-btn')) {
        events.trigger(instance.getPrintElementSelectEventKey(), {
          printElement: table,
        })
      }
    }
    scheduleRefresh()
  }

  function startCanvasGesture() {
    canvasGesture = true
  }

  function guardLockedSelection(event) {
    if (event.ctrlKey || event.metaKey || event.button !== 0)
      return
    const node = event.target.closest(
      '.hiprint-printElement.design, .mouseRect',
    )
    const selected = selection()
    if (
      node
      && selected.length > 1
      && selected.some(element => element.options.draggable === false)
      && (node.classList.contains('mouseRect')
        || selected.some(element => element.designTarget?.[0] === node))
    ) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  function endCanvasGesture() {
    if (!canvasGesture)
      return
    canvasGesture = false
    scheduleHistoryCheck('画布修改')
  }

  function onCanvasKeyDown(event) {
    if (event.target.closest('input, textarea, select, [contenteditable]'))
      return
    if (
      (event.key === 'Delete' || event.key === 'Backspace')
      && selection().length
    ) {
      event.preventDefault()
      event.stopPropagation()
      deleteElements()
    }
  }

  function dispose() {
    disposed = true
    if (pendingRefresh !== undefined)
      document.defaultView.cancelAnimationFrame(pendingRefresh)
    if (pendingPropertyChange !== undefined)
      document.defaultView.cancelAnimationFrame(pendingPropertyChange)
    canvasRoot.removeEventListener('click', onCanvasClick, true)
    canvasRoot.removeEventListener('keydown', onCanvasKeyDown, true)
    canvasRoot.removeEventListener('pointerdown', startCanvasGesture, true)
    canvasRoot.removeEventListener('mousedown', guardLockedSelection, true)
    document.removeEventListener('pointerup', endCanvasGesture, true)
    document.removeEventListener('pointercancel', endCanvasGesture, true)
    for (const type of ['click', 'change', 'keydown']) {
      settingsRoot.removeEventListener(type, onSettingsInput, true)
    }
    for (const { target, type, entry } of ownedHandlers) {
      $(target).off(
        type + (entry.namespace ? `.${entry.namespace}` : ''),
        entry.selector,
        entry.handler,
      )
    }
    if (instance) {
      clearSettings()
      instance.onDataChanged = undefined
      instance.history = false
      for (const panel of instance.printPanels) {
        const paper = panel.designPaper
        paper?.createWaterMark(true, paper.panelIdx, {})
      }
    }
    for (const { name, handler } of ownedEvents) events.off(name, handler)
    if (instance) {
      instance.clear()
      instance.container = undefined
      instance.editingPanel = undefined
      instance.printPanels = []
    }
    $(canvas).empty()
    $(settings).empty()
  }

  try {
    trackEngineHandlers(() => {
      instance = new hiprint.PrintTemplate({
        template: cloneJson(template),
        settingContainer: settings,
        history: true,
        onDataChanged: onNativeChange,
        onUpdateError: (error) => {
          updateError = error
        },
      })
      instance.design(canvas, { grid: true })
      instance.setOnImageChooseClick((option) => {
        onChooseImage?.((source) => {
          // 原生属性实例在切页、切换选择和导入后会被销毁。
          if (disposed || !option.target?.[0]?.isConnected)
            return
          option.refresh(source)
          recordChange('选择图片')
        })
      })
      instance.historyList[0].json = getTemplate()
      events.on(instance.getPrintElementSelectEventKey(), onElementInspected)
    })
    if (updateError)
      throw updateError
    setPaperZoom()
    canvasRoot.addEventListener('click', onCanvasClick, true)
    canvasRoot.addEventListener('keydown', onCanvasKeyDown, true)
    canvasRoot.addEventListener('pointerdown', startCanvasGesture, true)
    canvasRoot.addEventListener('mousedown', guardLockedSelection, true)
    document.addEventListener('pointerup', endCanvasGesture, true)
    document.addEventListener('pointercancel', endCanvasGesture, true)
    for (const type of ['click', 'change', 'keydown']) {
      settingsRoot.addEventListener(type, onSettingsInput, true)
    }
  }
  catch (error) {
    dispose()
    throw error
  }

  function setPaperZoom() {
    // PrintTemplate.zoom 会清除已导入的 panel.scale。仅缩放设计态纸张。
    const history = instance.history
    instance.history = false
    try {
      instance.editingPanel.designPaper.zoom(zoom)
    }
    finally {
      instance.history = history
    }
  }

  function clearSelection() {
    const panel = instance.editingPanel
    panel.mouseRect?.target?.remove()
    panel.mouseRect = undefined
    panel.getTarget().find('div[panelindex]').removeClass('selected').hide()
    clearTableSelection()
    clearSettings()
  }

  function clearSettings() {
    ownedEvents.find(({ name }) => name === 'clearSettingContainer')?.handler()
  }

  function selectPage(index) {
    if (index === panelIndex())
      return
    clearSelection()
    instance.selectPanel(index)
    setPaperZoom()
  }

  function hasPaperSize(panel) {
    return [panel.width, panel.height].every(
      size =>
        (typeof size === 'number' || typeof size === 'string')
        && Number.isFinite(Number(size))
        && Number(size) > 0,
    )
  }

  function applyTemplate(panels, page) {
    updateError = undefined
    clearSelection()
    instance.history = false
    try {
      trackEngineHandlers(() => {
        for (const panel of instance.printPanels) {
          panel.designPaper.createWaterMark(
            true,
            panel.designPaper.panelIdx,
            {},
          )
        }
        // addPrintPanel 会补齐纸张默认值，update 自己补页时直接使用原对象。
        while (instance.printPanels.length < panels.length) {
          instance.addPrintPanel(undefined, true)
        }
        instance.update({ panels })
      })
      if (updateError)
        throw updateError
      // 0.0.62 的面板 update 会吞掉部分错误，并保留多余面板。
      for (const [index, panel] of panels.entries()) {
        const rendered = instance.getPanel(index)
        if (
          !rendered
          || !hasPaperSize(rendered)
          || rendered.printElements.length
          !== (panel.printElements?.length || 0)
          || rendered.printElements.some(
            element => !element.designTarget?.[0]?.isConnected,
          )
        ) {
          throw new Error(`第 ${index + 1} 页加载失败，请检查纸张和元素类型`)
        }
      }
      while (instance.printPanels.length > panels.length) {
        instance.deletePanel(instance.printPanels.length - 1)
      }
      instance.selectPanel(Math.min(page, panels.length - 1))
      setPaperZoom()
    }
    finally {
      instance.history = true
    }
  }

  function replaceTemplate(json, page = 0) {
    const panels = cloneJson(json.panels).map((panel, index) => {
      if (
        (!panel.paperType || panel.height !== undefined)
        && !hasPaperSize(panel)
      ) {
        throw new Error(`第 ${index + 1} 页的纸张尺寸无效`)
      }
      for (const element of panel.printElements || []) {
        if (
          !element.printElementType
          && !hiprint.PrintElementTypeManager.getElementType(element.tid)
        ) {
          throw new Error(`第 ${index + 1} 页包含无法识别的元素`)
        }
      }
      // 页签和 hiprint 的页操作都使用面板数组下标。
      return { ...panel, index }
    })
    const previous = getTemplate()
    const previousPage = panelIndex()
    try {
      applyTemplate(panels, page)
    }
    catch (error) {
      applyTemplate(previous.panels, previousPage)
      throw error
    }
  }

  function updateTableBinding(table, change) {
    const page = panelIndex()
    const index = instance.editingPanel.printElements.indexOf(table)
    const json = getTemplate()
    const entity = json.panels[page].printElements[index]
    change(entity.options)
    replaceTemplate(json, page)
    recordChange('绑定明细字段')
    inspectElement(instance.editingPanel.printElements[index].id)
  }
  function mountElement(panel, element, measure) {
    panel.appendDesignPrintElement(panel.designPaper, element, measure)
    element.design(undefined, panel.designPaper)
  }

  function deleteElements(id, description = '删除元素') {
    const panel = instance.editingPanel
    const elements
      = id === undefined
        ? selection()
        : [panel.getElementById(id)].filter(Boolean)
    if (!elements.length)
      return
    clearSelection()
    elements.forEach(element => instance.deletePrintElement(element))
    recordChange(description)
  }

  function selectedElementEntities() {
    return selection().map(element => cloneJson(element.getPrintElementEntity(true)))
  }

  function insertElements(entities, description, position) {
    if (!entities.length)
      return
    const panel = instance.editingPanel
    const start = panel.printElements.length
    const offsetLeft = position ? position.left - entities[0].options.left : 10
    const offsetTop = position ? position.top - entities[0].options.top : 10
    try {
      trackEngineHandlers(() => {
        for (const [index, entity] of entities.entries()) {
          panel.insertPrintElementToPanel(cloneJson(entity))
          if (panel.printElements.length === start + index) {
            throw new Error('无法插入此元素')
          }
          const inserted = panel.printElements.at(-1)
          inserted.updateSizeAndPositionOptions(
            inserted.options.getLeft() + offsetLeft,
            inserted.options.getTop() + offsetTop,
          )
          mountElement(panel, inserted, false)
        }
      })
    }
    catch (error) {
      for (const inserted of panel.printElements.splice(start))
        inserted.delete()
      throw error
    }
    recordChange(description)
    if (entities.length === 1)
      inspectElement(panel.printElements[start].id)
  }

  function inspectElement(id) {
    const element = instance.editingPanel.getElementById(id)
    if (!element)
      return
    clearSelection()
    const target = element.designTarget
    if (element.printElementType.type === 'table') {
      events.trigger(instance.getPrintElementSelectEventKey(), {
        printElement: element,
      })
    }
    else {
      // hiprint 用 click 构建选择框，直接发送属性事件不会改变选择。
      target[0].click()
      if (!target.children('.resize-panel').hasClass('selected'))
        return
      if (!settingsRoot.firstChild) {
        events.trigger(instance.getPrintElementSelectEventKey(), {
          printElement: element,
        })
      }
    }
    target[0].focus({ preventScroll: true })
    target[0].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    scheduleRefresh()
  }

  return {
    getTemplate,
    getState() {
      const json = getTemplate()
      const currentPage = panelIndex()
      const selected = selection()
      const single = selected.length === 1 ? selected[0] : null
      return {
        json,
        pages: json.panels.map((panel, index) =>
          typeof panel.name === 'string' && panel.name.trim()
            ? panel.name
            : `第 ${index + 1} 页`,
        ),
        currentPage,
        paper: json.panels[currentPage],
        elements: instance.editingPanel.printElements.map(element => ({
          id: element.id,
          label: element.options.title || element.getTitle(),
          type: element.options.textType || element.printElementType.type,
          locked: element.options.draggable === false,
        })),
        selection: selected.map(element => element.id),
        selectedTable:
          single?.printElementType.type === 'table'
            ? json.panels[currentPage].printElements[
              instance.editingPanel.printElements.indexOf(single)
            ]?.options
            : null,
        selectionOptions: single ? getSelectionOptions(single) : {},
        alignCount: selected.some(
          element => element.options.draggable === false,
        )
          ? 0
          : instance.getSelectEls().length,
        history: instance.historyList.map(({ type, id }) => ({ type, id })),
        historyPosition: instance.historyPos,
        canUndo: instance.historyPos > 0,
        canRedo: instance.historyPos < instance.historyList.length - 1,
        canPaste: copiedElements.length > 0,
      }
    },
    getPaperGeometry() {
      const paper = instance.editingPanel.designPaper
      const bounds = paper.getTarget()[0].getBoundingClientRect()
      const content = paper.paperContentTarget[0].getBoundingClientRect()
      return {
        bounds,
        originX: content.left,
        originY: content.top,
        pixelsPerMillimeter: bounds.width / instance.editingPanel.width,
      }
    },
    getSelectionGeometry() {
      const selected = selection()
      const nodes = selected
        .map(element => element.designTarget?.[0])
        .filter(node => node?.isConnected)
      if (!nodes.length)
        return null
      const boxes = nodes.map(node => node.getBoundingClientRect())
      return {
        left: Math.min(...boxes.map(box => box.left)),
        top: Math.min(...boxes.map(box => box.top)),
        right: Math.max(...boxes.map(box => box.right)),
        bottom: Math.max(...boxes.map(box => box.bottom)),
        size:
          selected.length === 1
            ? {
                width: selected[0].options.width,
                height: selected[0].options.height,
              }
            : null,
      }
    },
    getDropPosition({ clientX, clientY, target }) {
      const panel = instance.editingPanel
      const paper = panel.designPaper
      const paperNode = paper.getTarget()[0]
      if (!paperNode.contains(target))
        return null
      const bounds = paperNode.getBoundingClientRect()
      if (
        clientX < bounds.left
        || clientX >= bounds.right
        || clientY < bounds.top
        || clientY >= bounds.bottom
      ) {
        return null
      }

      const content = paper.paperContentTarget[0].getBoundingClientRect()
      const { px } = document.defaultView.hinnn
      return {
        left: panel.mathroundToporleft(
          px.toPt(Math.max(0, clientX - content.left) / zoom),
        ),
        top: panel.mathroundToporleft(
          px.toPt(Math.max(0, clientY - content.top) / zoom),
        ),
      }
    },
    addElement(tid, { left, top }) {
      const panel = instance.editingPanel
      const element
        = hiprint.PrintElementTypeManager.getElementType(
          tid,
        ).createPrintElement()
      if (managed && element.printElementType.type === 'table')
        element.printElementType.isEnableEditField = false
      element.setTemplateId(instance.id)
      element.setPanel(panel)
      element.updateSizeAndPositionOptions(left, top)
      trackEngineHandlers(() => mountElement(panel, element, true))
      panel.printElements.push(element)
      recordChange('新增元素')
      inspectElement(element.id)
    },
    inspectElement,
    setSelectedOption(name, value) {
      const selected = selection()
      if (name === 'draggable') {
        if (selected.length !== 1 || typeof value !== 'boolean')
          return
        const element = selected[0]
        if (!$.data(element.designTarget[0], 'hidraggable'))
          return
        element.options.draggable = value
        element.designTarget.hidraggable('update', { draggable: value })
        recordChange(value ? '解锁移动' : '锁定移动')
        return
      }
      if (selected.length !== 1 || !supportsOption(selected[0], name))
        return
      selected[0].updateOption(name, value, true)
      recordChange('修改元素属性')
    },
    bindField(field, fields = []) {
      const selected = selection()
      if (selected.length !== 1)
        return
      if (fields.length && field) {
        const def = fields.find(item => item.key === field)
        const table = selected[0].printElementType.type === 'table'
        if (!def || table !== (def.type === 'array'))
          throw new Error(table ? '请选择明细数组' : '请选择单据字段')
        if (table) {
          if (selected[0].options.field !== field) {
            updateTableBinding(selected[0], (options) => {
              options.field = field
              options.columns = tableColumnsForField(def, options.width)
            })
          }
          return
        }
      }
      selected[0].updateOption('field', field, true)
      recordChange('绑定字段')
    },
    bindColumn({ row, index, key }) {
      const [table] = selection()
      if (table?.printElementType.type !== 'table')
        return
      updateTableBinding(table, (options) => {
        options.columns[row][index].field = key
      })
    },
    inspectContextTarget(target) {
      // 表头保留 hiprint 的列菜单。其余元素使用工作台菜单。
      if (target.closest('thead, input, textarea, select, [contenteditable]'))
        return false
      const node = target.closest('.hiprint-printElement.design')
      const element = instance.editingPanel.printElements.find(
        item => item.designTarget?.[0] === node,
      )
      if (!element)
        return false
      const selected = selection()
      // 撤销后框选计算可能包含此元素，但没有可继续操作的单选框。
      // 单选重新走原生选中；多选保留整组，避免右键缩减选择。
      if (selected.length <= 1 || !selected.includes(element))
        inspectElement(element.id)
      return true
    },
    deleteElements,
    duplicateElements() {
      insertElements(selectedElementEntities(), '克隆元素')
    },
    copyElements() {
      const entities = selectedElementEntities()
      if (entities.length)
        copiedElements = entities
    },
    cutElements() {
      const entities = selectedElementEntities()
      if (!entities.length)
        return
      copiedElements = entities
      deleteElements(undefined, '剪切元素')
    },
    pasteElements(position) {
      insertElements(copiedElements, '粘贴元素', position)
    },
    selectPage,
    addPage() {
      clearSelection()
      trackEngineHandlers(() => instance.addPrintPanel(undefined, true))
      setPaperZoom()
      recordChange('新增页面')
    },
    removePage(index) {
      if (instance.printPanels.length <= 1 || !instance.getPanel(index))
        return
      const current = panelIndex()
      const json = getTemplate()
      json.panels.splice(index, 1)
      replaceTemplate(json, index < current ? current - 1 : current)
      recordChange('删除页面')
    },
    alignElements(direction) {
      if (selection().some(element => element.options.draggable === false))
        return
      const minimum = direction.startsWith('distribute') ? 3 : 2
      if (instance.getSelectEls().length < minimum)
        return
      instance.setElsAlign(direction)
      recordChange('对齐元素')
    },
    setPaperSize(size) {
      if (typeof size === 'string')
        instance.setPaper(size)
      else instance.setPaper(size.width, size.height)
      recordChange('调整纸张尺寸')
    },
    rotatePaper() {
      instance.rotatePaper()
      recordChange('旋转纸张')
    },
    setPaperOptions(options) {
      const json = getTemplate()
      const page = panelIndex()
      const panel = json.panels[page]
      if (
        !Number.isFinite(options.paperHeader)
        || !Number.isFinite(options.paperFooter)
        || options.paperFooter <= options.paperHeader
      ) {
        throw new Error('页脚线必须位于页眉线之后')
      }
      for (const name of [
        'firstPaperFooter',
        'evenPaperFooter',
        'oddPaperFooter',
        'lastPaperFooter',
      ]) {
        const footer = options[name]
        if (
          footer != null
          && footer !== 0
          && (!Number.isFinite(footer) || footer <= options.paperHeader)
        ) {
          throw new Error('独立页脚必须位于页眉线之后，留空使用默认页脚')
        }
      }
      for (const name of [
        'name',
        'panelPaperRule',
        'panelPageRule',
        'paperNumberDisabled',
        'paperNumberContinue',
        'paperNumberFormat',
        'fontFamily',
        'leftOffset',
        'topOffset',
        'paperHeader',
        'paperFooter',
        'firstPaperFooter',
        'evenPaperFooter',
        'oddPaperFooter',
        'lastPaperFooter',
      ]) {
        panel[name] = options[name]
      }
      if (Object.hasOwn(options, 'orient'))
        panel.orient = options.orient
      if (options.watermarkOptions !== undefined)
        panel.watermarkOptions = options.watermarkOptions
      if (options.panelLayoutOptions !== undefined)
        panel.panelLayoutOptions = options.panelLayoutOptions
      replaceTemplate(json, page)
      recordChange('修改页面设置')
    },
    restoreHistory(index) {
      if (index === instance.historyPos || !instance.historyList[index])
        return
      replaceTemplate(instance.historyList[index].json, panelIndex())
      instance.historyPos = index
      instance.lastJson = getTemplate()
    },
    setZoom(value) {
      zoom = value
      setPaperZoom()
    },
    clear() {
      const json = getTemplate()
      json.panels.length = 1
      json.panels[0].printElements = []
      replaceTemplate(json)
      recordChange('清空设计')
    },
    update(json) {
      replaceTemplate(json)
      recordChange('应用模板')
    },
    dispose,
  }
}
