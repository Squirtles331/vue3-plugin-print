# 贡献指南

开发基线为 `master`。建议使用 Node.js 24.15+。执行 `npm ci` 安装锁定依赖，再用 `npm run dev` 启动本地应用和 HTTP Mock。文档站使用 `npm run docs:dev`。

## 修改设计器

- `src/printTemplate` 封装 vue-plugin-hiprint 的原生面板、元素、编辑会话、预览和浏览器打印。优先复用引擎的能力。模板持久化采用 hiprint JSON。
- `src/business` 实现业务请求、草稿版本和正式单据预览。`src/index.ts` 定义公开组件和函数。Vue 使用组合式 API 和显式导入。
- 修改接口时同步更新 `demo/mock.ts`、[接口定义](docs/public/print-api.yaml)、前后端文档和测试。添加演示单据时提供脱敏的字段、数据和模板，并在 `demo/scenarios.ts` 登记。
- 引擎升级时核对选择、表格编辑、历史、销毁和打印样式。上游包内的旧版 jsPDF 通过根项目覆盖规则替换，库构建将 hiprint 打入异步模块。请用独立的安装测试检查下游依赖版本。

## 验证

运行 `npm run verify`，确认 lint、类型、单元测试、Pages、库构建、打包、消费端安装与生产依赖审计通过。随后运行 `npm run test:browser`。浏览器测试使用本机 Chrome 或 Playwright Chromium，缺少浏览器时可先运行 `npx playwright install chromium`。

打印变化需要核对纸张大小、表格分页、条码和实际打印结果。自动化测试拦截打印调用，不能替代打印机验收。提交时注明影响范围、复现步骤、验证结果及限制。涉及界面时附本项目脱敏截图。请勿提交访问凭据、实际业务记录或无授权素材。

安全问题请遵循[安全策略](SECURITY.md)。

## 发布到 npm

维护者在 `master` 上确认工作区干净、更新记录已提交，并用 `git remote -v` 核对远端。以下补丁版本示例中，`github` 指向 GitHub，`origin` 指向 Gitee。

```bash
npm version patch
git push github master --follow-tags
git push origin master --follow-tags
```

只有推送到 GitHub 的 `v*` 标签会触发 [npm 发布工作流](.github/workflows/publish-npm.yml)。标签必须与 `package.json` 的版本完全一致，例如版本 `2.0.1` 对应 `v2.0.1`。普通分支推送不会发布。

验证任务运行 `npm run verify`，保留通过独立安装测试的安装包。发布任务校验下载内容后，通过 [npm 可信发布](https://docs.npmjs.com/trusted-publishers/) 获取短期凭据，上传原包并生成来源证明。授权绑定到 `Squirtles331/vue3-plugin-print` 的 `publish-npm.yml`。仓库迁移或工作流改名时需要同步更新 npm 端的绑定。

发布后用 `npm view @squirtles331/vue3-plugin-print dist-tags --registry=https://registry.npmjs.org` 确认 `latest`。npm 处理新版本可能需要几分钟。
