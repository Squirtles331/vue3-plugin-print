import type { HiprintTemplate, PrintData, PrintField } from '../src/index'
import purchaseOrderFields from '../src/printTemplate/contract/ERP_PURCHASE_ORDER/fields.json' with { type: 'json' }
import purchaseOrderSample from '../src/printTemplate/contract/ERP_PURCHASE_ORDER/sample.json' with { type: 'json' }
import purchaseOrderTemplate from '../src/printTemplate/contract/ERP_PURCHASE_ORDER/template.json' with { type: 'json' }
import purchaseReturnFields from '../src/printTemplate/contract/ERP_PURCHASE_RETURN/fields.json' with { type: 'json' }
import purchaseReturnSample from '../src/printTemplate/contract/ERP_PURCHASE_RETURN/sample.json' with { type: 'json' }
import purchaseReturnTemplate from '../src/printTemplate/contract/ERP_PURCHASE_RETURN/template.json' with { type: 'json' }
import salesOrderFields from '../src/printTemplate/contract/ERP_SALES_ORDER/fields.json' with { type: 'json' }
import salesOrderSample from '../src/printTemplate/contract/ERP_SALES_ORDER/sample.json' with { type: 'json' }
import salesOrderTemplate from '../src/printTemplate/contract/ERP_SALES_ORDER/template.json' with { type: 'json' }
import salesReturnFields from '../src/printTemplate/contract/ERP_SALES_RETURN/fields.json' with { type: 'json' }
import salesReturnSample from '../src/printTemplate/contract/ERP_SALES_RETURN/sample.json' with { type: 'json' }
import salesReturnTemplate from '../src/printTemplate/contract/ERP_SALES_RETURN/template.json' with { type: 'json' }
import materialPickFields from '../src/printTemplate/contract/MES_MATERIAL_PICK/fields.json' with { type: 'json' }
import materialPickSample from '../src/printTemplate/contract/MES_MATERIAL_PICK/sample.json' with { type: 'json' }
import materialPickTemplate from '../src/printTemplate/contract/MES_MATERIAL_PICK/template.json' with { type: 'json' }
import workOrderFields from '../src/printTemplate/contract/MES_WORK_ORDER/fields.json' with { type: 'json' }
import workOrderSample from '../src/printTemplate/contract/MES_WORK_ORDER/sample.json' with { type: 'json' }
import workOrderTemplate from '../src/printTemplate/contract/MES_WORK_ORDER/template.json' with { type: 'json' }
import leaveRequestFields from '../src/printTemplate/contract/OA_LEAVE_REQUEST/fields.json' with { type: 'json' }
import leaveRequestSample from '../src/printTemplate/contract/OA_LEAVE_REQUEST/sample.json' with { type: 'json' }
import leaveRequestTemplate from '../src/printTemplate/contract/OA_LEAVE_REQUEST/template.json' with { type: 'json' }
import expenseFields from '../src/printTemplate/contract/OA_PETTY_CASH_EXPENSE/fields.json' with { type: 'json' }
import expenseSample from '../src/printTemplate/contract/OA_PETTY_CASH_EXPENSE/sample.json' with { type: 'json' }
import expenseTemplate from '../src/printTemplate/contract/OA_PETTY_CASH_EXPENSE/template.json' with { type: 'json' }
import inboundFields from '../src/printTemplate/contract/WMS_INBOUND/fields.json' with { type: 'json' }
import inboundSample from '../src/printTemplate/contract/WMS_INBOUND/sample.json' with { type: 'json' }
import inboundTemplate from '../src/printTemplate/contract/WMS_INBOUND/template.json' with { type: 'json' }
import outboundFields from '../src/printTemplate/contract/WMS_OUTBOUND/fields.json' with { type: 'json' }
import outboundSample from '../src/printTemplate/contract/WMS_OUTBOUND/sample.json' with { type: 'json' }
import outboundTemplate from '../src/printTemplate/contract/WMS_OUTBOUND/template.json' with { type: 'json' }

export interface Scenario {
  code: string
  name: string
  category: string
  documentId: string
  fields: PrintField[]
  template: HiprintTemplate
  sample: PrintData
}

export const scenarios: Scenario[] = [
  {
    code: 'ERP_SALES_ORDER',
    name: '销售订单',
    category: '销售',
    documentId: salesOrderSample.documentNo,
    fields: salesOrderFields,
    template: salesOrderTemplate,
    sample: salesOrderSample,
  },
  {
    code: 'ERP_SALES_RETURN',
    name: '销售退货单',
    category: '销售',
    documentId: salesReturnSample.documentNo,
    fields: salesReturnFields,
    template: salesReturnTemplate,
    sample: salesReturnSample,
  },
  {
    code: 'ERP_PURCHASE_ORDER',
    name: '采购订单',
    category: '采购',
    documentId: purchaseOrderSample.documentNo,
    fields: purchaseOrderFields,
    template: purchaseOrderTemplate,
    sample: purchaseOrderSample,
  },
  {
    code: 'ERP_PURCHASE_RETURN',
    name: '采购退货单',
    category: '采购',
    documentId: purchaseReturnSample.documentNo,
    fields: purchaseReturnFields,
    template: purchaseReturnTemplate,
    sample: purchaseReturnSample,
  },
  {
    code: 'OA_PETTY_CASH_EXPENSE',
    name: '备用金报销单',
    category: 'OA',
    documentId: expenseSample.documentNo,
    fields: expenseFields,
    template: expenseTemplate,
    sample: expenseSample,
  },
  {
    code: 'OA_LEAVE_REQUEST',
    name: '请假申请单',
    category: 'OA',
    documentId: leaveRequestSample.documentNo,
    fields: leaveRequestFields,
    template: leaveRequestTemplate,
    sample: leaveRequestSample,
  },
  {
    code: 'WMS_INBOUND',
    name: '仓库入库单',
    category: '仓库',
    documentId: inboundSample.documentNo,
    fields: inboundFields,
    template: inboundTemplate,
    sample: inboundSample,
  },
  {
    code: 'WMS_OUTBOUND',
    name: '仓库出库单',
    category: '仓库',
    documentId: outboundSample.documentNo,
    fields: outboundFields,
    template: outboundTemplate,
    sample: outboundSample,
  },
  {
    code: 'MES_WORK_ORDER',
    name: '生产工单',
    category: '生产',
    documentId: workOrderSample.documentNo,
    fields: workOrderFields,
    template: workOrderTemplate,
    sample: workOrderSample,
  },
  {
    code: 'MES_MATERIAL_PICK',
    name: '生产领料单',
    category: '生产',
    documentId: materialPickSample.documentNo,
    fields: materialPickFields,
    template: materialPickTemplate,
    sample: materialPickSample,
  },
]
