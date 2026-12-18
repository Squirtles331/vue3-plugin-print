# 快速开始

v2 使用 `vue-plugin-hiprint@0.0.62` 编辑、预览和打印 hiprint 原生模板。已有旧版模板的项目，请先阅读[从 v1 升级](/hiprint/migration)。

需要嵌入编辑器、导入模板或在本地试印时使用 `PrintTemplateStudio`。需要按单据类型加载草稿、发布模板并打印已发布版本时，使用 [`PrintBusinessStudio`](/hiprint/backend)。两者都从同一个包导入。

## 安装

使用 Node.js 20+ 和 Vue `^3.5.13`。建议在桌面版 Chrome 或 Edge 上设计和试印。

在项目的 npm 源已有 v2 时，可以直接安装。

```bash
npm install @squirtles331/vue3-plugin-print@^2.0.0
```

要体验仓库中的最新代码，可从 [GitHub](https://github.com/Squirtles331/vue3-plugin-print) 或 [Gitee](https://gitee.com/songtonngxue/vue3-plugin-print) 获取源码，在仓库根目录运行 `npm ci` 和 `npm run dev`。要把这一版装进自己的 Vue 项目，可在仓库根目录执行以下命令。

```bash
npm run build
npm pack
```

将生成的 `.tgz` 文件复制到业务项目根目录，再执行 `npm install ./squirtles331-vue3-plugin-print-2.0.0.tgz`。文件名以 `npm pack` 的实际输出为准。

组件包提供 Element Plus 控件。引入一次 `style.css` 即可加载设计器和控件样式。打印时会自动处理 `print-lock.css`，无需手动添加 jQuery 脚本或复制打印样式文件。设计器需要浏览器环境，SSR 项目请在客户端加载和挂载。

## 在页面中使用

把下面的代码放进 Vue 单文件组件。这个示例打开一张 A4 纸，纸上已有一个绑定到 `documentNo` 的文本元素。

```vue
<script setup>
import { shallowRef } from 'vue'
import { PrintTemplateStudio, makeEmptyTemplate } from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

const order = shallowRef({ documentNo: 'SO-1001' })
const initial = makeEmptyTemplate()
initial.panels[0].printElements = [
  {
    printElementType: { type: 'text', title: '文本' },
    options: {
      title: '订单编号',
      field: 'documentNo',
      left: 30,
      top: 30,
      width: 240,
      height: 24,
      fontSize: 12,
    },
  },
]
const template = shallowRef(initial)
</script>

<template>
  <PrintTemplateStudio
    v-model:template="template"
    v-model:runtime-data="order"
    storage-key="sales-order"
    :height="760"
  />
</template>
```

1. 点击 **预览**，确认订单编号显示为 `SO-1001`。
2. 返回编辑界面，拖动文本到合适的位置。选择 **保存 → 保存到浏览器**，为模板命名。
3. 在预览窗口点击 **打印**，选择 A4、实际大小，关闭浏览器的页眉和页脚。建议先在打印对话框里另存为 PDF，检查位置和分页。

只有可信来源的模板和数据才适合交给 hiprint。模板可能包含 HTML 或格式化函数，解析 JSON 无法隔离其中的代码。请用脱敏样例试印。

## 全局注册

若多个页面都需要设计器，可以在 `main.js` 中注册插件并引入样式。插件会同时注册 `PrintTemplateStudio` 和 `PrintBusinessStudio`。页面中可省去 `PrintTemplateStudio` 的局部导入，仍需按需导入 `makeEmptyTemplate` 等函数。

```js
import { createApp } from 'vue'
import App from './App.vue'
import PrintTemplateStudioPlugin from '@squirtles331/vue3-plugin-print'
import '@squirtles331/vue3-plugin-print/style.css'

createApp(App).use(PrintTemplateStudioPlugin).mount('#app')
```

接下来可[配置明细表并打印](/hiprint/design)，或查看[组件与函数 API](/hiprint/api)。
