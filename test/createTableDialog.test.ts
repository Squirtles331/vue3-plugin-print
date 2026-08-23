// @vitest-environment jsdom
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it } from 'vitest'
import { nextTick } from 'vue'
import CreateTableDialog from '../src/print-designer/editor/components/CreateTableDialog.vue'
import { required } from './testUtils.js'

it('custom table mode hides column count and keeps a configurable blank-table row preset', async () => {
  const wrapper = mount(CreateTableDialog, { props: { visible: true }, attachTo: document.body })
  const radios = document.body.querySelectorAll<HTMLInputElement>('.pd-radio__input')
  required(radios[1]).dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
  const numbers = document.body.querySelectorAll<HTMLInputElement>('.pd-input-number')
  assert.equal(numbers.length, 1)
  const rowCountInput = required(numbers[0])
  assert.equal(rowCountInput.value, '10')
  rowCountInput.value = '12'
  rowCountInput.dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
  required(document.body.querySelector<HTMLButtonElement>('.pd-button--primary')).click()
  assert.deepEqual(wrapper.emitted('confirm')?.[0]?.[0], { mode: 'custom', rowCount: 12 })
  wrapper.unmount()
})

it('sample table mode still submits both structural dimensions', async () => {
  const wrapper = mount(CreateTableDialog, { props: { visible: true }, attachTo: document.body })
  const numbers = document.body.querySelectorAll<HTMLInputElement>('.pd-input-number')
  assert.equal(numbers.length, 2)
  required(document.body.querySelector<HTMLButtonElement>('.pd-button--primary')).click()
  assert.deepEqual(wrapper.emitted('confirm')?.[0]?.[0], { mode: 'sample', columnCount: 5, rowCount: 26 })
  wrapper.unmount()
})
