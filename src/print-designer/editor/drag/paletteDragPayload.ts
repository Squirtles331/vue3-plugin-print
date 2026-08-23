import type { UnknownRecord } from '../../types.js'
import type { PaletteDragItem } from '../stores/dragStore.js'
import { isElementType } from '../../core/elementFactory.js'
import { isRecord } from '../../types.js'

const PALETTE_DRAG_MIME = 'application/x-print-designer-palette-item'
function normalizePayload(payload: unknown, fallbackType: unknown = '', fallbackLabel = ''): PaletteDragItem | null {
  const source: UnknownRecord = isRecord(payload) ? payload : {}
  const candidateType = source.type || fallbackType
  if (!isElementType(candidateType)) {
    return null
  }
  return {
    source: 'palette',
    type: candidateType,
    label: typeof source.label === 'string' && source.label ? source.label : fallbackLabel || candidateType,
  }
}
export function writePaletteDragPayload(event: DragEvent, item: unknown): PaletteDragItem | null {
  const dataTransfer = event.dataTransfer
  const payload = normalizePayload(item)
  if (!dataTransfer || !payload) {
    return null
  }
  dataTransfer.effectAllowed = 'copy'
  dataTransfer.setData(PALETTE_DRAG_MIME, JSON.stringify(payload))
  dataTransfer.setData('text/plain', payload.type)
  return payload
}
