import type { TemplateElement, TemplateGroup } from '../../types.js'
import type { EditorCommand } from '../stores/historyStore.js'
import { cloneDeep, createId } from '../../core/clone.js'

interface DocumentStore {
  pages: Array<{ id: string, groups: TemplateGroup[] }>
  objectsById: Record<string, Pick<TemplateElement, 'pageId'> | undefined>
  setPageGroups: (pageId: string, groups: readonly TemplateGroup[]) => void
}
function pageGroups(documentStore: DocumentStore, pageId: string): TemplateGroup[] {
  return cloneDeep(documentStore.pages.find(page => page.id === pageId)?.groups || [])
}
export function createSetPageGroupsCommand(documentStore: DocumentStore, pageId: string, nextGroups: readonly TemplateGroup[], label = 'Update groups'): EditorCommand | null {
  const previousGroups = pageGroups(documentStore, pageId)
  const next = cloneDeep(nextGroups || [])
  if (JSON.stringify(previousGroups) === JSON.stringify(next)) {
    return null
  }
  return {
    id: `groups-${Date.now()}`,
    label,
    execute() {
      documentStore.setPageGroups(pageId, cloneDeep(next))
    },
    undo() {
      documentStore.setPageGroups(pageId, cloneDeep(previousGroups))
    },
  }
}
export function createGroupCommand(documentStore: DocumentStore, pageId: string, elementIds: readonly string[], name = ''): { command: EditorCommand, group: TemplateGroup } | null {
  const ids = [...new Set(elementIds || [])].filter(id => documentStore.objectsById[id]?.pageId === pageId)
  if (ids.length < 2) {
    return null
  }
  const existing = pageGroups(documentStore, pageId)
  const selected = new Set(ids)
  const remaining = existing
    .map(group => ({ ...group, elementIds: (group.elementIds || []).filter(id => !selected.has(id)) }))
    .filter(group => group.elementIds.length >= 2)
  const group: TemplateGroup = {
    id: createId('group'),
    name: String(name || `Group ${remaining.length + 1}`).trim() || `Group ${remaining.length + 1}`,
    elementIds: ids,
  }
  const command = createSetPageGroupsCommand(documentStore, pageId, [...remaining, group], 'Group elements')
  return command ? { command, group } : null
}
export function createUngroupCommand(documentStore: DocumentStore, pageId: string, groupIds: readonly string[] = []): EditorCommand | null {
  const targets = new Set(groupIds)
  if (!targets.size) {
    return null
  }
  const next = pageGroups(documentStore, pageId).filter(group => !targets.has(group.id))
  return createSetPageGroupsCommand(documentStore, pageId, next, 'Ungroup elements')
}
