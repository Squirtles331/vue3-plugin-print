<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <main class="docs-not-found">
    <div class="docs-not-found__code">
      404
    </div>
    <p class="docs-not-found__eyebrow">
      PAGE NOT FOUND
    </p>
    <h1>没有找到这个文档页面</h1>
    <p>链接可能已经拼写错误。公开手册路由仍然保留，你也可以从下面的常用入口继续。</p>
    <div class="docs-not-found__actions">
      <a class="is-primary" :href="withBase('/')">返回文档首页</a>
      <a :href="withBase('/guide/quick-start')">5 分钟快速开始</a>
    </div>
    <div class="docs-not-found__links">
      <a :href="withBase('/manual/overview')"><strong>操作手册</strong><span>设计、绑定、预览和打印</span></a>
      <a :href="withBase('/elements/')"><strong>元素参考</strong><span>10 种设计元素及属性</span></a>
      <a :href="withBase('/api/component')"><strong>API 参考</strong><span>Props、Events 与实例方法</span></a>
    </div>
  </main>
</template>
