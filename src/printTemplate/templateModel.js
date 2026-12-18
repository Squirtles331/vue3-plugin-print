// 设计器与业务打印共用的纯 JSON 模型，不加载打印引擎。

// A4 空白模板。panel 只给必要字段，其余由 hiprint 的 PanelEntity 补默认值。
export function makeEmptyTemplate() {
  return { panels: [{ index: 0, name: 1, paperType: 'A4' }] }
}

// 后端 templateContent 可能是字符串、对象、空值或非法 JSON。
// 非 hiprint 格式（旧版自研画布的 elements 结构）一律视为空模板。
export function normalizeTemplate(content) {
  try {
    return parseSavedTemplate(content)
  }
  catch {
    return makeEmptyTemplate()
  }
}

// 已保存配置必须包含有效面板；缺失或损坏内容直接报错，避免空白设计覆盖原配置。
export function parseSavedTemplate(content) {
  let value = content
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    }
    catch {
      throw new Error('模板内容不是有效的 JSON，请检查原配置')
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('模板内容格式错误，请检查原配置')
  }
  if (!Array.isArray(value.panels) || !value.panels.length) {
    throw new Error('模板缺少有效的打印面板，请检查原配置')
  }
  if (
    value.panels.some(
      panel => !panel || typeof panel !== 'object' || Array.isArray(panel),
    )
  ) {
    throw new Error('打印面板格式错误，请检查原配置')
  }
  return value
}
