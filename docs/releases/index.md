# 更新日志

本页按项目源码版本整理变更。安装前请先确认项目依赖的版本，再选择对应的文档。

## v2

[**v2.0.0 · 基于 hiprint 的业务打印**](/releases/v2.0.0) 使用 `vue-plugin-hiprint` 设计、渲染和打印模板。Vue3 Plugin Print 提供 Vue 组件、业务字段绑定、草稿发布和正式单据查询。新接入可从[项目介绍](/hiprint/overview)或[快速开始](/hiprint/quick-start)读起。

**`2.0.0` 是仓库中的源码版本号。** [npm 版本列表](https://www.npmjs.com/package/@squirtles331/vue3-plugin-print?activeTab=versions)展示可安装的版本。在业务项目根目录运行以下命令，可依次查看已安装版本和当前 npm 源提供的版本。

```bash
npm ls @squirtles331/vue3-plugin-print
npm view @squirtles331/vue3-plugin-print versions --json
```

若当前 npm 源尚未提供 v2，可按[快速开始](/hiprint/quick-start)从源码打包安装。

## 历史版本

以下记录适用于旧版设计器。v2 已移除原设计器、旧模板仓储和配套演示。仍在使用 `pages` 模板的项目请保留旧版运行环境，备份模板与样例数据后再按[迁移指南](/hiprint/migration)升级。

| 版本 | 当时的主要变化 |
| --- | --- |
| [v1.0.0](/releases/v1.0.0) | 统一组件实例方法和仓储接口，完善表格分页与打印预检 |
| [v0.2.0](/releases/v0.2.0) | 增强数据绑定、打印预检、模板管理和打印隔离测试 |
| [v0.1.0](/releases/v0.1.0) | 提供可视化设计、JSON 模板交换、预览与浏览器打印 |
