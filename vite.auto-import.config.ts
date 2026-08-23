import AutoImport from 'unplugin-auto-import/vite'

export function createAutoImportPlugin(options: { dts?: string | false } = {}) {
  return AutoImport({
    imports: ['vue', 'pinia'],
    dts: options.dts ?? 'auto-imports.d.ts',
    eslintrc: {
      enabled: false,
    },
  })
}
