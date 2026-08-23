# 错误处理

<div class="docs-meta"><span>适合：生产集成</span><span>阅读：8 分钟</span><span>接口：error 事件</span></div>

所有可预期的集成失败都通过结构化 `error` 事件报告。生产系统应同时照顾操作员提示和开发日志。

## 监听错误

```vue
<script setup lang="ts">
import type { PrintTemplateStudioErrorPayload } from '@squirtles331/vue3-plugin-print'

function handleStudioError(payload: PrintTemplateStudioErrorPayload) {
  showOperatorMessage(payload.message)
  logger.error('print-template-studio', {
    code: payload.code,
    scope: payload.scope,
    issues: payload.issues,
  })
}
</script>

<template>
  <PrintTemplateStudio @error="handleStudioError" />
</template>
```

## 提示与日志分层

| 面向对象 | 建议内容 |
| --- | --- |
| 操作员 | `message`、需要修复的字段或元素、重试入口 |
| 开发日志 | `code`、`scope`、`issues.path`、`issues.elementId`、原始 cause |

不要只写 `console.error` 后让操作员面对无响应按钮，也不要把可能包含后端详情的 `cause` 原样显示在界面。

## 常见处理策略

- 模板或导入无效：阻止覆盖当前有效模板，提示重新选择文件；
- 仓储失败：保留未保存编辑状态，提供重试；
- 运行数据无效：提示业务页面刷新数据；
- 预检失败：引导到具体元素或字段，修复后重新预览；
- 图片、条码或二维码资源失败：检查地址、跨域、内容和编码格式。

<DocsDemo
  scenario="error-handling"
  title="预检错误处理"
  description="使用缺失字段的数据触发结构化错误，并在设计器上方显示操作员提示。"
  image="/manual/runtime-preview.png"
/>

错误码完整矩阵见[错误码参考](/api/errors)，面向操作员的处理步骤见[故障排查](/manual/troubleshooting)。
