// 示例是可编辑的 hiprint 模板，不参与业务单据或接口数据。
export function createInvoiceExample() {
  const fields = [
    ['发票代码：', 'invoiceCode', 18, 47, 270],
    ['发票号码：', 'invoiceNo', 330, 47, 240],
    ['名称：', 'buyerName', 48, 70, 270],
    ['开票日期：', 'invoiceDate', 330, 70, 240],
    ['纳税人识别号：', 'buyerTaxId', 48, 89, 510],
    ['地址、电话：', 'buyerAddressTel', 48, 108, 510],
    ['开户行及账号：', 'buyerBank', 48, 127, 510],
    ['备注：', 'remark', 330, 284, 240],
    ['名称：', 'sellerName', 48, 284, 275],
    ['纳税人识别号：', 'sellerTaxId', 48, 303, 275],
    ['地址、电话：', 'sellerAddressTel', 48, 322, 275],
    ['开户行及账号：', 'sellerBank', 48, 341, 275],
    ['收款人：', 'payee', 18, 379, 180],
    ['复核：', 'checker', 215, 379, 180],
    ['开票人：', 'drawer', 410, 379, 170],
  ]
  const printElements = fields.map(([label, field, left, top, width]) => ({
    options: {
      left,
      top,
      width,
      height: 14,
      fontSize: 10,
      title: `${label}\${${field}}`,
      field,
      hideTitle: true,
      formatter:
        `function(title,value,options,data){if (!data) return title; return ${
          JSON.stringify(label)
        }+(value == null ? "" : value);}`,
    },
    printElementType: { title: '文本', type: 'text' },
  }))
  printElements.unshift(
    {
      options: {
        left: 18,
        top: 16,
        width: 560,
        height: 24,
        title: '销售发票',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
      },
      printElementType: { title: '文本', type: 'text' },
    },
    {
      options: {
        left: 18,
        top: 76,
        width: 18,
        height: 65,
        title: '购 买 方',
        fontSize: 10,
        textAlign: 'center',
      },
      printElementType: { title: '文本', type: 'text' },
    },
    {
      options: {
        left: 18,
        top: 288,
        width: 18,
        height: 65,
        title: '销 售 方',
        fontSize: 10,
        textAlign: 'center',
      },
      printElementType: { title: '文本', type: 'text' },
    },
  )
  const columns = [
    ['货物或应税劳务、服务名称', 'name', 165],
    ['规格型号', 'spec', 75],
    ['单位', 'unit', 35],
    ['数量', 'quantity', 45],
    ['单价', 'price', 65],
    ['金额', 'amount', 65],
    ['税率', 'taxRate', 45],
    ['税额', 'taxAmount', 65],
  ].map(([title, field, width]) => ({
    title,
    field,
    width,
    columnId: field,
    checked: true,
    rowspan: 1,
    colspan: 1,
    align: ['quantity', 'price', 'amount', 'taxAmount'].includes(field)
      ? 'right'
      : 'left',
  }))
  printElements.splice(10, 0, {
    options: {
      left: 18,
      top: 153,
      width: 560,
      height: 94,
      field: 'table',
      title: '明细',
      fontSize: 9,
      tableHeaderRowHeight: 26,
      tableBodyRowHeight: 23,
      columns: [columns],
    },
    printElementType: {
      title: '表格',
      type: 'table',
      editable: true,
      columnDisplayEditable: true,
      columnDisplayIndexEditable: true,
      columnTitleEditable: true,
      columnResizable: true,
      columnAlignEditable: true,
      isEnableEditField: true,
      isEnableContextMenu: true,
      isEnableInsertRow: true,
      isEnableDeleteRow: true,
      isEnableInsertColumn: true,
      isEnableDeleteColumn: true,
      isEnableMergeCell: true,
    },
  })
  printElements.push({
    options: {
      left: 18,
      top: 257,
      width: 560,
      height: 16,
      title: `价税合计（大写）\${totalUpper} 小写：¥\${totalAmount}`,
      field: 'totalUpper',
      hideTitle: true,
      formatter:
        'function(title,value,options,data){if (!data) return title; return "价税合计（大写）" + value + " 小写：¥" + data.totalAmount;}',
      fontSize: 10,
    },
    printElementType: { title: '文本', type: 'text' },
  })
  return {
    template: {
      panels: [
        {
          index: 0,
          name: '发票',
          paperType: 'custom',
          width: 210,
          height: 148,
          paperHeader: 0,
          paperFooter: 419.527559,
          paperNumberDisabled: true,
          printElements,
        },
      ],
    },
    printData: {
      invoiceCode: '示例发票代码',
      invoiceNo: '00000001',
      invoiceDate: '2026-12-11',
      buyerName: '示例采购单位',
      buyerTaxId: '示例纳税人识别号',
      buyerAddressTel: '示例地址、电话',
      buyerBank: '示例开户行及账号',
      table: [
        {
          name: '示例商品',
          spec: '标准型',
          unit: '件',
          quantity: 2,
          price: '100.00',
          amount: '200.00',
          taxRate: '13%',
          taxAmount: '26.00',
        },
      ],
      totalUpper: '贰佰贰拾陆元整',
      totalAmount: '226.00',
      sellerName: '示例销售单位',
      sellerTaxId: '示例纳税人识别号',
      sellerAddressTel: '示例地址、电话',
      sellerBank: '示例开户行及账号',
      remark: '打印模板示例',
      payee: '示例收款人',
      checker: '示例复核人',
      drawer: '示例开票人',
    },
  }
}
