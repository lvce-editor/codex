import { expect, test } from '@jest/globals'
import { getTaskMarker } from '../src/parts/GetTaskMarker/GetTaskMarker.ts'

test('reads checked and unchecked markers', () => {
  expect(getTaskMarker('[ ] open')).toStrictEqual({ checked: false, text: 'open' })
  expect(getTaskMarker('[x] done')).toStrictEqual({ checked: true, text: 'done' })
  expect(getTaskMarker('[X] done')).toStrictEqual({ checked: true, text: 'done' })
})

test('accepts an empty task', () => {
  expect(getTaskMarker('[ ]')).toStrictEqual({ checked: false, text: '' })
})

test('rejects text that is not a task marker', () => {
  expect(getTaskMarker('[x]done')).toBeUndefined()
  expect(getTaskMarker('[y] other')).toBeUndefined()
  expect(getTaskMarker('[x](https://a.b)')).toBeUndefined()
})
