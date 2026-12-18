import { defineConfig } from 'vitepress'
import packageMetadata from '../../package.json'

const latestVersion = `v${packageMetadata.version}`

function resolveBase() {
  const configuredBase = process.env.VITEPRESS_BASE || process.env.VITE_BASE_URL
  if (typeof configuredBase === 'string' && configuredBase.trim()) {
    const normalizedBase = configuredBase.trim().replace(/^\/+|\/+$/g, '')
    return normalizedBase ? `/${normalizedBase}/` : '/'
  }
  return '/'
}

const hiprintSidebar = [{
  text: 'v2 · hiprint 设计器',
  items: [
    { text: '快速开始', link: '/hiprint/quick-start' },
    { text: '设计与打印', link: '/hiprint/design' },
    { text: '业务场景与后端接口', link: '/hiprint/backend' },
    { text: '模板保存与加载', link: '/hiprint/storage' },
    { text: '组件与函数 API', link: '/hiprint/api' },
    { text: '从 v1 升级', link: '/hiprint/migration' },
    { text: '在线演练场', link: '/playground' },
  ],
}]

const releasesSidebar = [{
  text: '版本记录',
  items: [
    { text: '更新日志', link: '/releases/' },
    { text: 'v2.0.0', link: '/releases/v2.0.0' },
    { text: 'v1.0.0', link: '/releases/v1.0.0' },
    { text: 'v0.2.0', link: '/releases/v0.2.0' },
    { text: 'v0.1.0', link: '/releases/v0.1.0' },
  ],
}]

export default defineConfig({
  title: 'Vue3 打印模板设计器',
  description: '@squirtles331/vue3-plugin-print 的 hiprint 设计器接入、业务单据、后端接口、浏览器打印和旧版迁移指南',
  lang: 'zh-CN',
  base: resolveBase(),
  head: [
    ['meta', { name: 'theme-color', content: '#168c69' }],
    ['meta', { name: 'keywords', content: 'Vue3,打印模板,打印设计器,浏览器打印,表格分页,标签打印' }],
  ],
  sitemap: {
    hostname: 'https://squirtles331.github.io/vue3-plugin-print/',
  },
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Vue3 打印模板设计器',
    nav: [
      { text: '开始使用', link: '/hiprint/quick-start' },
      { text: '操作手册', link: '/hiprint/design' },
      {
        text: '开发者指南',
        items: [
          { text: '业务场景与后端接口', link: '/hiprint/backend' },
          { text: '组件与函数 API', link: '/hiprint/api' },
          { text: '模板保存与加载', link: '/hiprint/storage' },
          { text: '从 v1 升级', link: '/hiprint/migration' },
        ],
      },
      { text: '在线演练场', link: '/playground' },
      { text: latestVersion, link: '/releases/' },
    ],
    sidebar: {
      '/hiprint/': hiprintSidebar,
      '/releases/': releasesSidebar,
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清除查询',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Squirtles331/vue3-plugin-print' },
    ],
    footer: {
      message: 'Vue3 打印模板设计器 · MIT License',
      copyright: 'Copyright 2026 songTongxue',
    },
    editLink: {
      pattern: 'https://github.com/Squirtles331/vue3-plugin-print/edit/master/docs/:path',
      text: '在 GitHub 上编辑此页',
    },
    lastUpdated: { text: '最后更新' },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '返回顶部',
  },
})
