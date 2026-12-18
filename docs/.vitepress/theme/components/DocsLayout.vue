<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import DocsNotFound from './DocsNotFound.vue'

const { Layout } = DefaultTheme
const { page } = useData()
</script>

<template>
  <Layout>
    <template #sidebar-nav-before>
      <a class="docs-upstream" href="https://github.com/CcSimple/vue-plugin-hiprint" target="_blank" rel="noopener noreferrer">
        基于 <strong>vue-plugin-hiprint</strong> <span aria-hidden="true">↗</span>
      </a>
    </template>

    <template #doc-before>
      <nav v-if="page.relativePath.startsWith('hiprint/')" class="docs-breadcrumb" aria-label="面包屑">
        <a :href="withBase('/')">文档首页</a>
        <span aria-hidden="true">/</span>
        <strong>{{ page.title }}</strong>
      </nav>
    </template>

    <template #not-found>
      <DocsNotFound />
    </template>
  </Layout>
</template>
