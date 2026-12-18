<script setup>
import { Plus } from '@element-plus/icons-vue'
import { ElButton, ElEmpty, ElMessage, ElMessageBox, vLoading } from 'element-plus'
import saveAs from 'file-saver'
import {
  computed,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  useId,
  useTemplateRef,
  watch,
} from 'vue'
import { checkBusinessTemplate } from '../businessTemplate'
import { createDesignerSession } from '../designerSession'
import { PRINT_TEMPLATE_EXAMPLES } from '../examples'
import { initDefaultPrintElements, printTemplate } from '../hiprint'
import {
  readLocalTemplates,
  removeLocalTemplate,
  saveLocalTemplate,
} from '../localTemplateStore'
import { parseTemplateFile } from '../templateFile'
import { makeEmptyTemplate } from '../templateModel'
import PrintTemplateCanvas from './PrintTemplateCanvas.vue'
import PrintTemplateContextMenu from './PrintTemplateContextMenu.vue'
import PrintTemplateDataFields from './PrintTemplateDataFields.vue'
import PrintTemplateDesignerHeader from './PrintTemplateDesignerHeader.vue'
import PrintTemplateDesignerPreview from './PrintTemplateDesignerPreview.vue'
import PrintTemplateDesignerToolbar from './PrintTemplateDesignerToolbar.vue'
import PrintTemplateElementPanel from './PrintTemplateElementPanel.vue'
import PrintTemplateExamplesDialog from './PrintTemplateExamplesDialog.vue'
import PrintTemplateHistory from './PrintTemplateHistory.vue'
import PrintTemplateJsonDialog from './PrintTemplateJsonDialog.vue'
import PrintTemplateLocalTemplatesDialog from './PrintTemplateLocalTemplatesDialog.vue'
import PrintTemplateOverview from './PrintTemplateOverview.vue'
import PrintTemplatePageStructure from './PrintTemplatePageStructure.vue'
import PrintTemplatePropertyPanel from './PrintTemplatePropertyPanel.vue'

import PrintTemplateWorkspacePanel from './PrintTemplateWorkspacePanel.vue'

const props = defineProps({
  businessType: String,
  templateName: String,
  fields: { type: Array, default: () => [] },
  saving: Boolean,
  storageKey: String,
  height: { type: [Number, String], default: 720 },
  template: { type: Object, default: makeEmptyTemplate },
})
const emit = defineEmits(['save', 'dirty-change', 'update:template', 'ready', 'error'])
const printData = defineModel('runtimeData', { type: Object, default: () => ({}) })
const id = `print-designer-${useId().replace(/[^a-z0-9-]/gi, '')}`
const elementDragType = `application/x-${id}-element`
const fieldDragType = `application/x-${id}-field`
const fileInput = useTemplateRef('fileInput')
const imageInput = useTemplateRef('imageInput')
const jsonDialog = useTemplateRef('jsonDialog')
const state = shallowRef(null)
const busy = shallowRef(false)
const loadError = shallowRef('')
const dirty = shallowRef(false)
const localTemplates = shallowRef([])
const localTemplatesOpen = shallowRef(false)
const localTemplateId = shallowRef(null)
const examplesOpen = shallowRef(false)
const zoom = shallowRef(1)
const studio = useTemplateRef('studio')
const panelDefinitions = [
  { id: 'elements', label: '元素库' },
  { id: 'properties', label: '属性' },
  { id: 'structure', label: '页面结构' },
  { id: 'history', label: '历史' },
  { id: 'fields', label: '数据字段' },
  { id: 'overview', label: '概览' },
]
const alignments = [
  { direction: 'left', label: '左对齐', minimum: 2 },
  { direction: 'vertical', label: '水平居中', minimum: 2 },
  { direction: 'right', label: '右对齐', minimum: 2 },
  { direction: 'top', label: '顶端对齐', minimum: 2 },
  { direction: 'horizontal', label: '垂直居中', minimum: 2 },
  { direction: 'bottom', label: '底端对齐', minimum: 2 },
  { direction: 'distributeHor', label: '水平分布', minimum: 3 },
  { direction: 'distributeVer', label: '垂直分布', minimum: 3 },
]
const alignmentActions = computed(() =>
  alignments.map(item => ({
    ...item,
    disabled: !ready.value || state.value.alignCount < item.minimum,
  })),
)
const narrowScreen = window.matchMedia('(width < 720px)')
const openPanels = shallowRef(
  narrowScreen.matches
    ? ['elements']
    : ['elements', 'properties', 'overview'],
)
const visiblePaper = shallowRef(null)
const overviewTarget = shallowRef(null)
const contextPosition = shallowRef(null)
const contextOnPaper = shallowRef(false)
const previewOpen = shallowRef(false)
const previewTemplate = shallowRef(null)
const ready = computed(
  () => Boolean(state.value) && !busy.value && !props.saving,
)
let session
let exportedTemplate = ''
let currentSnapshot = ''
let savedPrintData = JSON.stringify(printData.value)
let active = true
let applyChosenImage

