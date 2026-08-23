import { isElementType } from '../../core/elementFactory.js'
import type { PrintElementType, UnknownRecord } from '../../types.js'
import { isRecord } from '../../types.js'

export interface PaletteDragItem {
  source: 'palette'
  type: PrintElementType
  label: string
}
interface PaletteDragSession {
  id: number
  item: PaletteDragItem
}
function normalizePaletteDragItem(item: unknown): PaletteDragItem | null {
  const source: UnknownRecord = isRecord(item) ? item : {}
  const type = source.type
  if (!isElementType(type)) {
    return null
  }
  return {
    source: 'palette',
    type,
    label: typeof source.label === 'string' && source.label ? source.label : type,
  }
}
export const useEditorDragStore = defineStore('printDesignerDrag', () => {
  const activePaletteSession = ref<PaletteDragSession | null>(null)
  const requestedPaletteInsert = ref<PaletteDragSession | null>(null)
  const nextSessionId = ref(1)
  const activePaletteItem = computed(() => activePaletteSession.value?.item || null)
  const isPaletteDragging = computed(() => !!activePaletteSession.value)
  function beginPaletteDrag(item: unknown): PaletteDragSession | null {
    const normalizedItem = normalizePaletteDragItem(item)
    if (!normalizedItem) {
      activePaletteSession.value = null
      return null
    }
    const session = {
      id: nextSessionId.value++,
      item: normalizedItem,
    }
    activePaletteSession.value = session
    return session
  }
  function clearPaletteDrag(sessionId: number | null = null): boolean {
    if (sessionId !== null && activePaletteSession.value?.id !== sessionId) {
      return false
    }
    activePaletteSession.value = null
    return true
  }
  function requestPaletteInsert(item: unknown): boolean {
    const normalizedItem = normalizePaletteDragItem(item)
    if (!normalizedItem) {
      return false
    }
    requestedPaletteInsert.value = { id: nextSessionId.value++, item: normalizedItem }
    return true
  }
  function consumePaletteInsert(requestId: number | null | undefined): boolean {
    if (!requestedPaletteInsert.value || (requestId != null && requestedPaletteInsert.value.id !== requestId)) {
      return false
    }
    requestedPaletteInsert.value = null
    return true
  }
  return {
    activePaletteSession,
    requestedPaletteInsert,
    activePaletteItem,
    isPaletteDragging,
    beginPaletteDrag,
    clearPaletteDrag,
    requestPaletteInsert,
    consumePaletteInsert,
  }
})
