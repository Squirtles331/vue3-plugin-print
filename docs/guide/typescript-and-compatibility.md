# TypeScript 与兼容性

<div class="docs-meta"><span>适合：工程负责人</span><span>阅读：7 分钟</span><span>配置：strict 友好</span></div>

包根入口提供组件、实例、模板、仓储、错误和打印策略类型。示例均使用 Vue 3 Composition API 与 TypeScript。

## 推荐类型导入

```ts
import type {
  PrintTemplateStudioErrorPayload,
  PrintTemplateStudioInstance,
  TemplateDocument,
  TemplateRepository,
} from '@squirtles331/vue3-plugin-print'
```

类型使用 `import type`，运行时值使用普通 `import`，兼容 `verbatimModuleSyntax`。

## 构建工具

主要验证路径是 Vue 3 + Vite。包同时提供 ESM、CommonJS 和类型声明，并通过 `exports` 暴露根入口与 `style.css`。

使用较旧的 Webpack 或 Vue CLI 时，需要确保工具支持 `package.json#exports`、现代 JavaScript 和 Vue 3.5。当前文档不承诺 Vue 2、Webpack 4 或旧浏览器兼容。

## 客户端挂载

组件依赖 DOM、`localStorage`、图片加载和 `window.print()`。Nuxt 等环境只能在客户端渲染该组件；当前版本不提供 SSR 安全的空壳入口。

## 浏览器与打印机

- 开发和发布前至少验证当前桌面版 Chrome、Edge；
- 使用实际纸张尺寸、驱动和目标打印机校准；
- 浏览器缩放使用 100% 或“实际大小”；
- 关闭浏览器页眉页脚，按模板需要开启背景图形。

## 发布前检查

1. 使用真实生产字段形状验证绑定，但不要把真实敏感数据写进模板或测试夹具。
2. 覆盖图片失败、空条码、长表格跨页和仓储冲突。
3. 使用打包后的 npm 产物构建一个最小消费者项目。
4. 在目标浏览器和打印机执行纸面验收。

更多限制见[升级与兼容](/resources/compatibility)。