async function chooseImage(event) {
  // 文件设计流程将图片嵌入 JSON，不走 ImageUpload 的业务附件接口。
  const file = event.target.files?.[0]
  event.target.value = ''
  const apply = applyChosenImage
  applyChosenImage = undefined
  if (!file || !apply)
    return
  if (!file.type.startsWith('image/')) {
    ElMessage.error('请选择有效的图片文件')
    return
  }
  try {
    const source = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('图片读取失败，请重试'))
      reader.readAsDataURL(file)
    })
    const image = new Image()
    image.src = source
    await image.decode()
    if (active)
      apply(source)
  }
  catch {
    if (active)
      ElMessage.error('图片无法读取，请选择有效的图片文件')
  }
}

function refreshState() {
  if (!active || !session)
    return
  state.value = session.getState()
  const snapshot = JSON.stringify(state.value.json)
  if (snapshot !== currentSnapshot) {
    currentSnapshot = snapshot
    emit('update:template', state.value.json)
  }
  const modified = snapshot !== exportedTemplate
    || (!props.businessType && JSON.stringify(printData.value) !== savedPrintData)
  if (dirty.value !== modified) {
    dirty.value = modified
    emit('dirty-change', modified)
  }
}

function execute(action, ...args) {
  if (!ready.value)
    return false
  try {
    session[action](...args)
    refreshState()
    return true
  }
  catch (error) {
    console.error('[print-designer] 操作失败', error)
    reportError(error)
    refreshState()
    return false
  }
}

function validateTemplate(template) {
  return props.businessType
    ? checkBusinessTemplate(template, props.fields)
    : parseTemplateFile(template)
}

function getTemplate() {
  if (!session)
    throw new Error('设计器尚未就绪')
  return session.getTemplate()
}

function markSaved(template) {
  exportedTemplate = JSON.stringify(template)
  refreshState()
}

function saveDraft() {
  if (!ready.value || !props.businessType)
    return
  try {
    emit('save', validateTemplate(getTemplate()))
  }
  catch (error) {
    reportError(error)
  }
}

function reportError(error) {
  const reason = error instanceof Error ? error : new Error(String(error))
  emit('error', reason)
  ElMessage.error(reason.message)
}

function print() {
  printTemplate(validateTemplate(getTemplate()), printData.value)
}

defineExpose({ getTemplate, markSaved, preview: openPreview, print })

function exportTemplate() {
  if (!ready.value)
    return
  try {
    const json = session.getTemplate()
    saveAs(
      new Blob([JSON.stringify(json, null, 2)], {
        type: 'application/json;charset=utf-8',
      }),
      '打印模板.json',
    )
    if (!props.businessType)
      exportedTemplate = JSON.stringify(json)
    refreshState()
  }
  catch (error) {
    reportError(error)
  }
}

async function saveToBrowser() {
  if (!ready.value)
    return
  try {
    const saved = readLocalTemplates(undefined, props.storageKey)
    const current = saved.find(entry => entry.id === localTemplateId.value)
    const name
      = current?.name
        ?? (
          await ElMessageBox.prompt('模板名称', '保存到浏览器', {
            inputValue: state.value.pages[state.value.currentPage],
            inputValidator: value => Boolean(value?.trim()) || '请输入模板名称',
            confirmButtonText: '保存',
            cancelButtonText: '取消',
          })
        ).value.trim()
    if (!active)
      return
    const template = session.getTemplate()
    const entry = {
      id: current?.id ?? crypto.randomUUID(),
      name,
      updatedAt: new Date().toISOString(),
      template,
      printData: printData.value,
    }
    saveLocalTemplate(entry, undefined, props.storageKey)
    savedPrintData = JSON.stringify(printData.value)
    localTemplateId.value = entry.id
    if (!props.businessType)
      exportedTemplate = JSON.stringify(template)
    refreshState()
    if (!props.businessType)
      emit('save', template)
    ElMessage.success('模板已保存到当前浏览器')
  }
  catch (error) {
    if (error !== 'cancel' && error !== 'close')
      reportError(error)
  }
}

