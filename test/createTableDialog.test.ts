// @vitest-environment jsdom
import assert from 'node:assert/strict'
import { mount } from '@vue/test-utils'
import { it } from 'vitest'
import { nextTick } from 'vue'
import CreateTableDialog from '../src/print-designer/editor/components/CreateTableDialog.vue'
import { required } from './testUtils.js'

it('custom table mode starts with the blank-grid row preset while allowing a manual row count', async () => {
  const wrapper = mount(CreateTableDialog, { props: { visible: true }, attachTo: document.body })
  const radios = document.body.querySelectorAll<HTMLInputElement>('.pd-radio__input')
  required(radios[1]).dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
  const numbers = document.body.querySelectorAll<HTMLInputElement>('.pd-input-number')
  const rowCountInput = required(numbers[1])
  assert.equal(rowCountInput.value, '10')
  rowCountInput.value = '12'
  rowCountInput.dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
  required(document.body.querySelector<HTMLButtonElement>('.pd-button--primary')).click()
  assert.deepEqual(wrapper.emitted('confirm')?.[0]?.[0], { mode: 'custom', columnCount: 5, rowCount: 12 })
  wrapper.unmount()
})
