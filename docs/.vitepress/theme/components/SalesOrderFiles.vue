<script setup lang="ts">
import fields from '../../../../src/printTemplate/contract/ERP_SALES_ORDER/fields.json?url'
import sample from '../../../../src/printTemplate/contract/ERP_SALES_ORDER/sample.json?url'
import template from '../../../../src/printTemplate/contract/ERP_SALES_ORDER/template.json?url'

defineProps<{ includeFields?: boolean }>()
</script>

<template>
  <div class="files" role="group" aria-label="下载销售订单示例">
    <a :href="template" download="template.json">下载模板 template.json</a>
    <a :href="sample" download="sample.json">下载数据 sample.json</a>
    <a v-if="includeFields" :href="fields" download="fields.json">下载字段 fields.json</a>
  </div>
</template>

<style scoped>
.files { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0; }
.files a { padding: 10px 14px; background: var(--vp-c-brand-soft); border-radius: 8px; text-decoration: none; font-size: 14px; }
.files a:hover { text-decoration: underline; }
</style>