function openLocalTemplates() {
  try {
    localTemplates.value = readLocalTemplates(undefined, props.storageKey)
    localTemplatesOpen.value = true
  }
  catch (error) {
    reportError(error)
  }
}

async function loadLocalTemplate(entry) {
  if (!ready.value)
    return
  if (dirty.value) {
    const confirmed = await ElMessageBox.confirm(
      '打开模板将替换当前未保存的修改，是否继续？',
      '打开本地模板',
      { type: 'warning', confirmButtonText: '打开', cancelButtonText: '取消' },
    ).catch(() => false)
    if (!confirmed || !active)
      return
  }
  let content
  try {
    content = validateTemplate(entry.template)
  }
  catch (error) {
    reportError(error)
    return
  }
  if (!execute('update', content))
    return
  localTemplateId.value = props.businessType ? null : entry.id
  if (!props.businessType) {
    exportedTemplate = JSON.stringify(session.getTemplate())
    savedPrintData = JSON.stringify(entry.printData)
    printData.value = JSON.parse(JSON.stringify(entry.printData))
  }
  refreshState()
  localTemplatesOpen.value = false
}

async function deleteLocalTemplate(entry) {
  const confirmed = await ElMessageBox.confirm(
    `删除本地模板「${entry.name}」？`,
    '删除本地模板',
    { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
  ).catch(() => false)
  if (!confirmed || !active)
    return
  try {
    removeLocalTemplate(entry.id, undefined, props.storageKey)
    localTemplates.value = readLocalTemplates(undefined, props.storageKey)
    if (localTemplateId.value === entry.id)
      localTemplateId.value = null
  }
  catch (error) {
    reportError(error)
  }
}

async function newDesign() {
  if (!ready.value)
    return
  if (dirty.value) {
    const confirmed = await ElMessageBox.confirm(
      '当前修改尚未保存，是否新建模板？',
      '新建模板',
      { type: 'warning', confirmButtonText: '新建', cancelButtonText: '取消' },
    ).catch(() => false)
    if (!confirmed || !active)
      return
  }
  if (execute('update', makeEmptyTemplate())) {
    localTemplateId.value = null
    printData.value = {}
  }
}

async function selectExample(id) {
  const example = PRINT_TEMPLATE_EXAMPLES.find(entry => entry.id === id)
  if (!example || !ready.value)
    return
  if (dirty.value) {
    const confirmed = await ElMessageBox.confirm(
      '使用示例将替换当前未保存的修改，是否继续？',
      '使用模板',
      { type: 'warning', confirmButtonText: '使用', cancelButtonText: '取消' },
    ).catch(() => false)
    if (!confirmed || !active)
      return
  }
  const { template, printData: sampleData } = example.create()
  try {
    if (!execute('update', validateTemplate(template)))
      return
  }
  catch (error) {
    reportError(error)
    return
  }
  localTemplateId.value = null
  if (!props.businessType) {
    exportedTemplate = JSON.stringify(session.getTemplate())
    savedPrintData = JSON.stringify(sampleData)
    printData.value = sampleData
  }
  examplesOpen.value = false
  refreshState()
}

async function importTemplate(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file || !ready.value)
    return
  busy.value = true
  try {
    const json = validateTemplate(await file.text())
    if (!active)
      return
    const confirmed = await ElMessageBox.confirm(
      `模板可能包含可执行脚本和 HTML，请只导入来源可信的文件。${
        dirty.value ? '导入会替换当前未保存的修改。' : ''}`,
      '导入模板',
      { type: 'warning', confirmButtonText: '信任并导入', cancelButtonText: '取消' },
    ).catch(() => false)
    if (confirmed && active) {
      session.update(json)
      localTemplateId.value = null
    }
  }
  catch (error) {
    if (active)
      reportError(error)
  }
  finally {
    busy.value = false
    refreshState()
  }
}

