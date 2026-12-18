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

const hiprintSidebar = [
  {
    text: '入门',
    items: [
      { text: '项目介绍', link: '/hiprint/overview' },
      { text: '快速开始', link: '/hiprint/quick-start' },
      { text: '业务示例', link: '/playground' },
    ],
  },
  {
    text: '接入指南',
    items: [
      { text: '单据打印', link: '/hiprint/print' },
      { text: '设计与打印', link: '/hiprint/design' },
      { text: '模板存储', link: '/hiprint/storage' },
      { text: '业务接口', link: '/hiprint/backend' },
    ],
  },
  {
    text: '参考',
    items: [
      { text: '组件与函数 API', link: '/hiprint/api' },
      { text: '旧版迁移', link: '/hiprint/migration' },
    ],
  },
]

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
  title: 'Vue3 Plugin Print',
  description: '基于 vue-plugin-hiprint 的 Vue 3 业务打印组件。了解如何接入模板编辑、订单打印、草稿发布和后端接口。',
  lang: 'zh-CN',
  base: resolveBase(),
  head: [
    ['link', { rel: 'icon', href: `${resolveBase()}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#087b6e' }],
    ['meta', { name: 'keywords', content: 'Vue3,vue-plugin-hiprint,业务打印,打印模板,浏览器打印,单据打印' }],
  ],
  sitemap: {
    hostname: 'https://squirtles331.github.io/vue3-plugin-print/',
  },
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Vue3 Plugin Print',
    nav: [
      { text: '指南', link: '/hiprint/overview', activeMatch: '^/hiprint/(overview|quick-start|design|storage|print|migration)' },
      { text: '业务示例', link: '/playground' },
      { text: '后端接入', link: '/hiprint/backend' },
      { text: 'API', link: '/hiprint/api' },
      { text: latestVersion, link: '/releases/', activeMatch: '^/releases/' },
    ],
    sidebar: {
      '/hiprint/': hiprintSidebar,
      '/playground': hiprintSidebar,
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
      message: '设计、排版与打印由 <a href="https://github.com/CcSimple/vue-plugin-hiprint">vue-plugin-hiprint</a> 提供',
      copyright: 'Vue3 Plugin Print · <a href="https://github.com/Squirtles331/vue3-plugin-print/blob/master/LICENSE">MIT</a> · <a href="https://github.com/Squirtles331/vue3-plugin-print/blob/master/THIRD_PARTY_NOTICES.md">第三方声明</a> · <a href="https://gitee.com/songtonngxue/vue3-plugin-print">Gitee</a>',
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
