import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import DocsHome from './components/DocsHome.vue'
import DocsLayout from './components/DocsLayout.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: DocsLayout,
  enhanceApp({ app }) {
    app.component('DocsHome', DocsHome)
  },
} satisfies Theme
