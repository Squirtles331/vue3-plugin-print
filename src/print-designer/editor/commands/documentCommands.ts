import type { TemplateElement, TemplateGroup } from '../../types.js'
import type { ObjectPatch, useEditorDocumentStore } from '../stores/documentStore.js'
import type { EditorCommand } from '../stores/historyStore.js'
import { cloneDeep } from '../../core/clone.js'

type DocumentStore = ReturnType<typeof useEditorDocumentStore>
interface UpdateObjectStore {
  objectsById: Record<string, TemplateElement>
  updateObjectProps: (objectId: string, patch: ObjectPatch) => boolean
  restoreObjectSnapshot?: (objectId: string, snapshot: TemplateElement) => boolean
}
export function createAddObjectCommand(documentStore: DocumentStore, object: TemplateElement): EditorCommand {
  return {
    id: `add-object-${object.id}`,
    label: `Add object ${object.name || object.id}`,
    execute() {
      documentStore.addObject(object)
    },
    undo() {
      documentStore.removeObject(object.id)
    },
  }
}
export function createRemoveObjectsCommand(documentStore: DocumentStore, objectIds: readonly string[] = []): EditorCommand | null {
  const removableIds = [...new Set(objectIds)].filter(id => documentStore.objectsById[id] && !documentStore.objectsById[id].locked)
  if (!removableIds.length) {
    return null
  }
  const previousObjects = cloneDeep(removableIds.map(id => documentStore.objectsById[id]).filter((object): object is TemplateElement => object !== undefined))
  const previousOrders = new Map<string, string[]>()
  const previousGroups = new Map<string, TemplateGroup[]>()
  removableIds.forEach((id) => {
    const object = documentStore.objectsById[id]
    const pageId = object?.pageId || documentStore.currentPage?.id || 'page-1'
    if (!previousOrders.has(pageId)) {
      previousOrders.set(pageId, [...(documentStore.pageObjectMap[pageId] || [])])
      const page = documentStore.pages.find(item => item.id === pageId)
      previousGroups.set(pageId, cloneDeep(page?.groups || []))
    }
  })
  return {
    id: `remove-objects-${Date.now()}`,
    label: `Delete ${removableIds.length} element${removableIds.length > 1 ? 's' : ''}`,
    execute() {
      documentStore.removeObjects(removableIds)
    },
    undo() {
      documentStore.addObjects(previousObjects)
      previousOrders.forEach((ids, pageId) => {
        documentStore.setPageObjectOrder(pageId, ids)
      })
      previousGroups.forEach((groups, pageId) => {
        documentStore.setPageGroups?.(pageId, groups)
      })
    },
  }
}
export interface UpdateObjectPropsCommand extends EditorCommand {
  setPatch: (patch: ObjectPatch) => void
}
export function createUpdateObjectPropsCommand(documentStore: UpdateObjectStore, objectId: string, patch: ObjectPatch): UpdateObjectPropsCommand | null {
  const currentObject = documentStore.objectsById[objectId]
  if (!currentObject) {
    return null
  }
  const previous = cloneDeep(currentObject)
  let nextPatch = cloneDeep(patch)
  return {
    id: `update-object-${objectId}`,
    label: `Update object ${objectId}`,
    execute() {
      return documentStore.updateObjectProps(objectId, cloneDeep(nextPatch))
    },
    undo() {
      if (typeof documentStore.restoreObjectSnapshot === 'function') {
        return documentStore.restoreObjectSnapshot(objectId, previous)
      }
      return documentStore.updateObjectProps(objectId, cloneDeep(previous))
    },
    setPatch(next: ObjectPatch) {
      nextPatch = cloneDeep(next)
    },
  }
}
export function createMoveObjectCommand(documentStore: DocumentStore, objectId: string, previousPatch: ObjectPatch, nextPatch: ObjectPatch): EditorCommand {
  return {
    id: `move-object-${objectId}`,
    label: `Move object ${objectId}`,
    execute() {
      documentStore.updateObjectProps(objectId, nextPatch)
    },
    undo() {
      documentStore.updateObjectProps(objectId, previousPatch)
    },
  }
}
export function createTransformObjectCommand(documentStore: DocumentStore, objectId: string, previousPatch: ObjectPatch, nextPatch: ObjectPatch, label = 'Transform'): EditorCommand {
  return {
    id: `transform-object-${objectId}`,
    label: `${label} object ${objectId}`,
    execute() {
      documentStore.updateObjectProps(objectId, nextPatch)
    },
    undo() {
      documentStore.updateObjectProps(objectId, previousPatch)
    },
  }
}
