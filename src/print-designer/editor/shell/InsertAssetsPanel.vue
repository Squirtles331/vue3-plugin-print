<script setup lang="ts">
import type { PaletteItem } from '../../mock/palette.js'
import type { EditorPageState, TemplateElement, UnknownRecord } from '../../types.js'
import type { LayerAction } from '../commands/layoutCommands.js'
import type { EditorCommand } from '../stores/historyStore'
import InsertPanel from '../../components/sidebar/InsertPanel.vue'
import LayersPanel from '../../components/sidebar/LayersPanel.vue'
import PagesPanel from '../../components/sidebar/PagesPanel.vue'
import { createRemoveObjectsCommand, createUpdateObjectPropsCommand } from '../commands/documentCommands.js'
import { executeEditorCommand } from '../commands/executeCommand.js'
import { createDuplicateCommand, createDuplicateObjects, createReorderObjectCommand } from '../commands/layoutCommands.js'
import { createAddPageCommand, createDuplicatePageCommand, createMovePageCommand, createRemovePageCommand, createRenamePageCommand } from '../commands/pageCommands.js'
import { writePaletteDragPayload } from '../drag/paletteDragPayload.js'
import RuntimeDataPanel from '../panels/RuntimeDataPanel.vue'
import { useEditorDocumentStore } from '../stores/documentStore'
import { useEditorDragStore } from '../stores/dragStore'
import { useEditorHistoryStore } from '../stores/historyStore'
import { useEditorPreviewStore } from '../stores/previewStore.js'
import { useEditorSelectionStore } from '../stores/selectionStore'
import { useEditorShellStore } from '../stores/shellStore'
import { useEditorViewportStore } from '../stores/viewportStore.js'

