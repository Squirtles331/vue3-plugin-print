---
description: 了解 Vue3 Plugin Print 怎样调用 vue-plugin-hiprint，在 Vue 3 里选择打印按钮、模板编辑组件或业务模板管理。
---

# 项目介绍

Vue3 Plugin Print 是 [vue-plugin-hiprint](https://github.com/CcSimple/vue-plugin-hiprint) 的 Vue 3 业务封装。**模板设计、排版、分页、渲染和打印都由上游插件提供。** 本项目提供 Vue 组件、字段绑定和模板发布流程。

## 从你的需求开始

| 想完成的任务 | 使用本包的哪个入口 | 后端需要提供什么 |
| --- | --- | --- |
| 在订单列表里加一个打印按钮 | [`printTemplate()`](/hiprint/print) | 已有模板和数据即可，也可按单号查询 |
| 让用户在页面里编辑和预览模板 | [`PrintTemplateStudio`](/hiprint/quick-start) | 本地使用无需接口，可[自行保存模板](/hiprint/storage) |
| 让多个部门各自维护和发布单据 | [`PrintBusinessStudio`](/hiprint/backend) | 场景、草稿、发布和正式单据共五个接口 |

三个入口共用 hiprint 的 `panels` 模板。可以先在[业务示例](/playground)里导出一份模板，再把它用到只带打印按钮的列表页。

## 一张销售订单如何打印

1. **业务系统提供数据。** 销售单 `SO20261214001` 的单号保存在 `documentNo`，商品行放在 `items` 数组中。设计时可以用脱敏的 `sample` 替代真实单据。
2. **Vue 组件连接页面和模板。** 在界面中把文本元素绑定到 `documentNo`，表格绑定到 `items`。需要发布流程时，组件把草稿交给后端保存。
3. **vue-plugin-hiprint 排版输出。** 正式打印时，前端将已发布模板和该订单的 `printData` 交给插件。插件按模板生成单据并调用浏览器打印。

修改字段值就能打印另一张订单。只有字段结构或版式需求发生变化时，才需要重新检查模板绑定。

![vue-plugin-hiprint 设计画布和本项目提供的业务工具栏，当前模板为销售订单](/business-studio.png)

## 两个包有什么关系

- **`vue-plugin-hiprint`** 是上游插件。它的 `PrintTemplate` 提供设计画布、原生模板、预览和打印能力。需要直接使用引擎时，请查看[上游用法](https://github.com/CcSimple/vue-plugin-hiprint#readme)。
- **`@squirtles331/vue3-plugin-print`** 是本文档介绍的 Vue 3 组件包。它封装插件初始化、工具栏、字段选择、模板存储事件和业务请求。本文档的组件、函数和 HTTP 路由都属于这层封装。

使用本包时，引入一次 `style.css` 即可。v2 将 `vue-plugin-hiprint@0.0.62` 和打印样式随构建产物分发，并在浏览器中按需加载引擎。无需再注册上游插件、添加 jQuery 脚本或手动引入 `print-lock.css`。

## 排查问题

| 现象 | 先检查 |
| --- | --- |
| 预览中单号或表格为空 | 对照[字段绑定](/hiprint/design)，核对 `options.field`、行数组和列名 |
| 编辑后的版式没有用于正式打印 | 检查[草稿和发布版本](/hiprint/backend)，确认后端返回已发布快照 |
| 本地预览正常，实际打印偏移 | 检查浏览器纸型、边距、缩放和打印机设置，见[打印设置](/hiprint/print) |
| 老模板缺少 `panels` | 先备份原文件，再按[旧版迁移](/hiprint/migration)重建 |

需要定位实现时，可以从[本包公开入口](https://github.com/Squirtles331/vue3-plugin-print/blob/master/src/index.ts)、[上游调用代码](https://github.com/Squirtles331/vue3-plugin-print/blob/master/src/printTemplate/hiprint.js)和[第三方声明](https://github.com/Squirtles331/vue3-plugin-print/blob/master/THIRD_PARTY_NOTICES.md)开始。
