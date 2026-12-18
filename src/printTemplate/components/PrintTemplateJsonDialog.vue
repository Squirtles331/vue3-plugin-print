<script setup>
import { CopyDocument, Delete, FullScreen } from '@element-plus/icons-vue'
import { ElButton, ElDialog, ElMessage, ElSpace } from 'element-plus'
import { computed, shallowRef } from 'vue'
import { parseTemplateFile } from '../templateFile'
import PrintTemplateJsonEditor from './PrintTemplateJsonEditor.vue'

const props = defineProps({
  applyTemplate: { type: Function, required: true },
})
const emit = defineEmits(['apply-data'])
const visible = shallowRef(false)
const fullscreen = shallowRef(false)
const mode = shallowRef('template')
const draft = shallowRef('')
const title = computed(() =>
  mode.value === 'template' ? '编辑模板 JSON' : '预览数据',
)

function open(kind, value) {
  mode.value = kind
  draft.value = JSON.stringify(value, null, 2)
  visible.value = true
}

async function apply() {
  try {
    if (mode.value === 'template') {
      if (await props.applyTemplate(parseTemplateFile(draft.value))) {
        visible.value = false
      }
      return
    }
    const data = JSON.parse(draft.value)
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('预览数据必须是 JSON 对象')
    }
    emit('apply-data', data)
    visible.value = false
  }
  catch (error) {
    ElMessage.error(
      error instanceof SyntaxError ? '请输入有效的 JSON' : error.message,
    )
  }
}

async function copyDraft() {
  try {
    await navigator.clipboard.writeText(draft.value)
    ElMessage.success('已复制 JSON')
  }
  catch {
    ElMessage.error('复制失败，请在编辑区手动复制')
  }
}

defineExpose({ open })
</script>

<template>
  <ElDialog
    v-model="visible"
    :title="title"
    :fullscreen="fullscreen"
    append-to-body
    top="6vh"
    :close-on-click-modal="false"
    width="min(1120px, calc(100vw - 24px))"
    destroy-on-close
    @closed="fullscreen = false"
  >
    <p class="json-trust-tip">
      仅粘贴可信来源的模板和数据。hiprint 渲染时可能执行模板脚本或嵌入的 HTML。
    </p>
    <PrintTemplateJsonEditor
      v-if="visible"
      :key="mode"
      v-model="draft"
      :class="{ 'fullscreen-editor': fullscreen }"
      :label="title"
    />
    <template #footer>
      <div class="json-dialog-actions">
        <ElSpace wrap>
          <ElButton :icon="Delete" :disabled="!draft" @click="draft = ''">
            清空
          </ElButton>
          <ElButton :icon="CopyDocument" :disabled="!draft" @click="copyDraft">
            复制
          </ElButton>
          <ElButton :icon="FullScreen" @click="fullscreen = !fullscreen">
            {{ fullscreen ? "退出全屏" : "全屏" }}
          </ElButton>
        </ElSpace>
        <ElSpace>
          <ElButton @click="visible = false">
            取消
          </ElButton>
          <ElButton type="primary" @click="apply">
            应用
          </ElButton>
        </ElSpace>
      </div>
    </template>
  </ElDialog>
</template>

<style scoped>
.json-trust-tip {
  margin: 0 0 10px;
  color: var(--el-text-color-regular);
  font-size: 13px;
}
.fullscreen-editor :deep(.cm-editor) {
  height: calc(100dvh - 200px);
}
.json-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
}
</style>