const props = defineProps({
  panelKey: {
    type: String,
    default: 'pages',
  },
  searchQuery: {
    type: String,
    default: '',
  },
})
const emit = defineEmits<{ 'bind': [path: string], 'runtime-data': [data: UnknownRecord] }>()
type Layer = Pick<TemplateElement, 'id' | 'name' | 'type' | 'locked' | 'visible' | 'printable' | 'zIndex'>
const documentStore = useEditorDocumentStore()
const dragStore = useEditorDragStore()
const historyStore = useEditorHistoryStore()
const selectionStore = useEditorSelectionStore()
const shellStore = useEditorShellStore()
const viewportStore = useEditorViewportStore()
const previewStore = useEditorPreviewStore()
const { palette, pages, layers, variables, objectsById, pageWidthMm, pageHeightMm } = storeToRefs(documentStore)
const { selectedIds } = storeToRefs(selectionStore)
const { runtimeData } = storeToRefs(previewStore)
const { allowOverflowDrag } = storeToRefs(viewportStore)
const resolvedPanelKey = computed(() => {
  if (props.panelKey === 'insert') {
    return 'template'
  }
  return props.panelKey || 'pages'
})
const currentPageSize = computed(() => ({ widthMm: pageWidthMm.value, heightMm: pageHeightMm.value }))
function runCommand(command: EditorCommand | null): boolean {
  if (!command) {
    return false
  }
  executeEditorCommand(historyStore, command)
  return true
}
function onPaletteDragStart(payload: [PaletteItem, DragEvent]): void {
  const [item, event] = payload
  const session = dragStore.beginPaletteDrag(item)
  if (!session) {
    return
  }
  writePaletteDragPayload(event, item)
}
function onPaletteDragEnd() {
  dragStore.clearPaletteDrag()
}
function onPaletteInsert(item: PaletteItem): void {
  dragStore.requestPaletteInsert(item)
  shellStore.openRightDock('properties')
}
function onPageSelect(page: EditorPageState): void {
  const switched = documentStore.setCurrentPage(page.id)
  if (!switched) {
    return
  }
  selectionStore.clearSelection()
  selectionStore.focusedPageId = page.id
  selectionStore.hoverObjectId = null
}
function syncPageFocus() {
  selectionStore.clearSelection()
  selectionStore.focusedPageId = documentStore.currentPage?.id || 'page-1'
  selectionStore.hoverObjectId = null
}
function onCreatePage(): void {
  const afterPageId = documentStore.currentPage?.id
  if (runCommand(createAddPageCommand(documentStore, afterPageId ? { afterPageId } : {}))) {
    syncPageFocus()
  }
}
function onDuplicatePage(page: EditorPageState): void {
  if (runCommand(createDuplicatePageCommand(documentStore, page.id))) {
    syncPageFocus()
  }
}
function onRemovePage(page: EditorPageState): void {
  if (runCommand(createRemovePageCommand(documentStore, page.id))) {
    syncPageFocus()
  }
}
function onRenamePage({ page, title }: { page: EditorPageState, title: string }): void {
  runCommand(createRenamePageCommand(documentStore, page.id, title))
}
function onMovePage({ page, direction }: { page: EditorPageState, direction: 'up' | 'down' }): void {
  runCommand(createMovePageCommand(documentStore, page.id, direction))
}
function onLayerSelect(layerId: string): void {
  const group = documentStore.currentPage?.groups?.find(candidate => candidate.elementIds?.includes(layerId))
  if (group) {
    selectionStore.selectGroup(group)
  }
  else {
    selectionStore.select(layerId)
  }
  selectionStore.focusedPageId = documentStore.currentPage?.id || 'page-1'
  selectionStore.hoverObjectId = null
}
function onToggleLayerVisible(layer: Layer): void {
  runCommand(createUpdateObjectPropsCommand(documentStore, layer.id, { visible: !layer.visible }))
  selectionStore.select(layer.id)
}
function onToggleLayerLock(layer: Layer): void {
  runCommand(createUpdateObjectPropsCommand(documentStore, layer.id, { locked: !layer.locked }))
  selectionStore.select(layer.id)
}
function onMoveLayer({ layer, action }: { layer: Layer, action: LayerAction }): void {
  if (runCommand(createReorderObjectCommand(documentStore, layer.id, action))) {
    selectionStore.select(layer.id)
  }
}
function onDuplicateLayer(layer: Layer): void {
  const object = objectsById.value[layer.id]
  if (!object || object.locked) {
    return
  }
  const copies = createDuplicateObjects([object], currentPageSize.value, { allowOverflow: allowOverflowDrag.value })
  if (runCommand(createDuplicateCommand(documentStore, copies))) {
    selectionStore.select(copies.map(copy => copy.id))
  }
}
function onRemoveLayer(layer: Layer): void {
  if (runCommand(createRemoveObjectsCommand(documentStore, [layer.id]))) {
    selectionStore.clearSelection()
  }
}
onBeforeUnmount(() => {
  dragStore.clearPaletteDrag()
})
</script>

<template>
  <section class="insert-assets-panel">
    <InsertPanel
      v-if="resolvedPanelKey === 'template'"
      :palette="palette"
      :search-query="searchQuery"
      @insert="onPaletteInsert"
      @palette-dragstart="onPaletteDragStart"
      @palette-dragend="onPaletteDragEnd"
    />
    <PagesPanel
      v-else-if="resolvedPanelKey === 'pages'"
      :pages="pages"
      :search-query="searchQuery"
      show-actions
      @select="onPageSelect"
      @create="onCreatePage"
      @duplicate="onDuplicatePage"
      @remove="onRemovePage"
      @rename="onRenamePage"
      @move="onMovePage"
    />
    <LayersPanel
      v-else-if="resolvedPanelKey === 'layers'"
      :layers="layers"
      :selected-ids="selectedIds"
      :search-query="searchQuery"
      show-actions
      @select="onLayerSelect"
      @toggle-visible="onToggleLayerVisible"
      @toggle-lock="onToggleLayerLock"
      @move="onMoveLayer"
      @duplicate="onDuplicateLayer"
      @remove="onRemoveLayer"
    />
    <RuntimeDataPanel
      v-else
      :runtime-data="runtimeData"
      :variables="variables"
      :selected-count="selectedIds.length"
      :search-query="searchQuery"
      @update:runtime-data="emit('runtime-data', $event)"
      @bind="emit('bind', $event)"
    />
  </section>
</template>

<style scoped lang="scss">
.insert-assets-panel {
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
  background: #ffffff;
}
</style>