async function clearDesign() {
  try {
    await ElMessageBox.confirm('清空所有元素和附加页面？', '清空设计', {
      type: 'warning',
      confirmButtonText: '清空',
      cancelButtonText: '取消',
    })
  }
  catch {
    return
  }
  if (active)
    execute('clear')
}

async function removePage(index) {
  const { pages } = state.value
  try {
    await ElMessageBox.confirm(
      `删除「${pages[index]}」及其元素？`,
      '删除页面',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
      },
    )
  }
  catch {
    return
  }
  if (active)
    execute('removePage', index)
}

function changeZoom(value) {
  if (execute('setZoom', value))
    zoom.value = value
}

function acceptElementDrag(event) {
  if (!ready.value || !event.dataTransfer?.types.includes(elementDragType))
    return
  const position = session.getDropPosition(event)
  if (!position)
    return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
  return position
}

function dropElement(event) {
  const position = acceptElementDrag(event)
  if (!position)
    return
  const tid = event.dataTransfer.getData(elementDragType)
  if (tid)
    execute('addElement', tid, position)
}

function closePanel(id) {
  openPanels.value = openPanels.value.filter(panel => panel !== id)
}

function openPanel(id) {
  if (openPanels.value.includes(id))
    return
  openPanels.value = narrowScreen.matches ? [id] : [...openPanels.value, id]
}

function togglePanel(id) {
  if (openPanels.value.includes(id))
    closePanel(id)
  else openPanel(id)
}

function onScreenChange({ matches }) {
  if (matches)
    openPanels.value = openPanels.value.slice(-1)
}

function inspectElement(id) {
  if (execute('inspectElement', id))
    openPanel('properties')
}

function openContextMenu(event) {
  if (!ready.value)
    return
  if (event.target.closest('thead, input, textarea, select, [contenteditable]'))
    return
  const onElement = session.inspectContextTarget(event.target)
  const pastePosition = onElement ? null : session.getDropPosition(event)
  if (!onElement && (!state.value.canPaste || !pastePosition))
    return
  event.preventDefault()
  refreshState()
  contextOnPaper.value = !onElement
  contextPosition.value = { x: event.clientX, y: event.clientY, pastePosition }
}

function onElementCommand(command, pastePosition) {
  if (!ready.value)
    return
  if (command === 'paste') {
    if (state.value.canPaste)
      execute('pasteElements', pastePosition)
    return
  }
  if (!state.value.selection.length)
    return
  if (command === 'properties') {
    const selected = state.value.selection.at(-1)
    inspectElement(selected)
  }
  else if (command === 'duplicate') {
    execute('duplicateElements')
  }
  else if (command === 'copy') {
    execute('copyElements')
  }
  else if (command === 'cut') {
    execute('cutElements')
  }
  else if (command === 'delete') {
    execute('deleteElements')
  }
  else if (
    alignmentActions.value.some(
      ({ direction, disabled }) => direction === command && !disabled,
    )
  ) {
    execute('alignElements', command)
  }
}

function onCanvasShortcut(event) {
  if (
    !ready.value
    || event.defaultPrevented
    || !(event.ctrlKey || event.metaKey)
    || event.target.closest?.('input, textarea, select, [contenteditable]')
  ) {
    return
  }
  const command = { c: 'copy', x: 'cut', v: 'paste' }[event.key.toLowerCase()]
  if (!command)
    return
  // hiprint 的原生 Ctrl+C/V 绑定在元素上，统一从适配层处理。
  event.preventDefault()
  event.stopPropagation()
  if (!event.repeat)
    onElementCommand(command)
}

function openPreview() {
  if (!ready.value)
    return
  try { previewTemplate.value = validateTemplate(getTemplate()) }
  catch (error) { reportError(error); return }
  previewOpen.value = true
}

function onKeyDown(event) {
  if (
    !ready.value
    || event.defaultPrevented
    || !(event.ctrlKey || event.metaKey)
  ) {
    return
  }
  const key = event.key.toLowerCase()
  if (key === 's') {
    event.preventDefault()
    if (props.businessType)
      saveDraft()
    else saveToBrowser()
  }
  else if (
    (key === 'z' || key === 'y')
    && !event.target.closest?.('input, textarea, select, [contenteditable]')
  ) {
    event.preventDefault()
    execute(
      'restoreHistory',
      state.value.historyPosition + (key === 'y' || event.shiftKey ? 1 : -1),
    )
  }
}

