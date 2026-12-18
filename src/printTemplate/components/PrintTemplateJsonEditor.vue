<script setup>
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { json } from '@codemirror/lang-json'
import { bracketMatching } from '@codemirror/language'
import {
  EditorView,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view'
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'

const props = defineProps({ label: { type: String, required: true } })
const text = defineModel({ type: String, required: true })
const host = useTemplateRef('host')
let editor

onMounted(() => {
  editor = new EditorView({
    parent: host.value,
    doc: text.value,
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      json(),
      bracketMatching(),
      history(),
      EditorView.lineWrapping,
      keymap.of([...defaultKeymap, ...historyKeymap]),
      EditorView.contentAttributes.of({
        'aria-label': props.label,
        'spellcheck': 'false',
      }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged)
          text.value = update.state.doc.toString()
      }),
    ],
  })
})

watch(text, (value) => {
  if (editor && value !== editor.state.doc.toString()) {
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: value },
    })
  }
})

onBeforeUnmount(() => editor?.destroy())
</script>

<template>
  <div ref="host" class="template-json-editor" />
</template>

<style scoped>
.template-json-editor :deep(.cm-editor) {
  height: min(450px, calc(80dvh - 136px));
  min-height: 120px;
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  overflow: hidden;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);
}
.template-json-editor :deep(.cm-editor.cm-focused) {
  outline: 1px solid var(--el-color-primary);
  outline-offset: -1px;
}
.template-json-editor :deep(.cm-gutters) {
  border-color: var(--el-border-color-light);
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
}
.template-json-editor :deep(.cm-activeLineGutter) {
  background: var(--el-color-primary-light-9);
}
</style>
