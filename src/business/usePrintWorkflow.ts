import type { TemplateRef } from 'vue'
import type { HiprintTemplate, PrintTemplateStudioInstance } from '../index'
import type { PrintDocument, PrintScenario, ScenarioSummary } from './api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { checkBusinessTemplate } from '../printTemplate/businessTemplate.js'
import { createPrintApi, PrintApiError } from './api'

export function usePrintWorkflow(options: { apiBase?: string | undefined, request?: typeof fetch | undefined, initialCode?: string | undefined }, studio: TemplateRef<PrintTemplateStudioInstance>, onError: (error: Error) => void) {
  const client = createPrintApi(options.apiBase, options.request)
  const list = shallowRef<ScenarioSummary[]>([])
  const detail = shallowRef<PrintScenario>()
  const document = shallowRef<PrintDocument>()
  const preview = shallowRef(false)
  const dirty = shallowRef(false)
  const busy = shallowRef(false)
  const ready = shallowRef(false)
  const failure = shallowRef('')
  const generation = shallowRef(0)
  let active = true
  onBeforeUnmount(() => { active = false })

  function report(error: unknown) {
    const reason = error instanceof Error ? error : new Error(String(error))
    failure.value = reason instanceof PrintApiError && reason.status === 409
      ? '版本冲突，请先导出当前修改，再重新加载。'
      : reason.message
    onError(reason)
  }

  async function run(action: () => Promise<void>) {
    if (busy.value)
      return
    busy.value = true
    failure.value = ''
    try {
      await action()
    }
    catch (error) {
      if (active)
        report(error)
    }
    finally {
      busy.value = false
    }
  }

  function load(code?: string) {
    return run(async () => {
      if (dirty.value) {
        const confirmed = await ElMessageBox.confirm('当前修改尚未保存，继续将丢失这些修改。', '切换单据', {
          type: 'warning',
          confirmButtonText: '继续',
          cancelButtonText: '留在当前单据',
        }).catch(() => false)
        if (!confirmed || !active)
          return
      }
      if (!list.value.length)
        list.value = await client.list()
      const nextCode = code || detail.value?.code || options.initialCode || list.value[0]?.code
      if (!nextCode)
        throw new Error('没有可用的打印单据')
      const next = await client.load(nextCode)
      if (!active)
        return
      generation.value++
      ready.value = false
      dirty.value = false
      document.value = undefined
      detail.value = next
    })
  }

  function save(template: HiprintTemplate) {
    return run(async () => {
      const current = detail.value
      if (!current)
        return
      const versions = await client.saveDraft(current.code, template, current.revision)
      if (!active)
        return
      // Do not feed the returned revision back into hiprint as a new template.
      detail.value = { ...current, ...versions }
      studio.value?.markSaved(template)
      ElMessage.success('草稿已保存，发布后用于正式打印')
    })
  }

  function publish() {
    return run(async () => {
      const current = detail.value
      if (!current || dirty.value)
        return
      const confirmed = await ElMessageBox.confirm(
        '发布后，新打印的单据将使用当前草稿。',
        `发布${current.name}`,
        { type: 'warning', confirmButtonText: '确认发布', cancelButtonText: '取消' },
      ).catch(() => false)
      if (!confirmed || !active)
        return
      const versions = await client.publish(current.code, current.revision)
      if (!active)
        return
      detail.value = { ...current, ...versions }
      ElMessage.success(`已发布 ${current.name} v${versions.publishedRevision}`)
    })
  }

  function showDocument() {
    return run(async () => {
      const current = detail.value
      if (!current)
        return
      const result = await client.getDocument(current.code, current.documentId)
      if (!active)
        return
      checkBusinessTemplate(result.template, current.fields)
      document.value = result
      preview.value = true
    })
  }

  onMounted(() => load())
  return { list, detail, document, preview, generation, dirty, busy, ready, failure, load, save, publish, showDocument, report }
}