onMounted(async () => {
  narrowScreen.addEventListener('change', onScreenChange)
  try {
    const hiprint = await initDefaultPrintElements()
    if (!active)
      return
    session = createDesignerSession({
      hiprint,
      $: window.$,
      document,
      template: validateTemplate(props.template),
      managed: !!props.businessType,
      canvas: `#${id}-canvas`,
      settings: `#${id}-settings`,
      onChooseImage: (apply) => {
        applyChosenImage = apply
        imageInput.value?.click()
      },
      onChange: refreshState,
      onInspect: () => {
        if (!narrowScreen.matches)
          openPanel('properties')
      },
    })
    const width = studio.value.clientWidth
    if (width > 0 && width < 1350) {
      zoom.value = width >= 1140 ? 0.75 : 0.5
      session.setZoom(zoom.value)
    }
    exportedTemplate = currentSnapshot = JSON.stringify(session.getTemplate())
    savedPrintData = JSON.stringify(printData.value)
    refreshState()
    emit('ready')
  }
  catch (error) {
    if (!active)
      return
    loadError.value = error.message || '设计器加载失败，请刷新后重试'
    emit('error', error)
  }
})

watch(() => props.template, (template) => {
  if (!session || JSON.stringify(template) === currentSnapshot)
    return
  try {
    session.update(validateTemplate(template))
    localTemplateId.value = null
    exportedTemplate = currentSnapshot = JSON.stringify(session.getTemplate())
    refreshState()
  }
  catch (error) {
    reportError(error)
  }
})

watch(printData, refreshState)
watch(() => props.storageKey, () => {
  localTemplateId.value = null
  localTemplatesOpen.value = false
})
function warnUnsaved(event) {
  if (!dirty.value && !props.saving)
    return
  event.preventDefault()
  event.returnValue = ''
}
onMounted(() => window.addEventListener('beforeunload', warnUnsaved))

onBeforeUnmount(() => {
  narrowScreen.removeEventListener('change', onScreenChange)
  active = false
  window.removeEventListener('beforeunload', warnUnsaved)
  applyChosenImage = undefined
  session?.dispose()
})
</script>

