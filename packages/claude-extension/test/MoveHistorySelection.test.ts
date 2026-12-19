import { expect, test } from '@jest/globals'
import { moveHistorySelection } from '../src/parts/MoveHistorySelection/MoveHistorySelection.ts'

test('moves the highlight by one item', () => {
  expect(moveHistorySelection(0, 1, 3)).toBe(1)
  expect(moveHistorySelection(2, -1, 3)).toBe(1)
})

test('stops at the first and the last item instead of wrapping', () => {
  expect(moveHistorySelection(0, -1, 3)).toBe(0)
  expect(moveHistorySelection(2, 1, 3)).toBe(2)
})

test('clamps an index that is past the items shown after the filter changed them', () => {
  expect(moveHistorySelection(5, 0, 2)).toBe(1)
  expect(moveHistorySelection(-3, 0, 2)).toBe(0)
})

test('keeps index zero when no session is shown', () => {
  expect(moveHistorySelection(4, 1, 0)).toBe(0)
})
