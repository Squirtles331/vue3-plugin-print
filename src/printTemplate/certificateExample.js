// 按参考页公开示例的 80 × 55 mm 纸张与 pt 元素坐标建立。
export function createCertificateExample() {
  const fields = [
    ['品名：', 'productName', 10, 36, 206],
    ['规格：', 'spec', 10, 52, 104],
    ['等级：', 'grade', 118, 52, 100],
    ['标准：', 'standard', 10, 68, 104],
    ['检验：', 'inspector', 118, 68, 100],
    ['生产日期：', 'prodDate', 10, 84, 206],
    ['生产厂家：', 'manufacturer', 10, 100, 206],
  ]
  const printElements = [
    {
      options: {
        left: 0,
        top: 0,
        width: 226,
        height: 155,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: '#8A8A8A',
      },
      printElementType: { title: '矩形', type: 'rect' },
    },
    {
      options: {
        left: 0,
        top: 8,
        width: 226,
        height: 18,
        title: '合 格 证',
        fontSize: 13,
        fontWeight: 'bolder',
        letterSpacing: 4,
        textAlign: 'center',
        color: '#1A1A1A',
      },
      printElementType: { title: '文本', type: 'text' },
    },
    {
      options: {
        left: 8,
        top: 30,
        width: 210,
        height: 9,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: '#8A8A8A',
      },
      printElementType: { title: '横线', type: 'hline' },
    },
    ...fields.map(([label, field, left, top, width]) => ({
      options: {
        left,
        top,
        width,
        height: 14,
        title: `${label + String.fromCharCode(36)}{${field}}`,
        field,
        hideTitle: true,
        fontSize: 8,
        textAlign: 'left',
        color: '#1A1A1A',
        formatter:
          `function(title,value,options,data){if (!data) return title; return ${
            JSON.stringify(label)
          }+(value == null ? "" : value);}`,
      },
      printElementType: { title: '文本', type: 'text' },
    })),
    {
      options: {
        left: 42,
        top: 114,
        width: 142.5,
        height: 36,
        title: '条形码',
        field: 'barcode',
        testData: '6901234567892',
        textType: 'barcode',
        barcodeMode: 'CODE128',
        barTextMode: 'text',
        hideTitle: true,
        textAlign: 'center',
        color: '#1A1A1A',
      },
      printElementType: { title: '条形码', type: 'text' },
    },
  ]
  return {
    template: {
      panels: [
        {
          index: 0,
          name: '商超百货合格证',
          width: 80,
          height: 55,
          paperHeader: 0,
          paperFooter: 155,
          paperNumberDisabled: true,
          printElements,
        },
      ],
    },
    printData: {
      productName: '精梳棉柔巾 3 层加厚',
      spec: '200mm×200mm×100抽',
      grade: '合格品',
      standard: 'GB/T 20808',
      inspector: '质检 03',
      prodDate: '2026-10-12',
      manufacturer: '洁雅日用品有限公司',
      barcode: '6901234567892',
    },
  }
}
