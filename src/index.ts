import type { DefineComponent, Plugin } from 'vue'
import BusinessStudio from './business/PrintBusinessStudio.vue'
import Designer from './printTemplate/components/PrintTemplateDesigner.vue'
import { initDefaultPrintElements, printTemplate as print, renderTemplateHtml as render } from './printTemplate/hiprint.js'
import { parseTemplateFile as parse } from './printTemplate/templateFile.js'
import { makeEmptyTemplate as empty } from './printTemplate/templateModel.js'
import 'element-plus/dist/index.css'

export { createPrintApi, PrintApiError } from './business/api.js'
export type { PrintDocument, PrintScenario, PrintVersions, ScenarioSummary } from './business/api.js'

export interface PrintBusinessStudioProps {
  apiBase?: string
  initialCode?: string
  request?: typeof fetch
  height?: string | number
  onError?: (error: Error) => void
}

export const PrintBusinessStudio = BusinessStudio as unknown as DefineComponent<PrintBusinessStudioProps>

export interface HiprintTemplate {
  panels: Array<{
    index?: number
    name?: string | number
    paperType?: string
    width?: number
    height?: number
    printElements?: Record<string, unknown>[]
    [key: string]: unknown
  }>
  [key: string]: unknown
}

export interface PrintField {
  key: string
  label: string
  type: string
  children?: PrintField[]
}

export type PrintData = Record<string, unknown>

export interface PrintTemplateStudioProps {
  'template'?: HiprintTemplate
  'runtimeData'?: PrintData
  'storageKey'?: string
  'templateName'?: string
  'height'?: string | number
  'fields'?: PrintField[]
  'businessType'?: string
  'saving'?: boolean
  'onReady'?: () => void
  'onError'?: (error: Error) => void
  'onSave'?: (template: HiprintTemplate) => void
  'onDirtyChange'?: (dirty: boolean) => void
  'onUpdate:template'?: (template: HiprintTemplate) => void
  'onUpdate:runtimeData'?: (data: PrintData) => void
}

export interface PrintTemplateStudioInstance {
  getTemplate: () => HiprintTemplate
  preview: () => void
  print: () => void
  markSaved: (template: HiprintTemplate) => void
}

export const PrintTemplateStudio = Designer as unknown as DefineComponent<PrintTemplateStudioProps, PrintTemplateStudioInstance>

export function makeEmptyTemplate(): HiprintTemplate {
  return empty()
}

export function parseTemplateFile(content: unknown): HiprintTemplate {
  return parse(content)
}

export async function renderTemplateHtml(template: HiprintTemplate | string, data: PrintData | PrintData[] = {}): Promise<string> {
  const content = parseTemplateFile(template)
  await initDefaultPrintElements()
  return render(content, data)
}

export async function printTemplate(template: HiprintTemplate | string, data: PrintData | PrintData[] = {}): Promise<void> {
  const content = parseTemplateFile(template)
  await initDefaultPrintElements()
  print(content, data)
}

const plugin: Plugin = {
  install(app) {
    app.component('PrintTemplateStudio', PrintTemplateStudio)
    app.component('PrintBusinessStudio', PrintBusinessStudio)
  },
}
export default plugin
