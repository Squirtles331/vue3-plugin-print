import type { Page } from 'playwright'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

async function launchBrowser() {
  const chrome = () => chromium.launch({ channel: 'chrome', headless: true })
  const bundled = () => chromium.launch({ headless: true })
  return process.env.CI ? bundled().catch(chrome) : chrome().catch(bundled)
}

async function verifyDesigner(page: Page, url: string) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(12_000)

  // Install in every frame before hiprint creates its srcdoc printing document.
  await page.addInitScript(() => {
    window.print = () => {
      document.documentElement.dataset.printCalled = 'true'
    }
    const execCommand = document.execCommand.bind(document)
    document.execCommand = (command, ...args) => {
      if (command !== 'print')
        return execCommand(command, ...args)
      window.print()
      return true
    }
  })

  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const paper = page.locator('.designer-canvas .hiprint-printPaper.design')
  const pages = page.getByRole('group', { name: '页面', exact: true }).locator('.designer-page')
  const textElements = paper.locator('.hiprint-printElement-text')
  await page.goto(url)
  await paper.getByText('销售订单', { exact: true }).waitFor()
  const initialCount = await textElements.count()
  assert.ok(initialCount > 0, 'Missing hiprint text elements')
  await page.locator('header').getByRole('button', { name: '文本', exact: true }).click()
  assert.equal(await textElements.count(), initialCount + 1, 'Add text')
  await button('撤销').click()
  assert.equal(await textElements.count(), initialCount, 'Undo')
  await button('重做').click()
  assert.equal(await textElements.count(), initialCount + 1, 'Redo')
  await button('加页').click()
  await pages.nth(1).waitFor()
  assert.equal(await pages.nth(1).getAttribute('aria-current'), 'page')

  await button('模板中心').click()
  await button('使用销售发票').click()
  await button('使用').click()
  await paper.getByText('销售发票', { exact: true }).waitFor()
  assert.equal(await pages.count(), 1, 'Invoice should replace both design pages')

  const name = '销售发票验收'
  await button('保存').click()
  await page.getByRole('menuitem', { name: '保存到浏览器' }).click()
  const prompt = page.locator('.el-message-box')
  await prompt.getByRole('textbox').fill(name)
  await prompt.getByRole('button', { name: '保存', exact: true }).click()
  await page.getByText('模板已保存到当前浏览器', { exact: true }).waitFor()

  // A full reload proves both the template and its preview data survived storage.
  await page.reload()
  await paper.getByText('销售订单', { exact: true }).waitFor()
  await button('本地模板').click()
  const row = page.getByRole('row').filter({ hasText: name })
  await row.getByRole('button', { name: '打开' }).click()
  await paper.getByText('销售发票', { exact: true }).waitFor()

  await button('预览').click()
  const previewPaper = page.locator('.preview-paper .hiprint-printPaper')
  await previewPaper.first().waitFor()
  const expected = ['销售发票', '00000001', '示例采购单位', '示例商品', '226.00']
  const previewText = await previewPaper.textContent()
  for (const value of expected)
    assert.ok(previewText?.includes(value), `Preview missing ${value}`)

  await button('打印').click()
  const frame = page.frameLocator('#hiwprint_iframe')
  await frame.locator('html[data-print-called="true"]').waitFor({ state: 'attached' })
  const printed = frame.locator('.hiprint-printPaper')
  assert.equal(await printed.count(), 1, 'Expected one invoice page')
  assert.equal(await frame.locator('.design').count(), 0, 'Design controls leaked into print output')
  const styles = await frame.locator('style').allTextContents()
  assert.match(styles.join('\n'), /\.hiprint-printPaper/, 'Missing print-lock styles')
  const printedText = await printed.textContent()
  for (const value of expected)
    assert.ok(printedText?.includes(value), `Printed page missing ${value}`)
  assert.deepEqual(errors, [], 'Uncaught browser errors')
}

async function verifyBusiness(page: Page, url: string) {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const paper = page.locator('.designer-canvas .hiprint-printPaper.design')
  const selector = page.getByRole('combobox', { name: '业务场景' })
  await page.goto(`${url}?scenario=ERP_SALES_ORDER`)
  await paper.getByText('销售订单', { exact: true }).waitFor()
  assert.equal(await selector.locator('optgroup').count(), 5)
  assert.equal(await selector.locator('option').count(), 10)
  await selector.selectOption('WMS_OUTBOUND')
  await paper.getByText('仓库出库单', { exact: true }).waitFor()
  await page.locator('header').getByRole('button', { name: '文本', exact: true }).click()
  await button('保存草稿').click()
  await page.getByText('草稿 v2 · 已发布 v1').waitFor()
  await button('正式单据预览').click()
  await page.getByText('正式单据 · 已发布 v1').waitFor()
  const preview = page.locator('.preview-paper .hiprint-printPaper')
  await preview.first().waitFor()
  assert.ok((await preview.textContent())?.includes('CK20261216001'))
  const publishedTextCount = await preview.locator('.hiprint-printElement-text').count()
  await button('继续编辑').click()
  await preview.waitFor({ state: 'detached' })
  await button('发布草稿').click()
  await button('确认发布').click()
  await page.getByText('草稿 v2 · 已发布 v2').waitFor()
  await button('正式单据预览').click()
  await page.getByText('正式单据 · 已发布 v2').waitFor()
  await preview.first().waitFor()
  assert.equal(await preview.locator('.hiprint-printElement-text').count(), publishedTextCount + 1)
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
try {
  const url = server.resolvedUrls?.local[0]
  assert.ok(url, 'Could not start the demo preview')
  const browser = await launchBrowser()
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await verifyDesigner(page, url)
    await verifyBusiness(page, url)
    console.log('hiprint editing, history, pages, local storage, preview and browser printing passed.')
  }
  finally {
    await browser.close()
  }
}
finally {
  await server.close()
}
