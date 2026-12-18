import { createCertificateExample } from './certificateExample'
import { createInvoiceExample } from './invoiceExample'

const templates = import.meta.glob('./contract/*/template.json', {
  eager: true,
  import: 'default',
})
const samples = import.meta.glob('./contract/*/sample.json', {
  eager: true,
  import: 'default',
})
const definitions = import.meta.glob('./contract/*/fields.json', {
  eager: true,
  import: 'default',
})
const businessExamples = Object.entries(templates).map(([path, template]) => {
  const id = path.split('/')[2]
  const base = `./contract/${id}/`
  return {
    id,
    name: template.panels[0].name,
    size: 'A4 · 210 × 297 mm',
    fields: definitions[`${base}fields.json`],
    create: () =>
      structuredClone({ template, printData: samples[`${base}sample.json`] }),
  }
})

export const PRINT_TEMPLATE_EXAMPLES = [
  ...businessExamples,
  {
    id: 'invoice',
    name: '销售发票',
    size: '210 × 148 mm',
    create: createInvoiceExample,
  },
  {
    id: 'certificate',
    name: '商超百货合格证',
    size: '80 × 55 mm',
    create: createCertificateExample,
  },
]