<template>
  <section
    ref="studio"
    v-loading="busy || saving"
    class="print-designer"
    :style="{ height: typeof height === 'number' ? `${height}px` : height }"
    aria-label="打印模板设计器"
    @keydown="onKeyDown"
  >
    <input
      ref="imageInput"
      type="file"
      accept="image/*"
      aria-label="选择本地图片"
      hidden
      @change="chooseImage"
      @cancel="applyChosenImage = undefined"
    >
    <input
      ref="fileInput"
      type="file"
      accept=".json,application/json"
      hidden
      @change="importTemplate"
    >
    <PrintTemplateDesignerHeader
      :template-name="templateName"
      :managed="!!businessType"
      :has-examples="!businessType || PRINT_TEMPLATE_EXAMPLES.some(item => item.id === businessType)"
      :ready="ready"
      :dirty="dirty"
      @save-draft="saveDraft"
      @new="newDesign"
      @examples="examplesOpen = true"
      @save-local="saveToBrowser"
      @open-local="openLocalTemplates"
      @import="fileInput?.click()"
      @export="exportTemplate"
      @edit-template="jsonDialog?.open('template', session.getTemplate())"
      @edit-data="jsonDialog?.open('data', printData)"
      @preview="openPreview"
    >
      <template #brand>
        <slot name="brand" />
      </template>
      <template #elements>
        <PrintTemplateElementPanel
          :managed="!!businessType"
          shortcuts
          :drag-type="elementDragType"
          :ready="ready"
          @add="execute('addElement', $event, { left: 30, top: 30 })"
        />
      </template>
    </PrintTemplateDesignerHeader>
    <PrintTemplateDesignerToolbar
      :ready="ready"
      :selection-count="state?.selection.length ?? 0"
      :alignments="alignmentActions"
      :can-undo="ready && state.canUndo"
      :can-redo="ready && state.canRedo"
      :can-paste="ready && state.canPaste"
      :panels="panelDefinitions"
      :open-panels="openPanels"
      @history="execute('restoreHistory', state.historyPosition + $event)"
      @align="execute('alignElements', $event)"
      @element-command="onElementCommand"
      @paper-size="execute('setPaperSize', $event)"
      @rotate="execute('rotatePaper')"
      @clear="clearDesign"
      @toggle-panel="togglePanel"
    />
    <ElEmpty v-if="loadError" :description="loadError" />
    <div v-show="!loadError" class="designer-body">
      <PrintTemplateCanvas
        class="designer-surface"
        :host-id="`${id}-canvas`"
        :ready="ready"
        :pages="state?.pages ?? []"
        :current-page="state?.currentPage ?? 0"
        :paper="state?.paper"
        :selection-count="state?.selection.length ?? 0"
        :zoom="zoom"
        :measure-paper="() => session?.getPaperGeometry()"
        :measure-selection="() => session?.getSelectionGeometry()"
        :selection-options="state?.selectionOptions ?? {}"
        :overview-target="overviewTarget"
        @select-page="execute('selectPage', $event)"
        @add-page="execute('addPage')"
        @remove-page="removePage"
        @zoom="changeZoom"
        @element-dragover="acceptElementDrag"
        @element-drop="dropElement"
        @visible-paper="visiblePaper = $event"
        @selection-command="onElementCommand"
        @canvas-shortcut="onCanvasShortcut"
        @selection-option="
          (name, value) => execute('setSelectedOption', name, value)
        "
        @contextmenu="openContextMenu"
      />
      <div class="workspace-panels">
        <PrintTemplateWorkspacePanel
          v-show="openPanels.includes('elements')"
          class="elements-panel"
          title="元素库"
          @close="closePanel('elements')"
        >
          <PrintTemplateElementPanel
            :managed="!!businessType"
            :drag-type="elementDragType"
            :ready="ready"
            @add="execute('addElement', $event, { left: 30, top: 30 })"
          />
        </PrintTemplateWorkspacePanel>
        <PrintTemplateWorkspacePanel
          v-show="openPanels.includes('fields')"
          class="fields-panel"
          title="数据字段"
          @close="closePanel('fields')"
        >
          <template #actions>
            <ElButton
              v-if="!businessType"
              text
              :icon="Plus"
              title="编辑预览数据"
              aria-label="编辑预览数据"
              @click="jsonDialog?.open('data', printData)"
            />
          </template>
          <PrintTemplateDataFields
            :fields="fields"
            :print-data="printData"
            :drag-type="fieldDragType"
          />
        </PrintTemplateWorkspacePanel>
        <PrintTemplateWorkspacePanel
          v-show="openPanels.includes('overview')"
          class="overview-panel"
          title="概览"
          @close="closePanel('overview')"
        >
          <PrintTemplateOverview
            :paper="state?.paper"
            :visible-paper="visiblePaper"
            :page-name="state?.pages[state.currentPage]"
            @navigate="overviewTarget = $event"
          />
        </PrintTemplateWorkspacePanel>
        <PrintTemplateWorkspacePanel
          v-show="openPanels.includes('properties')"
          class="properties-panel"
          title="属性"
          anchor="right"
          @close="closePanel('properties')"
        >
          <PrintTemplatePropertyPanel
            :fields="fields"
            :selected-table="state?.selectedTable"
            :host-id="`${id}-settings`"
            :paper="state?.paper"
            :selection="state?.selection ?? []"
            :field-drag-type="fieldDragType"
            :print-data="printData"
            @bind-column="execute('bindColumn', $event)"
            @paper-size="execute('setPaperSize', $event)"
            @paper-options="execute('setPaperOptions', $event)"
            @bind-field="execute('bindField', $event, fields)"
          />
        </PrintTemplateWorkspacePanel>
        <PrintTemplateWorkspacePanel
          v-show="openPanels.includes('structure')"
          class="structure-panel"
          title="页面结构"
          anchor="right"
          @close="closePanel('structure')"
        >
          <PrintTemplatePageStructure
            :elements="state?.elements ?? []"
            :selection="state?.selection ?? []"
            @inspect="inspectElement"
            @delete="execute('deleteElements', $event)"
          />
        </PrintTemplateWorkspacePanel>
        <PrintTemplateWorkspacePanel
          v-show="openPanels.includes('history')"
          class="history-panel"
          title="历史记录"
          anchor="right"
          @close="closePanel('history')"
        >
          <PrintTemplateHistory
            :entries="state?.history ?? []"
            :position="state?.historyPosition ?? 0"
            @restore="execute('restoreHistory', $event)"
          />
        </PrintTemplateWorkspacePanel>
      </div>
    </div>
    <PrintTemplateContextMenu
      :position="contextPosition"
      :can-edit="ready && !contextOnPaper && Boolean(state?.selection.length)"
      :can-paste="ready && state.canPaste"
      :alignments="alignmentActions"
      :options="state?.selectionOptions ?? {}"
      @close="contextPosition = null"
      @command="onElementCommand($event, contextPosition?.pastePosition)"
      @option="(name, value) => execute('setSelectedOption', name, value)"
    />
    <PrintTemplateJsonDialog
      ref="jsonDialog"
      :apply-template="(json) => execute('update', validateTemplate(json))"
      @apply-data="printData = $event"
    />
    <PrintTemplateLocalTemplatesDialog
      v-model="localTemplatesOpen"
      :templates="localTemplates"
      @load="loadLocalTemplate"
      @remove="deleteLocalTemplate"
    />
    <PrintTemplateExamplesDialog
      v-model="examplesOpen"
      :business-type="businessType"
      @select="selectExample"
    />
    <PrintTemplateDesignerPreview
      v-if="previewTemplate"
      v-model="previewOpen"
      :config="previewTemplate"
      :data="printData"
      @error="emit('error', $event)"
    />
  </section>
