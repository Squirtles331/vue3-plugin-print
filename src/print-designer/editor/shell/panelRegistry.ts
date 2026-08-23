export interface PanelItem { key: string, label: string, title: string }
export const resourcePanelItems: PanelItem[] = [
  { key: 'pages', label: '页面', title: '页面管理' },
  { key: 'insert', label: '插入', title: '插入元素' },
  { key: 'layers', label: '图层', title: '图层列表' },
  { key: 'data', label: '数据', title: '数据字段' },
]
export const inspectorPanelItems: PanelItem[] = [
  { key: 'page', label: '页面', title: '页面设置' },
  { key: 'view', label: '视图', title: '视图偏好' },
  { key: 'structure', label: '结构', title: '结构视图' },
  { key: 'bindings', label: '绑定', title: '数据绑定' },
]
export function getPanelItem(items: readonly PanelItem[], key: string): PanelItem | undefined {
  return items.find(item => item.key === key) || items[0]
}
