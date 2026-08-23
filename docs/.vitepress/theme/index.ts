import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import DocsDemo from './components/DocsDemo.vue'
import DocsHome from './components/DocsHome.vue'
import DocsLayout from './components/DocsLayout.vue'
import ElementProperties from './components/ElementProperties.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: DocsLayout,
  enhanceApp({ app }) {
    app.component('DocsDemo', DocsDemo)
    app.component('DocsHome', DocsHome)
    app.component('ElementProperties', ElementProperties)
  },
} satisfies Theme