</template>

<style scoped>
.print-designer, .print-designer :deep(*) { box-sizing: border-box; }
.print-designer {
  --el-color-primary: #0f766e;
  --el-color-primary-light-3: #32978d;
  --el-color-primary-light-5: #6bb6ab;
  --el-color-primary-light-7: #abdbd2;
  --el-color-primary-light-8: #caeae4;
  --el-color-primary-light-9: #e6f5f2;
  --el-color-primary-dark-2: #115e59;
  --el-bg-color-page: #edf1f5;
  --el-text-color-primary: #192e40;
  --el-text-color-regular: #42566b;
  --el-border-color: #d7e0e7;
  display: flex;
  width: 100%;
  overflow: hidden;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  color: var(--el-text-color-primary);
  font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 12px;
}
.designer-body {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  isolation: isolate;
}
.designer-surface {
  flex: 1;
}
.workspace-panels {
  position: absolute;
  z-index: 3;
  inset: 24px 0 20px 24px;
  pointer-events: none;
}
.workspace-panels > * {
  position: absolute;
  inset: var(--panel-top) var(--panel-right, auto) auto var(--panel-left, auto);
  width: min(
    var(--panel-user-width, var(--panel-width)),
    calc(100% - var(--panel-offset))
  );
  height: var(--panel-user-height, var(--panel-height));
  max-height: calc(100% - var(--panel-top));
  pointer-events: auto;
}
.elements-panel {
  --panel-top: 10px;
  --panel-left: 10px;
  --panel-offset: 10px;
  --panel-width: 210px;
  --panel-height: calc(100% - min(200px, 33%) - 32px);
}
.fields-panel {
  --panel-top: 45px;
  --panel-left: 230px;
  --panel-offset: 230px;
  --panel-width: 240px;
  --panel-height: calc(100% - 280px);
}
.overview-panel {
  --panel-top: calc(100% - min(200px, 33%) - 10px);
  --panel-left: 10px;
  --panel-offset: 10px;
  --panel-width: 210px;
  --panel-height: min(200px, 33%);
}
.properties-panel {
  --panel-top: 10px;
  --panel-right: 10px;
  --panel-offset: 10px;
  --panel-width: 270px;
  --panel-height: calc(100% - 20px);
}
.structure-panel {
  --panel-top: 10px;
  --panel-right: 280px;
  --panel-offset: 280px;
  --panel-width: 200px;
  --panel-height: calc(100% - 215px);
}
.history-panel {
  --panel-top: calc(100% - min(200px, 33%) - 10px);
  --panel-right: 280px;
  --panel-offset: 280px;
  --panel-width: 210px;
  --panel-height: min(200px, 33%);
}
.workspace-panels > .collapsed {
  height: min-content;
}
@media (width < 720px) {
  .workspace-panels > * {
    inset: 47px auto 8px 4px;
    width: min(270px, 48vw);
    height: auto;
    max-height: none;
  }
  .workspace-panels > .elements-panel {
    width: min(214px, 48vw);
  }
}
</style>
