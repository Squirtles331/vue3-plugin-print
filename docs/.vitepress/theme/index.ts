import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import DocsDemo from './components/DocsDemo.vue'
import ElementProperties from './components/ElementProperties.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('DocsDemo', DocsDemo)
    app.component('ElementProperties', ElementProperties)
  },
} satisfies Theme
