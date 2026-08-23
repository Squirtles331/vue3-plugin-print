import type { EditorCommand, useEditorHistoryStore } from '../stores/historyStore.js'

type HistoryStore = ReturnType<typeof useEditorHistoryStore>
export function executeEditorCommand(historyStore: HistoryStore, command: EditorCommand): void {
  historyStore.execute(command)
}
