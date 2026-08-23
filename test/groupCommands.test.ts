import type { TemplateGroup } from '../src/print-designer/types.js'
import { describe, expect, it } from 'vitest'
import { createGroupCommand, createUngroupCommand } from '../src/print-designer/editor/commands/groupCommands.js'
import { required } from './testUtils.js'

function createDocumentStore() {
  const store = {
    pages: [{ id: 'page-1', groups: [] as TemplateGroup[] }],
    objectsById: {
      'text-1': { id: 'text-1', pageId: 'page-1' },
      'text-2': { id: 'text-2', pageId: 'page-1' },
      'text-3': { id: 'text-3', pageId: 'page-1' },
      'other-page': { id: 'other-page', pageId: 'page-2' },
    },
    setPageGroups(pageId: string, groups: readonly TemplateGroup[]): void {
      store.pages = store.pages.map(page => page.id === pageId ? { ...page, groups: [...structuredClone(groups)] } : page)
    },
  }
  return store
}
describe('group commands', () => {
  it('keeps groups on one page, updates membership, and restores through undo', () => {
    const store = createDocumentStore()
    const result = createGroupCommand(store, 'page-1', ['text-1', 'text-2', 'other-page'])
    expect(result).not.toBeNull()
    required(result).command.execute()
    expect(required(store.pages[0]).groups).toEqual([{ id: required(result).group.id, name: 'Group 1', elementIds: ['text-1', 'text-2'] }])
    const replacement = createGroupCommand(store, 'page-1', ['text-2', 'text-3'])
    required(replacement).command.execute()
    expect(required(store.pages[0]).groups).toEqual([{ id: required(replacement).group.id, name: 'Group 1', elementIds: ['text-2', 'text-3'] }])
    required(replacement).command.undo()
    expect(required(required(store.pages[0]).groups[0]).elementIds).toEqual(['text-1', 'text-2'])
  })
  it('ungroups only the selected page group', () => {
    const store = createDocumentStore()
    const grouped = createGroupCommand(store, 'page-1', ['text-1', 'text-2'])
    required(grouped).command.execute()
    const command = createUngroupCommand(store, 'page-1', [required(grouped).group.id])
    required(command).execute()
    expect(required(store.pages[0]).groups).toEqual([])
    required(command).undo()
    expect(required(required(store.pages[0]).groups[0]).elementIds).toEqual(['text-1', 'text-2'])
  })
})
