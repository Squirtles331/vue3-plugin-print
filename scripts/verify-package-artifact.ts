import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const requiredFiles = [
  'dist/index.js',
  'dist/index.cjs',
  'dist/index.d.ts',
  'dist/business/api.d.ts',
  'dist/style.css',
  'THIRD_PARTY_NOTICES.md',
  'LICENSE',
]
for (const file of requiredFiles) {
  assert.equal(existsSync(file), true, `Missing package artifact: ${file}`)
}
const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
assert.equal(manifest.name, '@squirtles331/vue3-plugin-print')
assert.equal(manifest.private, undefined)
assert.equal(manifest.exports['.'].import, './dist/index.js')
assert.equal(manifest.exports['.'].require, './dist/index.cjs')
assert.equal(manifest.exports['.'].types, './dist/index.d.ts')
assert.equal(manifest.module, manifest.exports['.'].import)
assert.equal(manifest.main, manifest.exports['.'].require)
assert.equal(manifest.types, manifest.exports['.'].types)
assert.equal(manifest.exports['./style.css'], './dist/style.css')
assert.ok(!Object.keys(manifest.exports).some(key => /^\.\/(?:legacy|print-designer)\b/.test(key)), 'Old designer subpaths must not be public.')
assert.deepEqual(manifest.peerDependencies, {
  vue: '^3.5.13',
})
for (const dependency of ['element-plus', '@element-plus/icons-vue', 'jquery', 'jspdf']) {
  assert.ok(manifest.dependencies[dependency], `Missing runtime dependency: ${dependency}`)
}
assert.equal(manifest.devDependencies['vue-plugin-hiprint'], '0.0.62')
assert.equal(manifest.dependencies['vue-plugin-hiprint'], undefined, 'hiprint must be bundled to avoid its older jsPDF dependency.')
assert.match(readFileSync('dist/style.css', 'utf8'), /\.print-designer\b/, 'Missing designer styling.')
const declarations = readFileSync('dist/index.d.ts', 'utf8')
for (const symbol of ['PrintBusinessStudio', 'createPrintApi', 'PrintTemplateStudio', 'PrintTemplateStudioInstance', 'HiprintTemplate', 'makeEmptyTemplate', 'parseTemplateFile', 'renderTemplateHtml', 'printTemplate']) {
  assert.match(declarations, new RegExp(`\\b${symbol}\\b`), `Type declarations must expose ${symbol}.`)
}
for (const removedExport of ['TemplateDocument', 'TemplateRepository', 'createBlankTemplateDocument', 'validateTemplateDocument', 'TEMPLATE_SCHEMA_VERSION']) {
  assert.doesNotMatch(declarations, new RegExp(`\\b${removedExport}\\b`), `Type declarations must not expose ${removedExport}.`)
}
const npmCli = process.env.npm_execpath
if (!npmCli) {
  throw new Error('The package artifact check must be run through npm.')
}
const output = execFileSync(process.execPath, [npmCli, 'pack', '--dry-run', '--json'], { encoding: 'utf8' })
interface PackedFile { path: string }
interface PackResult { files: PackedFile[] }
function isPackResult(value: unknown): value is PackResult {
  if (!value || typeof value !== 'object' || !Object.hasOwn(value, 'files')) {
    return false
  }
  const files = Reflect.get(value, 'files')
  return Array.isArray(files) && files.every(file => file !== null && typeof file === 'object' && typeof Reflect.get(file, 'path') === 'string')
}
const packOutput: unknown = JSON.parse(output)
assert.ok(Array.isArray(packOutput), 'npm pack JSON output must be an array.')
const packed = packOutput[0]
assert.ok(isPackResult(packed), 'npm pack JSON output is missing its file list.')
const packedFiles = new Set(packed.files.map(file => file.path))
for (const file of requiredFiles) {
  assert.equal(packedFiles.has(file), true, `npm pack excludes ${file}`)
}
// Vite emits hashed lazy chunks, including the UMD engine. Check both output formats.
const engineFormats = new Set<string>()
for (const path of readdirSync('dist', { encoding: 'utf8', recursive: true })) {
  if (!/\.(?:c?js|css|d\.ts)$/.test(path)) {
    continue
  }
  const file = `dist/${path.replaceAll('\\', '/')}`
  assert.ok(packedFiles.has(file), `npm pack excludes generated artifact: ${file}`)
  if (file.endsWith('.js') || file.endsWith('.cjs')) {
    const source = readFileSync(file, 'utf8')
    assert.doesNotMatch(source, /(?:from\s*|(?:require|import)\s*\(\s*)['"]vue-plugin-hiprint['"]/, `${file} still imports hiprint externally.`)
    if (source.includes('getPrintElementTypeByEntity')) {
      engineFormats.add(file.endsWith('.cjs') ? 'cjs' : 'es')
    }
  }
}
assert.deepEqual(engineFormats, new Set(['es', 'cjs']), 'Bundle the hiprint engine in both builds.')
for (const file of packedFiles) {
  assert.doesNotMatch(file, /^dist\/(?:legacy|print-designer)\b/, 'npm pack includes files from the removed designer.')
}
assert.equal([...packedFiles].some(file => /^(?:demo|demo-dist|docs|src|test|node_modules)\//.test(file)), false, 'npm pack includes application or source files.')
console.log('Package artifact checks passed.')
