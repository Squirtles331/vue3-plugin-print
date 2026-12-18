---
description: 识别 v1 模板，保留旧版打印环境，迁移 Vue 组件调用，并用同一张订单验证 hiprint 模板输出。
---

# 旧版迁移

Vue3 Plugin Print v2 采用 `vue-plugin-hiprint@0.0.62` 提供的设计、渲染和打印能力。包名和部分组件名沿用旧版，但模板格式、存储和组件接口已经改变。**v1 模板需要重新设计。** v2 包中没有旧版入口或自动转换工具。

## 从 v1 升级

先从原系统导出一张模板，查看 JSON 顶层字段，再决定处理方式。

| 看到的结构 | 处理方式 |
| --- | --- |
| `pages`、`pageSettings` | 属于 v1 的 `TemplateDocument`。保留原文件，在 v2 重新排版并绑定字段 |
| `panels`，每页有 `printElements` | 属于 hiprint 模板结构。对可信文件先用 [`parseTemplateFile`](/hiprint/api) 解析，再核对自定义元素、格式化函数和实际输出 |

两种格式的纸张设置、元素定义和数据绑定方式不同。把 `pages` 改名为 `panels` 无法完成迁移。

## 仍需使用旧模板

保留原项目源码、依赖版本和锁文件。若通过本地安装包或私有仓库安装，还要保留安装包或对应的访问方式，让尚未迁移的单据继续走原打印流程。

对每种单据，先从旧系统导出模板，保存脱敏后的打印数据，再用这份数据生成 PDF 或纸质样张。为 v2 分配新的 `storage-key` 或独立的后台记录，避免覆盖原模板。

## 在 v2 中重新接入

按[快速开始](/hiprint/quick-start)安装并预览销售订单，再按下表替换原项目调用。

| 用途 | v1 | v2 |
| --- | --- | --- |
| 新建 | `createBlankTemplateDocument()` | `makeEmptyTemplate()` |
| 载入与读取 | `loadTemplate()`，`getTemplate()` 返回带校验结果的对象 | 用 `v-model:template` 载入，`getTemplate()` 直接返回 `HiprintTemplate` |
| 传入数据 | `setRuntimeData()` | `v-model:runtime-data` |
| 单次打印 | `print(data)` | [`printTemplate(template, data)`](/hiprint/print) |
| 保存 | `repository`、`storageNamespace` | 本地用 `storage-key`，业务系统可用 [`PrintBusinessStudio` 对接接口](/hiprint/backend) |
| 初始化 | `whenReady()` | 监听 `@ready` |
| 错误处理 | `printPolicy`、带错误码的事件 | `@error` 接收 `Error`，业务系统负责校验单据数据 |

### 用同一张订单核对新旧输出

1. 按原纸张尺寸和方向[重新设计模板](/hiprint/design)。纸张尺寸使用 mm，元素坐标使用 pt。重新绑定订单编号、二维码和明细列。
2. 用同一份脱敏数据分别打印新旧模板。以销售订单 `SO20261214001` 为例，核对二维码、两行商品和价税合计 `1130.00` 元。
3. 再试空明细、跨页明细和较长的客户名称。在目标打印机上核对分页、签章区和纸张留白。
4. 保存并重新打开新模板，确认输出一致，再逐类切换正式打印入口。需要回退时，用保留的旧版环境和原模板恢复打印。
