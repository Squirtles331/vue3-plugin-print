import type { Component } from 'vue'
import ControlledTemplateExample from '../../examples/docs/ControlledTemplateExample.vue'
import DispatchBarcodeExample from '../../examples/docs/DispatchBarcodeExample.vue'
import ErrorHandlingExample from '../../examples/docs/ErrorHandlingExample.vue'
import FirstPrintExample from '../../examples/docs/FirstPrintExample.vue'
import LongTableExample from '../../examples/docs/LongTableExample.vue'
import OrderTemplateExample from '../../examples/docs/OrderTemplateExample.vue'
import RepositoryExample from '../../examples/docs/RepositoryExample.vue'
import ShelfLabelsExample from '../../examples/docs/ShelfLabelsExample.vue'

export const SCENARIO_IDS = [
  'first-print',
  'order-template',
  'dispatch-barcode',
  'long-table',
  'shelf-labels',
  'controlled-template',
  'repository',
  'error-handling',
] as const

export type ScenarioId = typeof SCENARIO_IDS[number]

export interface DemoScenario {
  id: ScenarioId
  title: string
  description: string
  audience: '开发者' | '操作员' | '开发者与操作员'
  component: Component
}

export const DEMO_SCENARIOS: readonly DemoScenario[] = [
  { id: 'first-print', title: '首次打印', description: '传入订单数据，检查模板、预览并唤起浏览器打印。', audience: '开发者与操作员', component: FirstPrintExample },
  { id: 'order-template', title: '订单模板', description: '标量字段、订单明细和总计组成的完整销售单据。', audience: '操作员', component: OrderTemplateExample },
  { id: 'dispatch-barcode', title: '出库单与条码', description: '出库明细、接收人和追踪条码的组合。', audience: '操作员', component: DispatchBarcodeExample },
  { id: 'long-table', title: '长表格分页', description: '48 行数据、重复表头、末页表脚和金额格式。', audience: '操作员', component: LongTableExample },
  { id: 'shelf-labels', title: '货架标签', description: '12 条数据填充 4×3 商品标签页。', audience: '操作员', component: ShelfLabelsExample },
  { id: 'controlled-template', title: '受控模板', description: '由宿主应用持有模板状态并接收设计器更新。', audience: '开发者', component: ControlledTemplateExample },
  { id: 'repository', title: '仓储与多租户', description: '注入模板仓储，并使用命名空间隔离租户数据。', audience: '开发者', component: RepositoryExample },
  { id: 'error-handling', title: '预检错误处理', description: '缺失运行数据时捕获错误并向操作员反馈。', audience: '开发者与操作员', component: ErrorHandlingExample },
]

export function findScenario(value: string | null): DemoScenario | null {
  return DEMO_SCENARIOS.find(scenario => scenario.id === value) || null
}
