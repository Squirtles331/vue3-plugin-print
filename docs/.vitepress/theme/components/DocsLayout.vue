<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed } from 'vue'
import DocsNotFound from './DocsNotFound.vue'

const { Layout } = DefaultTheme
const { page } = useData()

const section = computed(() => {
  if (page.value.relativePath.startsWith('hiprint/'))
    return { name: 'hiprint 设计器', href: '/hiprint/quick-start' }
  if (page.value.relativePath.startsWith('releases/'))
    return { name: '更新日志', href: '/releases/' }
  return null
})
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
      <div v-if="section" class="docs-sidebar-intro">
        <span>Vue 3</span>
        <strong>{{ section.name }}</strong>
        <a :href="withBase('/')">返回文档首页</a>
      </div>
    </template>

    <template #doc-before>
      <nav v-if="section" class="docs-breadcrumb" aria-label="面包屑">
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
