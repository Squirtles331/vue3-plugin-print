<script setup lang="ts">
import type { DefineComponent } from 'vue'
import type { HiprintTemplate, PrintData, PrintTemplateStudio, PrintTemplateStudioInstance } from '../index'
import { computed, useTemplateRef } from 'vue'
import DesignerRuntime from '../printTemplate/components/PrintTemplateDesigner.vue'
import PreviewRuntime from '../printTemplate/components/PrintTemplateDesignerPreview.vue'
import { usePrintWorkflow } from './usePrintWorkflow'

const props = withDefaults(defineProps<{
  apiBase?: string
  request?: typeof fetch
  height?: string | number
  initialCode?: string
}>(), { height: 760 })
const emit = defineEmits<{ error: [error: Error] }>()
const Designer = DesignerRuntime as unknown as typeof PrintTemplateStudio
const Preview = PreviewRuntime as unknown as DefineComponent<{
  'modelValue': boolean
  'onUpdate:modelValue'?: (visible: boolean) => void
  'title': string
  'config': HiprintTemplate
  'data': PrintData
  'onError': (error: Error) => void
}>

const studio = useTemplateRef<PrintTemplateStudioInstance>('studio')
const { list, detail, document, preview, generation, dirty, busy, ready, failure, load, save, publish, showDocument, report } = usePrintWorkflow(props, studio, error => emit('error', error))
const groups = computed(() => [...new Set(list.value.map(item => item.category))].map(category => ({
  category,
  items: list.value.filter(item => item.category === category),
})))
function select(event: Event) {
  const target = event.target as HTMLSelectElement
  const code = target.value
  target.value = detail.value?.code ?? ''
  void load(code)
}
</script>

<template>
  <section class="print-workflow" :style="{ height: typeof height === 'number' ? `${height}px` : height }">
    <nav class="workflow-actions" aria-label="业务单据">
      <slot name="start" />
      <label>业务场景
        <select aria-label="业务场景" :value="detail?.code ?? ''" :disabled="busy || !list.length" @change="select">
          <option v-if="!detail" disabled value="">选择单据</option>
          <optgroup v-for="group in groups" :key="group.category" :label="group.category">
            <option v-for="item in group.items" :key="item.code" :value="item.code">{{ group.category }} · {{ item.name }}</option>
          </optgroup>
        </select>
      </label>
      <template v-if="detail">
        <span class="document-number">{{ detail.documentId }}</span>
        <span role="status" class="versions">
          {{ dirty ? '未保存' : `草稿 v${detail.revision}` }} · {{ detail.publishedRevision ? `已发布 v${detail.publishedRevision}` : '未发布' }}
        </span>
        <button type="button" :disabled="!ready || busy || dirty || detail.revision === detail.publishedRevision" @click="publish">
          发布草稿
        </button>
        <button type="button" class="official" :disabled="!ready || busy || !detail.publishedRevision" @click="showDocument">
          正式单据预览
        </button>
      </template>
      <span v-if="busy" role="status">请求中…</span>
    </nav>
    <div v-if="failure" role="alert" class="workflow-error">
      {{ failure }} <button type="button" :disabled="busy" @click="load()">
        重新加载
      </button>
    </div>
    <div v-if="detail" class="workflow-content">
      <Designer
        :key="generation"
        ref="studio"
        height="100%"
        :template="detail.template"
        :template-name="detail.name"
        :runtime-data="detail.sample"
        :business-type="detail.code"
        :fields="detail.fields"
        :saving="busy"
        @ready="ready = true"
        @dirty-change="dirty = $event"
        @save="save"
        @error="report"
      />
    </div>
    <Preview v-if="document" v-model="preview" :config="document.template" :data="document.printData" :title="`正式单据 · 已发布 v${document.revision}`" @error="report" />
  </section>
</template>

<style scoped>
.print-workflow { display: flex; flex-direction: column; min-width: 0; overflow: hidden; background: #f3f6f9; color: #264359; font: 13px/1.45 "Segoe UI", "Microsoft YaHei", sans-serif; }
.workflow-content { min-height: 0; flex: 1; }
.workflow-actions, .workflow-error, label { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
.workflow-actions, .workflow-error { overflow-x: auto; flex: none; padding: 9px 16px; }
.workflow-actions { background: #fff; }
.versions { margin-left: auto; color: #496376; }
.document-number { color: #62748a; font-variant-numeric: tabular-nums; }
.workflow-error { color: #9b3514; background: #fff1e5; }
button, select { border: 1px solid #cbd8e1; border-radius: 6px; padding: 5px 12px; color: #264359; font: inherit; background: #fff; cursor: pointer; }
button.official { background: #0f766e; color: #fff; border-color: #0f766e; }
button:disabled { opacity: .5; cursor: default; }
button:hover:enabled { border-color: #0d9488; box-shadow: 0 1px 4px #0f766e33; }
</style>
