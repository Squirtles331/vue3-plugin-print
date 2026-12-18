import { parseTemplateFile } from './templateFile.js'

// 组织模板只接收后端校验过的声明式配置。发布端还必须按插件选项白名单检查。
export function checkBusinessTemplate(content, fields) {
  const template = parseTemplateFile(content)
  const byKey = new Map(fields.map(item => [item.key, item]))
  function inspect(value) {
    if (!value || typeof value !== 'object')
      return
    for (const [key, item] of Object.entries(value)) {
      if (
        typeof item === 'string'
        && item.trim()
        && (/formatter|styler|^on[A-Z]|^fn$/i.test(key)
          || /<\/?[a-z][^>]*>|^\s*(javascript:|function\b)|=>/i.test(item))
      ) {
        throw new Error('组织模板不允许脚本或 HTML，请使用普通字段')
      }
      inspect(item)
    }
  }
  inspect(template)
  for (const panel of template.panels) {
    for (const el of panel.printElements || []) {
      const type = el.tid ? el.tid.split('.').pop() : el.printElementType.type
      if (type === 'html')
        throw new Error('组织模板不支持 HTML 元素')
      const { field, columns = [] } = el.options ?? {}
      if (!field)
        continue
      const def = byKey.get(field)
      if (!def || (type === 'table') !== (def.type === 'array'))
        throw new Error(`请重新选择绑定字段：${field}`)
      if (type === 'table') {
        if (!Array.isArray(columns))
          throw new Error('明细列格式错误')
        for (const col of columns.flat()) {
          if (!col || typeof col !== 'object')
            throw new Error('明细列格式错误')
          if (
            col.field
            && !def.children?.some(child => child.key === col.field)
          ) {
            throw new Error(`请重新选择明细列：${col.field}`)
          }
        }
      }
    }
  }
  return template
}

export function tableColumnsForField(def, width) {
  return [
    def.children.map(({ key, label, type }) => ({
      title: label,
      field: key,
      columnId: key,
      checked: true,
      align: type === 'decimal' ? 'right' : 'left',
      width: width / def.children.length,
      rowspan: 1,
      colspan: 1,
    })),
  ]
}
