<script setup>
import { FullScreen, Printer } from '@element-plus/icons-vue'
import { ElButton, ElDialog, ElEmpty, ElMessage } from 'element-plus'
import { shallowRef, useTemplateRef, watch, watchEffect } from 'vue'
import { printTemplate, renderTemplateHtml } from '../hiprint'

const props = defineProps({
  title: { type: String, default: '模板打印预览' },
  config: { type: Object, required: true },
  data: { type: Object, required: true },
})
const emit = defineEmits(['error'])
const visible = defineModel({ type: Boolean, required: true })
const fullscreen = shallowRef(false)
const paperHost = useTemplateRef('paperHost')
const stage = useTemplateRef('stage')
const pages = shallowRef([])
const currentPage = shallowRef(0)
const preview = shallowRef({ html: '', error: '' })
let thumbnailScrollTop
watchEffect(async (onCleanup) => {
  preview.value = { html: '', error: '' }
  if (!visible.value)
    return
  let active = true
  onCleanup(() => {
    active = false
  })
  try {
    const html = await renderTemplateHtml(props.config, props.data)
    if (active)
      preview.value = { html, error: '' }
  }
  catch (error) {
    if (!active)
      return
    emit('error', error)
    console.error('[print-designer] 无法生成预览', error)
    preview.value = { html: '', error: '无法生成预览，请检查模板和预览数据' }
  }
})

watch(
  [paperHost, preview],
  ([host, result]) => {
    if (!host) {
      pages.value = []
      return
    }
    // 使用与业务预览一致的 hiprint 输出。
    host.innerHTML = result.html
    currentPage.value = 0
    thumbnailScrollTop = undefined
    if (stage.value)
      stage.value.scrollTop = 0
    pages.value = [...host.querySelectorAll('.hiprint-printPaper')].map(
      (page) => {
        const thumbnail = page.cloneNode(true)
        thumbnail.removeAttribute('id')
        for (const child of thumbnail.querySelectorAll('[id]'))
          child.removeAttribute('id')
        return {
          node: page,
          thumbnail,
          width: page.offsetWidth,
          height: page.offsetHeight,
        }
      },
    )
  },
  { flush: 'post' },
)

function showPage(index) {
  const paper = pages.value[index]?.node
  if (!paper || !stage.value)
    return
  currentPage.value = index
  stage.value.scrollTo({
    top:
      stage.value.scrollTop
      + paper.getBoundingClientRect().top
      - stage.value.getBoundingClientRect().top
      - 16,
  })
  thumbnailScrollTop = stage.value.scrollTop
}

function syncCurrentPage() {
  const viewport = stage.value
  if (!viewport || viewport.scrollTop === thumbnailScrollTop)
    return
  thumbnailScrollTop = undefined
  if (viewport.scrollHeight <= viewport.clientHeight)
    return
  if (
    viewport.scrollTop > 0
    && viewport.scrollHeight - viewport.scrollTop <= viewport.clientHeight + 1
  ) {
    currentPage.value = pages.value.length - 1
    return
  }
  const top = viewport.getBoundingClientRect().top + 24
  const current = pages.value.findLastIndex(
    ({ node }) => node.getBoundingClientRect().top <= top,
  )
  currentPage.value = Math.max(0, current)
}

async function print() {
  try {
    await printTemplate(props.config, props.data)
  }
  catch (error) {
    emit('error', error)
    console.error('[print-designer] 打印失败', error)
    ElMessage.error('打印失败，请检查模板和预览数据')
  }
}
</script>

<template>
  <ElDialog
    v-model="visible"
    :title="title"
    width="min(1024px, calc(100vw - 24px))"
    top="6vh"
    append-to-body
    :fullscreen="fullscreen"
    destroy-on-close
    :close-on-click-modal="false"
    @closed="fullscreen = false"
  >
    <div class="preview-actions">
      <ElButton
        type="primary"
        size="small"
        :icon="Printer"
        :disabled="!preview.html"
        @click="print"
      >
        打印
      </ElButton>
      <ElButton
        size="small"
        :icon="FullScreen"
        @click="fullscreen = !fullscreen"
      >
        {{ fullscreen ? "退出全屏" : "全屏" }}
      </ElButton>
      <ElButton size="small" @click="visible = false">
        继续编辑
      </ElButton>
    </div>
    <div class="preview-layout" :class="{ fullscreen }">
      <div ref="stage" class="preview-stage" @scroll.passive="syncCurrentPage">
        <div v-if="preview.html" ref="paperHost" class="preview-paper" />
        <ElEmpty
          v-else
          :description="preview.error || '暂无可预览的内容'"
          :image-size="64"
        />
      </div>
      <nav v-if="pages.length" class="preview-pages" aria-label="预览页码">
        <button
          v-for="(page, index) in pages"
          :key="index"
          class="preview-page"
          type="button"
          :aria-current="index === currentPage ? 'page' : undefined"
          @click="showPage(index)"
        >
          <span
            :ref="(host) => host?.replaceChildren(page.thumbnail)"
            class="page-thumbnail"
            :style="{ zoom: Math.min(76 / page.width, 98 / page.height, 1) }"
            aria-hidden="true"
            inert
          />
          第 {{ index + 1 }} 页
        </button>
      </nav>
    </div>
  </ElDialog>
</template>

<style scoped>
.preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}
.preview-actions :deep(.el-button + .el-button) {
  margin: 0;
}
.preview-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  --preview-height: min(72dvh, calc(88dvh - 110px));
}
.preview-layout.fullscreen {
  --preview-height: calc(100dvh - 110px);
}
.preview-pages {
  max-height: var(--preview-height);
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}
.preview-page {
  display: grid;
  justify-items: center;
  gap: 5px;
  padding: 5px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-regular);
  font-size: 12px;
  cursor: pointer;
}
.preview-page[aria-current] {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.page-thumbnail {
  display: block;
  overflow: hidden;
  background: white;
  color: #111;
}
.preview-stage {
  box-sizing: border-box;
  max-height: var(--preview-height);
  min-height: 160px;
  padding: 16px 20px;
  overflow: auto;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  background: var(--el-fill-color);
}
.preview-paper {
  width: max-content;
  margin-inline: auto;
  color: #111;
}
.preview-paper :deep(.hiprint-printPaper) {
  background: #fff;
  box-shadow: 0 3px 14px rgb(12 36 74 / 16%);
  margin-bottom: 12px;
}
</style>
