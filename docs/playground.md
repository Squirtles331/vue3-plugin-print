# 在线演练场

<script setup>
import { withBase } from 'vitepress'

const demoUrl = import.meta.env.DEV ? 'http://localhost:5174/' : withBase('/demo/')
</script>

## 本地设计

<a :href="demoUrl" target="_blank" rel="noopener noreferrer">打开本地设计器 ↗</a>

在 **基础 → 编辑打印数据** 中修改 `documentNo`，点击 **预览** 核对新单号。也可从 **模板中心** 选择其他单据，尝试拖动元素、绑定字段和导出 JSON。详细操作见[设计与打印](/hiprint/design)。

## 10 个业务场景

点击单据名称进入对应的业务设计器。也可以从本地设计器顶部的 **业务场景** 进入，在下拉框中切换单据。

| 分类 | 打开演示 | 场景编码 | 示例单号 |
| --- | --- | --- | --- |
| 销售 | <a :href="demoUrl + '?scenario=ERP_SALES_ORDER'" target="_blank" rel="noopener noreferrer">销售订单 ↗</a> | `ERP_SALES_ORDER` | `SO20261214001` |
| 销售 | <a :href="demoUrl + '?scenario=ERP_SALES_RETURN'" target="_blank" rel="noopener noreferrer">销售退货单 ↗</a> | `ERP_SALES_RETURN` | `SR20261217001` |
| 采购 | <a :href="demoUrl + '?scenario=ERP_PURCHASE_ORDER'" target="_blank" rel="noopener noreferrer">采购订单 ↗</a> | `ERP_PURCHASE_ORDER` | `PO20261214001` |
| 采购 | <a :href="demoUrl + '?scenario=ERP_PURCHASE_RETURN'" target="_blank" rel="noopener noreferrer">采购退货单 ↗</a> | `ERP_PURCHASE_RETURN` | `PR20261217001` |
| OA | <a :href="demoUrl + '?scenario=OA_PETTY_CASH_EXPENSE'" target="_blank" rel="noopener noreferrer">备用金报销单 ↗</a> | `OA_PETTY_CASH_EXPENSE` | `BX20261214001` |
| OA | <a :href="demoUrl + '?scenario=OA_LEAVE_REQUEST'" target="_blank" rel="noopener noreferrer">请假申请单 ↗</a> | `OA_LEAVE_REQUEST` | `QJ20261215001` |
| 仓库 | <a :href="demoUrl + '?scenario=WMS_INBOUND'" target="_blank" rel="noopener noreferrer">仓库入库单 ↗</a> | `WMS_INBOUND` | `RK20261215001` |
| 仓库 | <a :href="demoUrl + '?scenario=WMS_OUTBOUND'" target="_blank" rel="noopener noreferrer">仓库出库单 ↗</a> | `WMS_OUTBOUND` | `CK20261216001` |
| 生产 | <a :href="demoUrl + '?scenario=MES_WORK_ORDER'" target="_blank" rel="noopener noreferrer">生产工单 ↗</a> | `MES_WORK_ORDER` | `MO20261214001` |
| 生产 | <a :href="demoUrl + '?scenario=MES_MATERIAL_PICK'" target="_blank" rel="noopener noreferrer">生产领料单 ↗</a> | `MES_MATERIAL_PICK` | `LL20261215001` |

1. 在表格或标题上调整版式，点击 **预览** 检查修改。
2. 选择 **保存 → 保存草稿**，再点击 **正式单据预览**。确认正式版本仍然使用原版式。
3. 点击 **发布草稿** 并确认，重新打开正式单据预览，检查新版式和正式版本号。

看到 **Mock** 标记时，界面使用脱敏示例数据。开发环境通过 HTTP 请求内存接口，服务重启后恢复初始版本。静态演示通常把修改按场景保存在当前浏览器中。请勿输入真实客户信息或导入不可信的模板。

## 在本地体验

运行 `npm run dev` 后，可打开 [销售订单业务设计器](http://127.0.0.1:5173/?scenario=ERP_SALES_ORDER)。若开发服务器分配了其他端口，请使用终端显示的地址并保留查询参数。

运行 `npm run docs:dev` 时，文档站和设计器分别使用 5173 和 5174 端口。接入自己的服务前请查看[五个接口与 OpenAPI 文件](/hiprint/backend)。
