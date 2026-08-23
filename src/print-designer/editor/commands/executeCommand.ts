import type { useEditorHistoryStore } from '../stores/historyStore.js'
import type { EditorCommand } from '../stores/historyStore.js'

type HistoryStore = ReturnType<typeof useEditorHistoryStore>
export function executeEditorCommand(historyStore: HistoryStore, command: EditorCommand): void {
  historyStore.execute(command)
}
