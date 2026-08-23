import type { EditorCommand } from '../stores/historyStore.js'
import type { GuideOrientation, useEditorViewportStore } from '../stores/viewportStore.js'

type ViewportStore = ReturnType<typeof useEditorViewportStore>
export function createAddGuideCommand(viewportStore: ViewportStore, orientation: GuideOrientation, position: number): EditorCommand {
  return {
    id: `guide-${orientation}-${position}`,
    label: `${orientation === 'vertical' ? 'Add vertical' : 'Add horizontal'} guide`,
    execute() {
      viewportStore.addGuide(orientation, position)
    },
    undo() {
      viewportStore.removeGuide(orientation, position)
    },
  }
}
export function createMoveGuideCommand(viewportStore: ViewportStore, orientation: GuideOrientation, fromPosition: number, toPosition: number): EditorCommand | null {
  if (+fromPosition.toFixed(2) === +toPosition.toFixed(2)) {
    return null
  }
  return {
    id: `move-guide-${orientation}-${fromPosition}-${toPosition}`,
    label: `${orientation === 'vertical' ? 'Move vertical' : 'Move horizontal'} guide`,
    execute() {
      viewportStore.moveGuide(orientation, fromPosition, toPosition)
    },
    undo() {
      viewportStore.moveGuide(orientation, toPosition, fromPosition)
    },
  }
}
export function createRemoveGuideCommand(viewportStore: ViewportStore, orientation: GuideOrientation, position: number): EditorCommand {
  return {
    id: `remove-guide-${orientation}-${position}`,
    label: `${orientation === 'vertical' ? 'Remove vertical' : 'Remove horizontal'} guide`,
    execute() {
      viewportStore.removeGuide(orientation, position)
    },
    undo() {
      viewportStore.addGuide(orientation, position)
    },
  }
}
