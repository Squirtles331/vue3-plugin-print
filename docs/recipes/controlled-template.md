# 场景：受控模板

<div class="docs-meta"><span>适合：高级集成</span><span>状态：宿主控制</span><span>事件：update:template</span></div>

## 目标

宿主应用持有模板状态，设计器的每次变更通过 `v-model:template` 同步回宿主。

## 运行示例

<DocsDemo scenario="controlled-template" title="受控模板" description="编辑模板后由 Vue ref 接收最新完整文档。" image="/manual/designer-overview.png" :height="760" />

## 完整代码

<<< ../../examples/docs/ControlledTemplateExample.vue

## 使用原则

- 宿主需要外部撤销、跨组件同步或自定义保存时再使用；
- 模板对象可能较大，不要在 watcher 中重复序列化或向接口高频保存；
- `template-change` 表示设计器变化，不代表操作员已经点击保存；
- 外部加载新模板前处理当前未保存修改。

完整说明见[受控模板指南](/guide/controlled-template)和[组件 API](/api/component)。
