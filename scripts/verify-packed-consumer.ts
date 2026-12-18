import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

const npmCli = process.env.npm_execpath
if (!npmCli) {
  throw new Error('The packed consumer check must be run through npm.')
}
// Resolve packages outside the checkout so the developer's node_modules can't hide missing dependencies.
const temporaryRoot = mkdtempSync(resolve(tmpdir(), 'vue3-print-consumer-'))
const consumerRoot = resolve(temporaryRoot, 'consumer')
const tarballRoot = resolve(temporaryRoot, 'tarball')
const viteCli = resolve('node_modules', 'vite', 'bin', 'vite.js')
try {
  mkdirSync(consumerRoot)
  mkdirSync(tarballRoot)
  const packed = JSON.parse(execFileSync(process.execPath, [npmCli, 'pack', '--json', '--pack-destination', tarballRoot], { encoding: 'utf8' }))
  const tarball = resolve(tarballRoot, packed[0].filename)
  writeFileSync(resolve(consumerRoot, 'package.json'), JSON.stringify({ private: true, type: 'module' }, null, 2))
  writeFileSync(resolve(consumerRoot, 'index.html'), '<div id="app"></div><script type="module" src="/main.js"></script>')
  writeFileSync(resolve(consumerRoot, 'main.js'), [
    'import { createApp, h } from "vue";',
    'import plugin, { PrintTemplateStudio, makeEmptyTemplate } from "@squirtles331/vue3-plugin-print";',
    'import "@squirtles331/vue3-plugin-print/style.css";',
    'const template = makeEmptyTemplate();',
    'const app = createApp({ render: () => h(PrintTemplateStudio, { template, runtimeData: { id: "SO-01" }, storageKey: "consumer-check" }) });',
    'app.use(plugin);',
    'app.mount("#app");',
  ].join('\n'))
  writeFileSync(resolve(consumerRoot, 'typecheck.ts'), [
    'import { createApp } from "vue";',
    'import plugin, { PrintTemplateStudio, makeEmptyTemplate, parseTemplateFile, printTemplate, renderTemplateHtml } from "@squirtles331/vue3-plugin-print";',
    'import type { HiprintTemplate, PrintTemplateStudioInstance, PrintTemplateStudioProps } from "@squirtles331/vue3-plugin-print";',
    'createApp({}).use(plugin).component("Designer", PrintTemplateStudio);',
    'const template: HiprintTemplate = parseTemplateFile(JSON.stringify(makeEmptyTemplate()));',
    'const props: PrintTemplateStudioProps = { template, runtimeData: { id: "SO-01" }, storageKey: "consumer-check" };',
    'const html: Promise<string> = renderTemplateHtml(template, { id: "SO-01" });',
    'const printing: Promise<void> = printTemplate(template, { id: "SO-01" });',
    'declare const designer: PrintTemplateStudioInstance;',
    'const edited: HiprintTemplate = designer.getTemplate();',
    'designer.markSaved(edited);',
    'designer.preview();',
    'designer.print();',
  ].join('\n'))
  writeFileSync(resolve(consumerRoot, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      module: 'ESNext',
      moduleResolution: 'Bundler',
      target: 'ES2022',
      strict: true,
      types: [],
      noEmit: true,
    },
    include: ['typecheck.ts'],
  }, null, 2))
  execFileSync(process.execPath, [
    npmCli,
    'install',
    '--ignore-scripts',
    '--no-package-lock',
    '--no-fund',
    '--no-audit',
    '--prefer-offline',
    '--prefix',
    consumerRoot,
    'vue@^3.5.13',
    tarball,
  ], { stdio: 'inherit' })
  const installedJsPdf: { version: string }[] = JSON.parse(execFileSync(process.execPath, [npmCli, 'query', '[name=jspdf]'], { cwd: consumerRoot, encoding: 'utf8' }))
  assert.ok(installedJsPdf.length > 0 && installedJsPdf.every(pkg => Number.parseInt(pkg.version, 10) >= 4), 'Consumer must use the current jsPDF dependency.')
  execFileSync(process.execPath, [viteCli, 'build'], { cwd: consumerRoot, stdio: 'inherit' })
  const tscCli = resolve('node_modules', 'typescript', 'bin', 'tsc')
  execFileSync(process.execPath, [tscCli, '--project', 'tsconfig.json'], { cwd: consumerRoot, stdio: 'inherit' })
  assert.equal(existsSync(resolve(consumerRoot, 'dist', 'index.html')), true, 'Packed consumer build did not produce index.html')
  const output = readFileSync(resolve(consumerRoot, 'dist', 'index.html'), 'utf8')
  assert.match(output, /assets\//, 'Packed consumer build did not emit application assets')
  // Node imports also verify that loading the public API does not eagerly access the browser-only UMD.
  const checkFile = resolve(consumerRoot, 'verify-entries.mjs')
  writeFileSync(checkFile, [
    'import assert from "node:assert/strict";',
    'import { createRequire } from "node:module";',
    'import { createApp } from "vue";',
    'import * as esm from "@squirtles331/vue3-plugin-print";',
    'const require = createRequire(import.meta.url);',
    'const cjs = require("@squirtles331/vue3-plugin-print");',
    'for (const entry of [esm, cjs]) {',
    '  assert.equal(typeof entry.default.install, "function");',
    '  assert.ok(entry.PrintTemplateStudio);',
    '  const app = createApp({}).use(entry.default);',
    '  assert.equal(app.component("PrintTemplateStudio"), entry.PrintTemplateStudio);',
    '  assert.ok(entry.PrintBusinessStudio);',
    '  assert.equal(typeof entry.createPrintApi, "function");',
    '  assert.equal(app.component("PrintBusinessStudio"), entry.PrintBusinessStudio);',
    '  assert.equal(app.component("ElButton"), undefined);',
    '  assert.equal(typeof entry.renderTemplateHtml, "function");',
    '  assert.equal(typeof entry.printTemplate, "function");',
    '  const template = entry.makeEmptyTemplate();',
    '  assert.equal(template.panels[0].paperType, "A4");',
    '  assert.deepEqual(entry.parseTemplateFile(JSON.stringify(template)), template);',
    '  assert.throws(() => entry.parseTemplateFile({ pages: [] }));',
    '  assert.ok(!("createBlankTemplateDocument" in entry));',
    '}',
    'assert.throws(() => require.resolve("@squirtles331/vue3-plugin-print/legacy"), { code: "ERR_PACKAGE_PATH_NOT_EXPORTED" });',
  ].join('\n'))
  execFileSync(process.execPath, [checkFile], { cwd: consumerRoot, stdio: 'inherit' })
  // Only the release workflow needs the exact tarball installed by this consumer.
  if (process.env.RELEASE_TARBALL_PATH) {
    copyFileSync(tarball, process.env.RELEASE_TARBALL_PATH, constants.COPYFILE_EXCL)
  }
  console.log('Packed consumer build passed.')
}
finally {
  rmSync(temporaryRoot, { recursive: true, force: true })
}
