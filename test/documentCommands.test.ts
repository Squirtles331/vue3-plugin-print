import type { ObjectPatch } from '../src/print-designer/editor/stores/documentStore.js'
import type { TemplateElement } from '../src/print-designer/types.js'
import { describe, expect, it } from 'vitest'
import { createElement } from '../src/print-designer/core/elementFactory.js'
import { createUpdateObjectPropsCommand } from '../src/print-designer/editor/commands/documentCommands.js'
import { required } from './testUtils.js'

function createDocumentStore(object: TemplateElement) {
  const objectsById: Record<string, TemplateElement> = { [object.id]: object }
  return {
    objectsById,
    updateObjectProps(objectId: string, patch: ObjectPatch): boolean {
      const current = objectsById[objectId]
      if (!current) {
        return false
      }
      objectsById[objectId] = { ...current, ...patch }
      return true
    },
    restoreObjectSnapshot(objectId: string, snapshot: TemplateElement): boolean {
      if (!objectsById[objectId]) {
        return false
      }
      objectsById[objectId] = structuredClone(snapshot)
      return true
    },
  }
}
describe('update object property command', () => {
  it('restores the complete original object and redoes the latest coalesced patch', () => {
    const original = createElement('text', {
      id: 'text-1',
      content: 'Before',
      locked: false,
      props: {},
      style: { color: '#000000' },
    })
    const documentStore = createDocumentStore(structuredClone(original))
    const command = createUpdateObjectPropsCommand(documentStore, original.id, {
      content: 'First input',
      editorHints: { omitRows: false, rowCount: 3 },
    })
    required(command).execute()
    documentStore.updateObjectProps(original.id, {
      content: 'Latest input',
      editorHints: { omitRows: false, rowCount: 5 },
    })
    required(command).setPatch({
      content: 'Latest input',
      editorHints: { omitRows: false, rowCount: 5 },
    })
    required(command).undo()
    expect(documentStore.objectsById[original.id]).toEqual(original)
    required(command).execute()
    expect(documentStore.objectsById[original.id]).toMatchObject({
      content: 'Latest input',
      editorHints: { rowCount: 5 },
    })
  })
})
