import assert from 'node:assert/strict'
import { it } from 'vitest'
import { scenarios } from '../demo/scenarios'
import { checkBusinessTemplate } from '../src/printTemplate/businessTemplate.js'
import { PRINT_TEMPLATE_EXAMPLES } from '../src/printTemplate/examples.js'

it('offers two documents per business category with distinct identifiers', () => {
  assert.equal(scenarios[0]?.code, 'ERP_SALES_ORDER')
  assert.equal(scenarios.length, 10)
  for (const category of ['采购', '销售', 'OA', '仓库', '生产'])
    assert.equal(scenarios.filter(s => s.category === category).length, 2)
  assert.equal(new Set(scenarios.map(s => s.code)).size, scenarios.length)
  assert.equal(new Set(scenarios.map(s => s.documentId)).size, scenarios.length)
})

it.each(scenarios)('loads $code as an editable A4 template with populated fields and detail rows', ({ code, name, fields, template, sample, documentId }) => {
  const example = PRINT_TEMPLATE_EXAMPLES.find(item => item.id === code)
  assert.ok(example)
  assert.deepEqual(example.create(), { template, printData: sample })
  assert.equal(documentId, sample.documentNo)
  assert.deepEqual(checkBusinessTemplate(template, fields), template)
  assert.equal(template.panels.length, 1)
  const panel = template.panels[0]!
  assert.equal(panel.name, name)
  assert.equal(panel.paperType, 'A4')
  assert.equal(panel.width, 210)
  assert.equal(panel.height, 297)

  const bindings = new Set<string>()
  for (const element of panel.printElements ?? []) {
    const options = element.options as Record<string, unknown>
    if (typeof options.field === 'string')
      bindings.add(options.field)
    assert.ok(Number(options.left) + Number(options.width) <= panel.width * 72 / 25.4)
    assert.ok(Number(options.top) + Number(options.height) <= Number(panel.paperFooter))
  }
  assert.deepEqual(bindings, new Set(fields.map(field => field.key)))
  assert.ok(fields.some(field => field.type === 'array'))
  for (const field of fields) {
    const value = sample[field.key]
    assert.ok(value, field.key)
    if (field.type !== 'array')
      continue
    assert.ok(Array.isArray(value) && value.length > 0)
    for (const row of value)
      assert.deepEqual(Object.keys(row).sort(), field.children?.map(child => child.key).sort())
  }
})

it('reconciles sales and purchasing totals with their line items', () => {
  for (const { sample } of scenarios.filter(s => s.category === '销售' || s.category === '采购')) {
    assert.ok(Array.isArray(sample.items))
    let amount = 0
    let tax = 0
    for (const row of sample.items) {
      const cents = Math.round(Number(row.price) * 100) * Number(row.quantity)
      const taxCents = Math.round(cents * Number.parseFloat(row.taxRate) / 100)
      assert.equal(row.amount, (cents / 100).toFixed(2))
      assert.equal(row.taxAmount, (taxCents / 100).toFixed(2))
      amount += cents
      tax += taxCents
    }
    assert.equal(sample.amount, (amount / 100).toFixed(2))
    assert.equal(sample.taxAmount, (tax / 100).toFixed(2))
    assert.equal(sample.totalAmount, ((amount + tax) / 100).toFixed(2))
  }
})

it('links stock movements, returns and material issues to their source documents', () => {
  const byCode = new Map(scenarios.map(s => [s.code, s]))
  for (const [movement, returned, order] of [
    ['WMS_INBOUND', 'ERP_PURCHASE_RETURN', 'ERP_PURCHASE_ORDER'],
    ['WMS_OUTBOUND', 'ERP_SALES_RETURN', 'ERP_SALES_ORDER'],
  ] as const) {
    const orderId = byCode.get(order)!.documentId
    assert.equal(byCode.get(movement)!.sample.orderNo, orderId)
    assert.equal(byCode.get(returned)!.sample.orderNo, orderId)
    assert.equal(byCode.get(returned)!.sample.sourceNo, byCode.get(movement)!.documentId)
  }
  assert.equal(byCode.get('MES_MATERIAL_PICK')!.sample.workOrderNo, byCode.get('MES_WORK_ORDER')!.documentId)
})

it('reconciles leave hours and remaining annual leave', () => {
  const { sample } = scenarios.find(s => s.code === 'OA_LEAVE_REQUEST')!
  assert.ok(Array.isArray(sample.periods))
  const hours = sample.periods.reduce((sum, period) => sum + Number(period.hours), 0)
  assert.equal(hours, Number(sample.totalHours))
  assert.equal(hours / 8, Number(sample.totalDays))
  assert.equal(Number(sample.balanceBefore) - Number(sample.totalDays), Number(sample.balanceAfter))
})
