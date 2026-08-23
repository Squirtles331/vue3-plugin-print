import { createPreviewStateModel } from '../documentModel.js'
import type { UnknownRecord } from '../../types.js'
import { isRecord } from '../../types.js'

export const useEditorPreviewStore = defineStore('printDesignerPreview', () => {
  const variables = ref({})
  const sampleData = ref({})
  const computedState = ref({})
  const pagination = ref({})
  const renderCache = ref({})
  const runtimeData = ref<UnknownRecord>({})
  const previewStateModel = computed(() => createPreviewStateModel({
    variables: variables.value,
    sampleData: sampleData.value,
    computedState: computedState.value,
    pagination: pagination.value,
    renderCache: renderCache.value,
  }))
  return {
    variables,
    sampleData,
    computedState,
    pagination,
    renderCache,
    runtimeData,
    setRuntimeData(value: unknown) {
      runtimeData.value = isRecord(value) ? { ...value } : {}
    },
    previewStateModel,
  }
})
