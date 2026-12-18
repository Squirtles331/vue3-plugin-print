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
    <p>文档路径已随 v2 更新。若你是从旧版链接来到这里，请查看升级指南。</p>
    <div class="docs-not-found__actions">
      <a class="is-primary" :href="withBase('/')">返回文档首页</a>
      <a :href="withBase('/hiprint/quick-start')">5 分钟快速开始</a>
    </div>
    <div class="docs-not-found__links">
      <a :href="withBase('/hiprint/design')"><strong>操作手册</strong><span>设计、绑定、预览和打印</span></a>
      <a :href="withBase('/hiprint/migration')"><strong>升级指南</strong><span>旧模板与兼容入口</span></a>
      <a :href="withBase('/hiprint/api')"><strong>API 参考</strong><span>Props、Events 与实例方法</span></a>
    </div>
  </main>
</template>
