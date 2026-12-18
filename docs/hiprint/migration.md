# 从 v1 升级

v2.0.0 将设计、预览和打印全部切换到 `vue-plugin-hiprint@0.0.62`。**v1 模板、导出文件、存储和组件接口都不能直接用于 v2。** 两代组件使用相同的包名和组件名，升级前请确认哪些业务仍在使用旧版。

## 仍需使用旧模板

请保留原项目的 1.x 依赖版本、源码和锁文件。若当初使用本地安装包或私有仓库，还需保留对应的安装包或访问方式，以便复现原环境。

在旧版环境里导出模板、保存脱敏的样例数据，留存一份校准后的打印结果。v2 包中没有旧版设计器或自动转换器。

## 在 v2 中重新接入

| 项目 | v1 | v2 |
| --- | --- | --- |
| 模板 | `TemplateDocument`，包含 `pages`、`pageSettings` | hiprint JSON，包含 `panels` 和各页的 `printElements` |
| 新建模板 | `createBlankTemplateDocument()` | `makeEmptyTemplate()` |
| 载入与读取 | `loadTemplate()`、带校验结果的 `getTemplate()` | `v-model:template`、返回 hiprint 模板的 `getTemplate()` |
| 数据 | `setRuntimeData()` 或单次 `print(data)` | `v-model:runtime-data`，或独立调用 `printTemplate(template, data)` |
| 保存 | `repository`、`storageNamespace` | `storage-key` 隔离本地模板，业务模式可用 `PrintBusinessStudio` 对接[五个接口](/hiprint/backend) |
| 初始化 | `whenReady()` | `@ready` 事件 |
| 错误与预检 | `printPolicy`、带错误码的事件 | 监听 `@error`，宿主负责业务数据检查 |

1. 在独立的升级分支里安装 v2，按[快速开始](/hiprint/quick-start)确认浏览器能正常预览。
2. 按原纸张尺寸和方向重建设计页。v2 纸张使用 mm，元素坐标使用 pt。重新绑定文本、条码和表格列。
3. 为新模板选用独立存储位置。后台可以按引擎和版本区分记录，保留原有模板及导出文件。
4. 使用相同的样例数据对照新旧输出，至少检查空明细、跨页明细、长文本、二维码、签字区域及打印机留白。
5. 确认业务系统能够保存、重新打开和打印新模板后，再切换正式入口。

已有 hiprint 原生模板的项目可以直接从[解析模板](/hiprint/api)开始。若模板依赖自定义元素或扩展字段，请用实际数据核对渲染结果。
