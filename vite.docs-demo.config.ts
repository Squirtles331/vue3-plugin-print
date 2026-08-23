import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { createAutoImportPlugin } from './vite.auto-import.config'

function normalizeBase(value: unknown): string {
  if (typeof value !== 'string' || !value.trim())
    return '/'
  const normalized = value.trim().replace(/^\/+|\/+$/g, '')
  return normalized ? `/${normalized}/` : '/'
}

export default defineConfig({
  root: fileURLToPath(new URL('./docs-demo', import.meta.url)),
  base: normalizeBase(process.env.VITE_DOCS_DEMO_BASE || process.env.VITE_BASE_URL),
  plugins: [createAutoImportPlugin({ dts: false }), vue()],
  server: {
    host: 'localhost',
    port: 5174,
  },
  resolve: {
    alias: [
      { find: '@squirtles331/vue3-plugin-print/style.css', replacement: fileURLToPath(new URL('./src/styles/library.scss', import.meta.url)) },
      { find: '@squirtles331/vue3-plugin-print', replacement: fileURLToPath(new URL('./src/index.ts', import.meta.url)) },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  build: {
    outDir: fileURLToPath(new URL('./docs-demo-dist', import.meta.url)),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@codemirror') || id.includes('node_modules/codemirror'))
            return 'editor-code'
          if (id.includes('node_modules/vue/') || id.includes('node_modules/pinia/'))
            return 'framework'
        },
      },
    },
  },
})
