<script setup>
import {
  ElButton,
  ElDialog,
  ElEmpty,
  ElInput,
  ElSpace,
  ElText,
} from 'element-plus'
import { computed, shallowRef } from 'vue'
import { PRINT_TEMPLATE_EXAMPLES } from '../examples'
import { renderTemplateHtml } from '../hiprint'

const props = defineProps({ businessType: String })
defineEmits(['select'])
const visible = defineModel({ type: Boolean, default: false })
const search = shallowRef('')
function renderPreview(template, printData) {
  try {
    return renderTemplateHtml(template, printData)
  }
  catch (error) {
    console.error('[print-designer] 无法生成示例缩略图', error)
    return ''
  }
}
const previews = computed(() => {
  if (!visible.value)
    return []
  return PRINT_TEMPLATE_EXAMPLES.filter(
    example => !props.businessType || props.businessType === example.id,
  ).map((example) => {
    const { template, printData } = example.create()
    const paper = template.panels[0]
    const width = (paper.width * 96) / 25.4
    const height = (paper.height * 96) / 25.4
    const scale = Math.min(204 / width, 160 / height)
    return {
      ...example,
      html: renderPreview(template, printData),
      style: {
        width: `${width}px`,
        height: `${height}px`,
        transform: `scale(${scale})`,
      },
      frameStyle: {
        width: `${width * scale}px`,
        height: `${height * scale}px`,
      },
    }
  })
})
const examples = computed(() =>
  previews.value.filter(example => example.name.includes(search.value.trim())),
)
</script>

<template>
  <ElDialog
    v-model="visible"
    title="模板中心"
    width="min(1024px, calc(100vw - 32px))"
    append-to-body
    top="6vh"
    destroy-on-close
    @closed="search = ''"
  >
    <ElInput
      v-model="search"
      placeholder="搜索模板名称"
      aria-label="搜索模板名称"
      clearable
    />
    <div class="example-grid">
      <article
        v-for="example in examples"
        :key="example.id"
        class="example-card"
      >
        <button
          type="button"
          class="example-preview"
          :aria-label="`使用${example.name}`"
          @click="$emit('select', example.id)"
        >
          <span v-if="!example.html">暂无预览</span>
          <span v-else :style="example.frameStyle" class="example-frame">
            <!-- 仅渲染仓库内置的模板；不接收外部或用户 HTML。 -->
            <span
              class="example-paper"
              :style="example.style"
              v-html="example.html"
            />
          </span>
        </button>
        <div class="example-info">
          <h3>{{ example.name }}</h3>
          <ElSpace>
            <ElText type="info" size="small">
              {{ example.size }}
            </ElText>
            <ElButton
              type="primary"
              size="small"
              @click="$emit('select', example.id)"
            >
              使用模板
            </ElButton>
          </ElSpace>
        </div>
      </article>
    </div>
    <ElEmpty v-if="!examples.length" description="没有匹配模板" />
  </ElDialog>
</template>

<style scoped>
.example-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
  grid-auto-rows: max-content;
  gap: 12px;
  margin-top: 16px;
  max-height: calc(88dvh - 128px);
  overflow-y: auto;
}
.example-card {
  overflow: hidden;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
}
.example-preview {
  display: grid;
  place-items: center;
  overflow: hidden;
  width: 100%;
  height: 180px;
  border: 0;
  background: var(--el-fill-color-light);
  cursor: pointer;
}
.example-frame {
  display: block;
  position: relative;
  pointer-events: none;
}
.example-paper {
  display: block;
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: left top;
  background: #fff;
}
.example-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px;
}
.example-info h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}
</style>
