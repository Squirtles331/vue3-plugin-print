import { parseSavedTemplate } from './templateModel.js'

function isTemplateElement(element) {
  if (!element || typeof element !== 'object' || Array.isArray(element))
    return false
  // hiprint 支持按 tid 查找已注册元素，也支持完整的内联元素定义。
  const type = element.tid || element.printElementType?.type
  if (typeof type !== 'string' || !type.trim())
    return false
  const { options } = element
  return options == null || (typeof options === 'object' && !Array.isArray(options))
}

// 文件边界先校验再交给设计器，非法内容不能清空正在编辑的画布。
export function parseTemplateFile(content) {
  const template = parseSavedTemplate(content)
  for (const panel of template.panels) {
    if (
      panel.printElements !== undefined
      && (!Array.isArray(panel.printElements)
        || !panel.printElements.every(isTemplateElement))
    ) {
      throw new Error('模板元素格式错误，请选择有效的模板文件')
    }
  }
  return template
}
