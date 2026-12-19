import { expect, test } from '@jest/globals'
import { getTaskMarker } from '../src/parts/GetTaskMarker/GetTaskMarker.ts'

test('reads checked and unchecked markers', () => {
  expect(getTaskMarker('[ ] open')).toEqual({ checked: false, text: 'open' })
  expect(getTaskMarker('[x] done')).toEqual({ checked: true, text: 'done' })
  expect(getTaskMarker('[X] done')).toEqual({ checked: true, text: 'done' })
})

test('accepts an empty task', () => {
  expect(getTaskMarker('[ ]')).toEqual({ checked: false, text: '' })
})

test('rejects text that is not a task marker', () => {
  expect(getTaskMarker('[x]done')).toBeUndefined()
  expect(getTaskMarker('[y] other')).toBeUndefined()
  expect(getTaskMarker('[x](https://a.b)')).toBeUndefined()
})
