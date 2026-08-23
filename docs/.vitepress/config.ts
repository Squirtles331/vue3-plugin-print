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

export default defineConfig({
  title: 'Vue3 打印模板设计器',
  description: '@squirtles331/vue3-plugin-print 的集成指南、操作手册、元素参考与 API 文档',
  lang: 'zh-CN',
  base: resolveBase(),
  head: [
    ['meta', { name: 'theme-color', content: '#2563eb' }],
    ['meta', { name: 'keywords', content: 'Vue3,打印模板,打印设计器,浏览器打印,表格分页,标签打印' }],
  ],
  sitemap: {
    hostname: 'https://squirtles331.github.io/vue3-plugin-print/',
  },
  srcExclude: [
    'browser-print-acceptance.md',
    'commercial-edition.md',
    'commercial-independence-audit.md',
    'property-support-matrix.md',
    'release-checklist.md',
    'release-validation.md',
    'runtime-contract.md',
  ],
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Vue3 打印模板设计器',
    nav: [
      { text: '开始使用', link: '/guide/introduction' },
      { text: '操作手册', link: '/manual/overview' },
      { text: '开发者指南', link: '/guide/usage' },
      { text: '元素参考', link: '/elements/' },
      { text: 'API 参考', link: '/api/component' },
      {
        text: '示例与版本',
        items: [
          { text: '场景示例', link: '/recipes/' },
          { text: '在线演练场', link: '/playground' },
          { text: '常见问题', link: '/resources/faq' },
          { text: '选型对比', link: '/guide/comparison' },
          { text: latestVersion, link: '/releases/' },
        ],
      },
    ],
    sidebar: [
      {
        text: '开始使用',
        items: [
          { text: '产品概览', link: '/guide/introduction' },
          { text: '安装', link: '/guide/installation' },
          { text: '5 分钟快速开始', link: '/guide/quick-start' },
          { text: '能力与边界', link: '/guide/capabilities' },
          { text: '在线演练场', link: '/playground' },
        ],
      },
      {
        text: '操作手册',
        items: [
          { text: '认识设计器', link: '/manual/overview' },
          { text: '模板与页面', link: '/manual/templates-and-pages' },
          { text: '元素与排版', link: '/manual/elements-and-layout' },
          { text: '数据与绑定', link: '/manual/data-binding' },
          { text: '表格与多标签', link: '/manual/tables-and-labels' },
          { text: '预览与打印', link: '/manual/preview-and-print' },
          { text: '故障排查', link: '/manual/troubleshooting' },
        ],
      },
      {
        text: '开发者指南',
        items: [
          { text: '集成方式', link: '/guide/usage' },
          { text: '运行数据', link: '/guide/runtime-data' },
          { text: '受控模板', link: '/guide/controlled-template' },
          { text: '实例控制', link: '/guide/instance-control' },
          { text: '仓储与多租户', link: '/guide/repository-and-tenancy' },
          { text: '错误处理', link: '/guide/errors' },
          { text: 'TypeScript 与兼容性', link: '/guide/typescript-and-compatibility' },
          { text: '模板仓储', link: '/examples/repository' },
          { text: '选型对比', link: '/guide/comparison' },
        ],
      },
      {
        text: '元素参考',
        items: [
          { text: '元素总览', link: '/elements/' },
          { text: '文本', link: '/elements/text' },
          { text: '图片', link: '/elements/image' },
          { text: '表格', link: '/elements/table' },
          { text: '条码', link: '/elements/barcode' },
          { text: '二维码', link: '/elements/qrcode' },
          { text: '页码', link: '/elements/page-number' },
          { text: '线条', link: '/elements/line' },
          { text: '矩形', link: '/elements/rect' },
          { text: '圆形', link: '/elements/circle' },
          { text: '多标签', link: '/elements/multi-label' },
        ],
      },
      {
        text: '场景示例',
        items: [
          { text: '示例总览', link: '/recipes/' },
          { text: '首次打印', link: '/recipes/first-print' },
          { text: '订单模板', link: '/recipes/order-template' },
          { text: '出库单与条码', link: '/recipes/dispatch-barcode' },
          { text: '长表格分页', link: '/recipes/long-table' },
          { text: '货架标签', link: '/recipes/shelf-labels' },
          { text: '受控模板', link: '/recipes/controlled-template' },
          { text: '仓储与多租户', link: '/recipes/repository' },
          { text: '预检错误处理', link: '/recipes/error-handling' },
        ],
      },
      {
        text: 'API 参考',
        items: [
          { text: '组件接口', link: '/api/component' },
          { text: '仓储接口', link: '/api/repository' },
          { text: '模板格式', link: '/api/template-format' },
          { text: '错误码', link: '/api/errors' },
          { text: '导出与公开类型', link: '/api/exports' },
        ],
      },
      {
        text: '资源与版本',
        items: [
          { text: '常见问题', link: '/resources/faq' },
          { text: '升级与兼容', link: '/resources/compatibility' },
          { text: '更新日志', link: '/releases/' },
          { text: 'v1.0.0', link: '/releases/v1.0.0' },
          { text: '开发中', link: '/releases/unreleased' },
        ],
      },
    ],
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Squirtles331/vue3-plugin-print' },
    ],
    footer: {
      message: '开源协议：MIT',
      copyright: 'Copyright 2026 songTongxue',
    },
    editLink: {
      pattern: 'https://github.com/Squirtles331/vue3-plugin-print/edit/master/docs/:path',
      text: '在 GitHub 上编辑此页',
    },
    lastUpdated: {
      text: '最后更新',
    },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '返回顶部',
  },
})
