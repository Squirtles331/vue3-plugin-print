import AutoImport from 'unplugin-auto-import/vite'

export function createAutoImportPlugin() {
  return AutoImport({
    imports: ['vue', 'pinia'],
    dts: false,
    eslintrc: {
      enabled: false,
    },
  })
}
