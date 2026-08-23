<script setup lang="ts">
import { useData, useRoute, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed } from 'vue'
import DocsNotFound from './DocsNotFound.vue'

const { Layout } = DefaultTheme
const route = useRoute()
const { page } = useData()

const section = computed(() => {
  const path = route.path
  if (path.startsWith('/manual/'))
    return { name: '操作手册', href: '/manual/overview', tone: 'operator' }
  if (path.startsWith('/elements/'))
    return { name: '元素参考', href: '/elements/', tone: 'element' }
  if (path.startsWith('/api/'))
    return { name: 'API 参考', href: '/api/component', tone: 'api' }
  if (path.startsWith('/recipes/'))
    return { name: '场景示例', href: '/recipes/', tone: 'recipe' }
  if (path.startsWith('/resources/') || path.startsWith('/releases/'))
    return { name: '资源与版本', href: '/resources/faq', tone: 'resource' }
  if (path.startsWith('/guide/') || path.startsWith('/examples/'))
    return { name: '开发者指南', href: '/guide/introduction', tone: 'developer' }
  return null
})

const isDocumentPage = computed(() => route.path !== '/' && route.path !== '/404')
</script>

<template>
  <Layout>
    <template #nav-bar-title-after>
      <span class="docs-nav-package">@squirtles331/vue3-plugin-print</span>
    </template>

    <template #nav-screen-content-before>
      <div class="docs-mobile-package">
        <span>npm package</span>
        <code>@squirtles331/vue3-plugin-print</code>
      </div>
    </template>

    <template #sidebar-nav-before>
      <div v-if="section" class="docs-sidebar-intro" :class="`is-${section.tone}`">
        <span>当前手册</span>
        <strong>{{ section.name }}</strong>
        <a :href="withBase('/')">返回文档首页</a>
      </div>
    </template>

    <template #doc-before>
      <nav v-if="isDocumentPage && section" class="docs-breadcrumb" aria-label="面包屑">
        <a :href="withBase('/')">文档</a>
        <span aria-hidden="true">/</span>
        <a :href="withBase(section.href)">{{ section.name }}</a>
        <span aria-hidden="true">/</span>
        <strong>{{ page.title }}</strong>
      </nav>
    </template>

    <template #aside-outline-before>
      <div class="docs-outline-label">
        ON THIS PAGE
      </div>
    </template>

    <template #not-found>
      <DocsNotFound />
    </template>
  </Layout>
</template>
