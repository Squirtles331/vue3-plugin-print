---
description: 试用十种业务单据。对照真实 hiprint 模板、脱敏样例和 Mock 接口，了解字段绑定及发布流程。
---

<script setup>
import { withBase } from 'vitepress'

const demoUrl = import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/')
</script>

# 业务示例

打开任一单据即可试用。示例使用 `vue-plugin-hiprint` 设计和渲染模板，由本项目的 Vue 组件和 Mock 接口提供业务字段、草稿与已发布版本。

## 本地设计

<a :href="demoUrl" target="_blank" rel="noopener noreferrer">打开本地设计器 ↗</a>，在 **数据 → 编辑打印数据** 中修改 `customerName`，点 **预览** 查看效果。通过 **导入导出 → 导出模板** 取得原生 hiprint JSON。接下来可以[把这张单据放进 Vue 页面](/hiprint/quick-start)或[直接打印](/hiprint/print)。

## 10 个业务场景

左侧链接打开业务示例，场景编码链接到源码目录。每个目录中都有字段字典 `fields.json`、脱敏数据 `sample.json` 和可编辑的 `template.json`。

### 销售

查看订单金额和税额。退货单的明细行还包含退货原因。

| 试用单据 | 场景编码与源码 | 示例单号 |
| --- | --- | --- |
| <a :href="demoUrl + '?scenario=ERP_SALES_ORDER'" target="_blank" rel="noopener noreferrer">销售订单 ↗</a> | [ERP_SALES_ORDER](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/ERP_SALES_ORDER) | SO20261214001 |
| <a :href="demoUrl + '?scenario=ERP_SALES_RETURN'" target="_blank" rel="noopener noreferrer">销售退货单 ↗</a> | [ERP_SALES_RETURN](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/ERP_SALES_RETURN) | SR20261217001 |

### 采购

比较采购数量、未税单价和税额，检查采购退货明细中的原因。

| 试用单据 | 场景编码与源码 | 示例单号 |
| --- | --- | --- |
| <a :href="demoUrl + '?scenario=ERP_PURCHASE_ORDER'" target="_blank" rel="noopener noreferrer">采购订单 ↗</a> | [ERP_PURCHASE_ORDER](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/ERP_PURCHASE_ORDER) | PO20261214001 |
| <a :href="demoUrl + '?scenario=ERP_PURCHASE_RETURN'" target="_blank" rel="noopener noreferrer">采购退货单 ↗</a> | [ERP_PURCHASE_RETURN](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/ERP_PURCHASE_RETURN) | PR20261217001 |

### OA

报销单把费用明细和审批记录分开打印，请假申请单用两张表分别展示请假时段和审批意见。

| 试用单据 | 场景编码与源码 | 示例单号 |
| --- | --- | --- |
| <a :href="demoUrl + '?scenario=OA_PETTY_CASH_EXPENSE'" target="_blank" rel="noopener noreferrer">备用金报销单 ↗</a> | [OA_PETTY_CASH_EXPENSE](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/OA_PETTY_CASH_EXPENSE) | BX20261214001 |
| <a :href="demoUrl + '?scenario=OA_LEAVE_REQUEST'" target="_blank" rel="noopener noreferrer">请假申请单 ↗</a> | [OA_LEAVE_REQUEST](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/OA_LEAVE_REQUEST) | QJ20261215001 |

### 仓库

按批次和库位检查物料，将计划数量与实际出入库数量逐行对照。

| 试用单据 | 场景编码与源码 | 示例单号 |
| --- | --- | --- |
| <a :href="demoUrl + '?scenario=WMS_INBOUND'" target="_blank" rel="noopener noreferrer">仓库入库单 ↗</a> | [WMS_INBOUND](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/WMS_INBOUND) | RK20261215001 |
| <a :href="demoUrl + '?scenario=WMS_OUTBOUND'" target="_blank" rel="noopener noreferrer">仓库出库单 ↗</a> | [WMS_OUTBOUND](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/WMS_OUTBOUND) | CK20261216001 |

### 生产

工单分别列出工序和物料。领料单关联工单号，可对照申请数量和实发数量。

| 试用单据 | 场景编码与源码 | 示例单号 |
| --- | --- | --- |
| <a :href="demoUrl + '?scenario=MES_WORK_ORDER'" target="_blank" rel="noopener noreferrer">生产工单 ↗</a> | [MES_WORK_ORDER](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/MES_WORK_ORDER) | MO20261214001 |
| <a :href="demoUrl + '?scenario=MES_MATERIAL_PICK'" target="_blank" rel="noopener noreferrer">生产领料单 ↗</a> | [MES_MATERIAL_PICK](https://github.com/Squirtles331/vue3-plugin-print/tree/master/src/printTemplate/contract/MES_MATERIAL_PICK) | LL20261215001 |

### 试一次保存和发布

1. 在销售订单中移动标题，点 **预览**，核对单号 `SO20261214001` 和两行商品。
2. 点击 **保存草稿**。再点 **正式单据预览**，此时仍可看到发布前的标题位置。
3. 点击 **发布草稿 → 确认发布**。再次打开正式单据预览，标题位置和发布版本号都应更新。

::: tip Mock 数据保存在哪里
线上示例使用浏览器中的 Mock，默认按场景保存到当前浏览器的 `localStorage`。本地开发服务器使用内存中的 HTTP Mock，重启后恢复初始数据。请使用脱敏数据和可信模板。
:::

## 在本地体验

在仓库执行 `npm ci` 和 `npm run dev`，打开[本地销售订单](http://127.0.0.1:5173/?scenario=ERP_SALES_ORDER)。端口以终端输出为准。想查看 HTTP 消息，可以在浏览器的网络面板中过滤 `/api/print`。

要同时开发文档和演示，请运行 `npm run docs:dev`。文档默认使用 5173 端口，演示使用 5174 端口。准备好真实服务后，按[业务接口指南](/hiprint/backend)切换服务地址。
