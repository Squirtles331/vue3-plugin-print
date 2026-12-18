# Changelog

本项目遵循语义化版本。重大不兼容变更、功能、修复和安全更新会记录在此。

## [Unreleased]

## [2.0.0] - 2026-12-18

- 默认设计器、模板预览和浏览器打印改用 vue-plugin-hiprint 0.0.62，保存原生 `panels` JSON。移除原有设计器和文档演示模块，旧模板需按[迁移指南](docs/hiprint/migration.md)重建。
- 增加 `PrintBusinessStudio` 和 `createPrintApi`，支持版本冲突检测、草稿保存、发布及按单号读取正式版。
- 增加采购、销售、OA、仓库和生产共 10 个场景，以及 HTTP 和浏览器 Mock、OpenAPI 契约和前后端指南。
- `PrintTemplateStudio` 支持本地模板、导入导出、字段绑定、预览、打印和宿主保存回调。只接受可信模板及数据，见[安全策略](SECURITY.md)。

## [1.0.0]

### Breaking Changes

- 模板持久化与运行时输入已固定为 `TemplateDocument v2`（`schemaVersion: 2`）。v1 模板及已移除的字段别名会被拒绝；包不再提供自动迁移或兼容层，升级前请在业务侧完成模板转换或重新创建模板。

### Changed

- 表格运行时分页与摘要统计得到完善；属性面板、多选提示以及撤销/重做交互同步优化。
- 源码、测试、构建脚本与 VitePress 配置迁移至严格 TypeScript 工具链，启用严格模板类型检查与更严格的 ESLint 规则。
- Vite 开发与构建配置加入 Vue、Pinia API 自动导入，并生成 `auto-imports.d.ts` 供类型检查使用；此变更不影响 npm 包的公开 API。

## [0.2.0] - 2026-08-11

### Added

- 独立 Vue 3 浏览器打印模板设计器，包含十类元素、属性编辑、JSON 数据绑定和运行时预览/打印。
- `TemplateDocument v1`、本地模板库、导入导出、起始模板和元素预设。
- 本地模板删除与清空操作、GitHub Pages 构建支持、CI、浏览器打印隔离回归测试和发布验收文档。
- 严格打印预检、运行时数据路径绑定、问题定位、模板纸张 CSS、资源就绪等待和多页表格的受控元素重复。
- 打包消费者入口验证与发布标签—包版本一致性校验，避免错误标签发布错误 tarball。

### Changed

- 打印默认会阻止缺失绑定、越过模板安全区、空条码/二维码和不可加载图片。需要保留旧模板不完整输出的调用方可显式设置 `printPolicy: { allowIncomplete: true }`，但该选项不应作为长期替代修复的方案。
- 纸张尺寸以模板毫米值写入打印 CSS；模板边距现在作为安全区进行预检。实际打印机的物理不可打印边距仍须在设备验收中校准。
- 多页表格仅重复显式标记 `repeatPerPage` 的元素，且不再为已无数据的表格生成空后续片段。

### Security

- 升级 `nanoid` 至 3.3.18、`postcss` 至 8.5.26，修复审计发现的间接依赖问题。

### Deferred

- PDF/图片导出、静默/云打印、设备级打印控制、服务端渲染、协作、npm 组件包和 Web Component。
