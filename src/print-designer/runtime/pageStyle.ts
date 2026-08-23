import type { CSSProperties } from 'vue'
import type { TemplateDocument } from '../types.js'

export function createRuntimePageStyle(template: TemplateDocument): CSSProperties {
  const pageSettings = template.pageSettings
  const paper = pageSettings.paper
  const margin = pageSettings.margin
  return {
    'width': `${paper.widthMm || 210}mm`,
    'minHeight': `${paper.heightMm || 297}mm`,
    'background': pageSettings.background || '#ffffff',
    '--runtime-margin-top': `${margin.top || 0}mm`,
    '--runtime-margin-right': `${margin.right || 0}mm`,
    '--runtime-margin-bottom': `${margin.bottom || 0}mm`,
    '--runtime-margin-left': `${margin.left || 0}mm`,
  }
}
export function hasRuntimePrintMarks(template: TemplateDocument): boolean {
  return template.pageSettings.printMarks?.visible === true
}
