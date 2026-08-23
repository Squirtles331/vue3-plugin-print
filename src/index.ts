import type { App, Plugin } from 'vue'
import type { PrintTemplateStudioComponent } from './print-designer/types.js'
import PrintTemplateStudioRuntime from './print-designer/index.vue'
import './styles/library.scss'

const PrintTemplateStudio: PrintTemplateStudioComponent = PrintTemplateStudioRuntime as unknown as PrintTemplateStudioComponent
export { createLocalRuntimeDataDraftRepository } from './print-designer/template/runtimeDataDraftRepository.js'
export { PrintTemplateStudio }
export { createBlankTemplateDocument, validateTemplateDocument } from './print-designer/template/templateDocument.js'
export { createLocalTemplateRepository, createRestTemplateRepository } from './print-designer/template/templateRepository.js'
export type { PrintElementType, PrintPolicy, PrintTemplateStudioEditorInstance, PrintTemplateStudioErrorCode, PrintTemplateStudioErrorPayload, PrintTemplateStudioInstance, PrintTemplateStudioProps, RuntimeDataDraftRepository, TemplateDocument, TemplateElement, TemplateGroup, TemplateIssue, TemplateMeta, TemplatePage, TemplatePageSettings, TemplateRepository, TemplateResult, TemplateSummary } from './print-designer/types.js'
const PrintTemplateStudioPlugin: Plugin = {
  install(app: App) {
    app.component('PrintTemplateStudio', PrintTemplateStudio)
  },
}
export default PrintTemplateStudioPlugin
