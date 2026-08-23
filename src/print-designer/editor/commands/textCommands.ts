import { getTextPresetDefinition } from '../../core/textFormatting'
import type { ElementProperties, ElementStyle } from '../../types.js'
import type { useEditorDocumentStore } from '../stores/documentStore.js'
import type { EditorCommand } from '../stores/historyStore.js'

type DocumentStore = ReturnType<typeof useEditorDocumentStore>
const TYPOGRAPHY_TYPES = new Set(['text', 'pageNumber', 'barcode', 'table', 'multiLabel'])
function cloneTextStyle(style: ElementStyle = {}): ElementStyle {
  return {
    ...style,
  }
}
function cloneTextProps(props: ElementProperties = {}): ElementProperties {
  return {
    ...props,
  }
}
function createTextCommandLabel(prefix: string, objectId: string): string {
  return `${prefix} ${objectId}`
}
export function createUpdateTextFormattingCommand(documentStore: DocumentStore, objectId: string, nextStylePatch: ElementStyle = {}, nextPropsPatch: ElementProperties = {}): EditorCommand | null {
  const currentObject = documentStore.objectsById[objectId]
  if (!currentObject || !TYPOGRAPHY_TYPES.has(currentObject.type)) {
    return null
  }
  const previousStyle = cloneTextStyle(currentObject.style)
  const previousProps = cloneTextProps(currentObject.props)
  const nextStyle = {
    ...previousStyle,
    ...nextStylePatch,
  }
  const nextProps = {
    ...previousProps,
    ...nextPropsPatch,
  }
  return {
    id: `update-text-format-${objectId}`,
    label: createTextCommandLabel('Update text format', objectId),
    execute() {
      documentStore.updateObjectProps(objectId, {
        style: nextStyle,
        props: nextProps,
      })
    },
    undo() {
      documentStore.updateObjectProps(objectId, {
        style: previousStyle,
        props: previousProps,
      })
    },
  }
}
export function createApplyTextPresetCommand(documentStore: DocumentStore, objectId: string, preset: unknown): EditorCommand | null {
  const currentObject = documentStore.objectsById[objectId]
  const presetDefinition = getTextPresetDefinition(preset)
  if (!currentObject || currentObject.type !== 'text' || !presetDefinition) {
    return null
  }
  const previousStyle = cloneTextStyle(currentObject.style)
  const previousProps = cloneTextProps(currentObject.props)
  const nextStyle = {
    ...previousStyle,
    ...presetDefinition.style,
  }
  const nextProps = {
    ...previousProps,
    ...presetDefinition.props,
    textPreset: preset,
  }
  return {
    id: `apply-text-preset-${objectId}-${preset}`,
    label: createTextCommandLabel(`Apply preset ${preset}`, objectId),
    execute() {
      documentStore.updateObjectProps(objectId, {
        style: nextStyle,
        props: nextProps,
      })
    },
    undo() {
      documentStore.updateObjectProps(objectId, {
        style: previousStyle,
        props: previousProps,
      })
    },
  }
}
