# 场景：预检错误处理

<div class="docs-meta"><span>适合：生产接入</span><span>错误：结构化事件</span><span>目标：可理解、可修复</span></div>

## 目标

使用缺失追踪编号和接收人的数据触发预检问题，把简洁提示显示给操作员，同时保留结构化日志字段。

## 运行示例

<DocsDemo scenario="error-handling" title="预检错误处理" description="缺失业务字段时显示 error.code 和可操作的 message。" image="/manual/runtime-preview.png" :height="760" />

## 完整代码

<<< ../../examples/docs/ErrorHandlingExample.vue

## 生产处理建议

```ts
function handleStudioError(payload: PrintTemplateStudioErrorPayload) {
  toast.error(payload.message)
  monitoring.capture('print-template-studio', {
    code: payload.code,
    scope: payload.scope,
    issues: payload.issues,
  })
}
```

- `message` 面向操作员；
- `code` 和 `scope` 用于聚合监控；
- `issues.path` 定位模板或数据路径；
- `cause` 只写入受保护的开发日志，不直接显示。

完整矩阵见[错误码](/api/errors)。
