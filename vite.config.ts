import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { createMockMiddleware } from './demo/mockServer'
import { scenarios } from './demo/scenarios'

export function resolveDeploymentBase(environment = process.env) {
  const configuredBase = environment.VITE_BASE_URL
  if (typeof configuredBase === 'string' && configuredBase.trim()) {
    const normalizedBase = configuredBase.trim().replace(/^\/+|\/+$/g, '')
    return normalizedBase ? `/${normalizedBase}/` : '/'
  }

  const repository = environment.GITHUB_REPOSITORY
  if (environment.GITHUB_ACTIONS !== 'true' || typeof repository !== 'string') {
    return '/'
  }

  const [, repositoryName] = repository.split('/')
  return repositoryName ? `/${repositoryName}/` : '/'
}

export default defineConfig({
  base: resolveDeploymentBase(),
  plugins: [vue(), {
    name: 'print-demo-api',
    configureServer(server) {
      if (!server.config.env.VITE_PRINT_API_BASE)
        server.middlewares.use(createMockMiddleware(scenarios))
    },
  }],
  test: {
    css: false,
    server: {
      deps: {
        inline: [/element-plus/],
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'demo-dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/element-plus') || id.includes('node_modules/@element-plus')) {
            return 'element-plus'
          }
          if (id.includes('node_modules/@codemirror') || id.includes('node_modules/codemirror')) {
            return 'editor-code'
          }
          if (id.includes('node_modules/vue/')) {
            return 'framework'
          }
        },
      },
    },
  },
})
