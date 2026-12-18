// 工作台快捷工具和右键菜单共用 hiprint 原生属性值。
// 尺寸与 vue-plugin-hiprint 0.0.62 的内置纸张配置一致（单位：mm）。
export const PAPER_SIZES = {
  A1: [841, 594],
  A2: [420, 594],
  A3: [420, 297],
  A4: [210, 297],
  A5: [210, 148],
  A6: [105, 148],
  A7: [105, 74],
  A8: [52, 74],
  B1: [1000, 707],
  B2: [500, 707],
  B3: [500, 353],
  B4: [250, 353],
  B5: [250, 176],
  B6: [125, 176],
  B7: [125, 88],
  B8: [62, 88],
}

export const TEXT_ALIGNMENTS = [
  ['left', '内容左对齐'],
  ['center', '内容居中'],
  ['right', '内容右对齐'],
  ['justify', '内容两端对齐'],
]

export const VERTICAL_ALIGNMENTS = [
  ['', '内容顶端对齐'],
  ['middle', '内容垂直居中'],
  ['bottom', '内容底端对齐'],
]
