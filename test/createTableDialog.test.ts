// @vitest-environment jsdom
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it } from 'vitest'
import { nextTick } from 'vue'
import CreateTableDialog from '../src/print-designer/editor/components/CreateTableDialog.vue'
import { required } from './testUtils.js'

it('sample table mode hides structural dimensions and submits only the fixed preset mode', () => {
  const wrapper = mount(CreateTableDialog, { props: { visible: true }, attachTo: document.body })
  assert.equal(document.body.querySelectorAll<HTMLInputElement>('.pd-input-number').length, 0)
  required(document.body.querySelector<HTMLButtonElement>('.pd-button--primary')).click()
  assert.deepEqual(wrapper.emitted('confirm')?.[0]?.[0], { mode: 'sample' })
  wrapper.unmount()
})

it('custom table mode requires configurable column and row dimensions', async () => {
  const wrapper = mount(CreateTableDialog, { props: { visible: true }, attachTo: document.body })
  const radios = document.body.querySelectorAll<HTMLInputElement>('.pd-radio__input')
  required(radios[1]).dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
  const numbers = document.body.querySelectorAll<HTMLInputElement>('.pd-input-number')
  assert.equal(numbers.length, 2)
  const columnCountInput = required(numbers[0])
  const rowCountInput = required(numbers[1])
  assert.equal(columnCountInput.value, '5')
  assert.equal(rowCountInput.value, '10')
  columnCountInput.value = '3'
  columnCountInput.dispatchEvent(new Event('change', { bubbles: true }))
  rowCountInput.value = '12'
  rowCountInput.dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
  required(document.body.querySelector<HTMLButtonElement>('.pd-button--primary')).click()
  assert.deepEqual(wrapper.emitted('confirm')?.[0]?.[0], { mode: 'custom', columnCount: 3, rowCount: 12 })
  wrapper.unmount()
})
