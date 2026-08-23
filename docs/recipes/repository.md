# 场景：仓储与多租户

<div class="docs-meta"><span>适合：SaaS/多组织系统</span><span>接口：TemplateRepository</span><span>切换：Vue key</span></div>

## 目标

向设计器注入业务仓储，并确保不同租户的模板、元素预设和测试数据草稿不会混用。

## 运行示例

<DocsDemo scenario="repository" title="内存仓储示例" description="用最小 TemplateRepository 实现打开、保存和删除。" image="/manual/starter-template.png" :height="760" />

## 组件代码

<<< ../../examples/docs/RepositoryExample.vue

演示仓储只存在于当前页面内存。正式系统可使用内置 REST 适配器或实现相同契约。

## 租户切换代码

```vue
<PrintTemplateStudio
  :key="tenantId"
  :repository="tenantRepository"
  :storage-namespace="tenantId"
/>
```

后端仍须执行租户权限校验。`storageNamespace` 只是浏览器侧隔离标识，不是安全边界，也不是模板 ID。

完整契约见[仓储接口](/api/repository)。
