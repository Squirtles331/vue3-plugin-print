<script setup lang="ts">
import type { App } from 'vue'
import type {
  PrintPolicy,
  PrintTemplateStudioEditorInstance,
  PrintTemplateStudioErrorPayload,
  PrintTemplateStudioProps,
  TemplateDocument,
  TemplateLoadResult,
  TemplateRepository,
  TemplateResult,
  UnknownRecord,
} from './types.js'
import EditorRoot from './editor/EditorRoot.vue'
import { createLocalElementPresetRepository } from './template/elementPresetRepository.js'
import { createLocalRuntimeDataDraftRepository } from './template/runtimeDataDraftRepository.js'
import { serializeTemplateDocument, validateTemplateDocument } from './template/templateDocument.js'
import { createLocalTemplateRepository } from './template/templateRepository.js'
import { isRecord } from './types.js'
import { registerPrintDesignerUi } from './ui/index.js'

defineOptions({ name: 'PrintTemplateStudio' })
const props = withDefaults(defineProps<PrintTemplateStudioProps>(), {
  template: null,
  repository: null,
  storageNamespace: 'default',
  height: 720,
  printPolicy: () => ({}),
})
const emit = defineEmits<{
  'update:template': [document: TemplateDocument]
  'update:runtimeData': [data: UnknownRecord]
  'template-change': [document: TemplateDocument]
  'error': [payload: PrintTemplateStudioErrorPayload]
  'ready': [editor: PrintTemplateStudioEditorInstance]
}>()
type EditorRootInstance = NonNullable<InstanceType<typeof EditorRoot>>
interface StorageKeys {
  templates: string
  presets: string
  runtimeDataDrafts: string
}
const mountTargetRef = ref<HTMLElement | null>(null)
let editorApp: App<Element> | null = null
let editorRoot: EditorRootInstance | null = null
let editorApi: PrintTemplateStudioEditorInstance | null = null
let lastTemplateSignature = ''
let lastRuntimeSignature = ''
let pendingRuntimeData: UnknownRecord | undefined
let resolveReady: ((editor: PrintTemplateStudioEditorInstance) => void) | null = null
const readyPromise = new Promise<PrintTemplateStudioEditorInstance>((resolve) => {
  resolveReady = resolve
})
const containerStyle = computed(() => ({
  height: typeof props.height === 'number' ? `${props.height}px` : props.height || '720px',
}))
function storageKeysForNamespace(storageNamespace: string): StorageKeys {
  if (!storageNamespace || storageNamespace === 'default') {
    return {
      templates: 'print-template-studio:default:templates',
      presets: 'print-template-studio:default:element-presets',
      runtimeDataDrafts: 'print-template-studio:default:runtime-data-drafts',
    }
  }
  const namespace = storageNamespace.trim() || 'default'
  return {
    templates: `print-template-studio:${namespace}:templates`,
    presets: `print-template-studio:${namespace}:element-presets`,
    runtimeDataDrafts: `print-template-studio:${namespace}:runtime-data-drafts`,
  }
}
function templateSignature(value: unknown): string {
  if (!isRecord(value)) {
    return ''
  }
  const result = serializeTemplateDocument(value)
  const document = result.document || value
  const meta = isRecord(document.meta) ? document.meta : {}
  return JSON.stringify({ ...document, meta: { ...meta, createdAt: '', updatedAt: '' } })
}
function runtimeSignature(value: unknown): string {
  return JSON.stringify(isRecord(value) ? value : {})
}
async function applyTemplate(value: TemplateDocument | null | undefined): Promise<void> {
  const signature = templateSignature(value)
  if (!editorRoot || !value || signature === lastTemplateSignature) {
    return
  }
  const result = await editorRoot.loadTemplate(value)
  if (result?.document) {
    lastTemplateSignature = signature
  }
}
function applyRuntimeData(value: UnknownRecord | null | undefined): void {
  if (value === undefined || value === null) {
    return
  }
  const signature = runtimeSignature(value)
  if (!editorRoot || signature === lastRuntimeSignature) {
    return
  }
  lastRuntimeSignature = signature
  editorRoot.setHostRuntimeData(value)
}
function applyPrintPolicy(value: PrintPolicy): void {
  editorRoot?.setPrintPolicy(value)
}
function onTemplateChange(document: TemplateDocument): void {
  lastTemplateSignature = templateSignature(document)
  emit('update:template', document)
  emit('template-change', document)
}
function onRuntimeDataChange(data: UnknownRecord): void {
  lastRuntimeSignature = runtimeSignature(data)
  emit('update:runtimeData', data)
}
function onError(payload: PrintTemplateStudioErrorPayload): void {
  emit('error', payload)
}
function setPublicRuntimeData(data: UnknownRecord): void {
  lastRuntimeSignature = runtimeSignature(data)
  if (!editorRoot) {
    pendingRuntimeData = data
    return
  }
  editorRoot.setHostRuntimeData(data)
}
onMounted(() => {
  const mountTarget = mountTargetRef.value
  if (!mountTarget) {
    onError({ code: 'TEMPLATE_INVALID', scope: 'editor.mount', message: '打印设计器挂载节点不可用' })
    return
  }
  const keys = storageKeysForNamespace(props.storageNamespace)
  const repository: TemplateRepository = props.repository || createLocalTemplateRepository({ key: keys.templates })
  const presetRepository = createLocalElementPresetRepository({ key: keys.presets })
  const runtimeDataRepository = createLocalRuntimeDataDraftRepository({ key: keys.runtimeDataDrafts })
  editorApp = createApp(EditorRoot, {
    repository,
    presetRepository,
    runtimeDataRepository,
    runtimeData: props.runtimeData,
    printPolicy: props.printPolicy,
    onTemplateChange,
    onUpdateRuntimeData: onRuntimeDataChange,
    onError,
  })
  editorApp.use(createPinia())
  registerPrintDesignerUi(editorApp)
  const mountedRoot = editorApp.mount(mountTarget) as EditorRootInstance
  editorRoot = mountedRoot
  editorApi = {
    async loadTemplate(document, options) {
      const result = await mountedRoot.loadTemplate(document, options)
      if (result?.document) {
        lastTemplateSignature = templateSignature(document)
      }
      return result
    },
    getTemplate: () => mountedRoot.getTemplate(),
    setRuntimeData: setPublicRuntimeData,
    print: data => mountedRoot.print(data),
  }
  void applyTemplate(props.template)
  applyRuntimeData(pendingRuntimeData ?? props.runtimeData)
  pendingRuntimeData = undefined
  emit('ready', editorApi)
  resolveReady?.(editorApi)
  resolveReady = null
})
onBeforeUnmount(() => {
  editorApp?.unmount()
  editorApp = null
  editorRoot = null
  editorApi = null
})
watch(() => props.template, (value) => { void applyTemplate(value) }, { deep: true })
watch(() => props.runtimeData, applyRuntimeData, { deep: true })
watch(() => props.printPolicy, applyPrintPolicy, { deep: true })
defineExpose({
  whenReady() {
    return readyPromise
  },
  async loadTemplate(document: TemplateDocument, options: { force?: boolean } = {}): Promise<TemplateLoadResult | null> {
    const editor = editorApi || await readyPromise
    const result = await editor.loadTemplate(document, options)
    if (result?.document) {
      lastTemplateSignature = templateSignature(document)
    }
    return result
  },
  getTemplate(): TemplateResult {
    if (editorRoot) {
      return editorRoot.getTemplate()
    }
    return validateTemplateDocument(props.template)
  },
  setRuntimeData(data: UnknownRecord): void {
    setPublicRuntimeData(data)
  },
  async print(data?: UnknownRecord): Promise<void> {
    const editor = editorApi || await readyPromise
    return editor.print(data)
  },
})
</script>

<template>
  <div class="print-template-studio" :style="containerStyle">
    <div ref="mountTargetRef" class="print-template-studio__mount" />
  </div>
</template>

<style scoped lang="scss">
.print-template-studio,
.print-template-studio__mount,
.print-template-studio__mount :deep(.editor-root) {
  width: 100%;
  min-height: 0;
}

.print-template-studio {
  overflow: hidden;
}

.print-template-studio__mount,
.print-template-studio__mount :deep(.editor-root) {
  height: 100%;
}
</style>
