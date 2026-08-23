import type { TemplateGroup } from '../../types.js'

export type SelectionSection = 'body' | 'footer'
interface TableSelectionInputCell {
  rowIndex?: unknown
  colField?: unknown
  section?: unknown
}
export interface SelectedTableCell {
  rowIndex: number
  colField: string
  section: SelectionSection
}
interface EditorTableSelection {
  tableId: string
  section: SelectionSection
  cells: SelectedTableCell[]
}

export const useEditorSelectionStore = defineStore('printDesignerSelection', () => {
  const selectedIds = ref<string[]>([])
  const hoverObjectId = ref<string | null>(null)
  const focusedPageId = ref('page-1')
  const activeHandle = ref<string | null>(null)
  const tableSelection = ref<EditorTableSelection | null>(null)
  const activeGroupId = ref<string | null>(null)
  const selectedCount = computed(() => selectedIds.value.length)
  function select(ids: unknown) {
    selectedIds.value = Array.isArray(ids)
      ? ids.filter((id): id is string => typeof id === 'string')
      : typeof ids === 'string' ? [ids] : []
    activeGroupId.value = null
    if (!tableSelection.value || !selectedIds.value.includes(tableSelection.value.tableId)) {
      tableSelection.value = null
    }
  }
  function selectGroup(group: Pick<TemplateGroup, 'id' | 'elementIds'> | null | undefined) {
    selectedIds.value = Array.isArray(group?.elementIds) ? [...group.elementIds] : []
    activeGroupId.value = group?.id || null
    tableSelection.value = null
  }
  function clearSelection() {
    selectedIds.value = []
    tableSelection.value = null
    activeGroupId.value = null
  }
  function setTableSelection(tableId: string, cells: readonly TableSelectionInputCell[] = [], section: SelectionSection = 'body') {
    const normalizedCells = cells
      .map<SelectedTableCell>(cell => ({
        rowIndex: Math.max(0, Math.floor(Number(cell?.rowIndex) || 0)),
        colField: String(cell?.colField || ''),
        section: cell?.section === 'footer' || section === 'footer' ? 'footer' : 'body',
      }))
      .filter(cell => cell.colField)
    tableSelection.value = normalizedCells.length
      ? { tableId, section: section === 'footer' ? 'footer' : 'body', cells: normalizedCells }
      : null
  }
  function clearTableSelection(tableId = '') {
    if (!tableId || tableSelection.value?.tableId === tableId) {
      tableSelection.value = null
    }
  }
  return {
    selectedIds,
    hoverObjectId,
    focusedPageId,
    activeHandle,
    activeGroupId,
    tableSelection,
    selectedCount,
    select,
    selectGroup,
    clearSelection,
    setTableSelection,
    clearTableSelection,
  }
})
