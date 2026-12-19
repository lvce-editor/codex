import { expect, test } from '@jest/globals'
import { moveMentionSelection } from '../src/parts/MoveMentionSelection/MoveMentionSelection.ts'

test('moves the highlight down and up', () => {
  expect(moveMentionSelection(0, 1, 3)).toBe(1)
  expect(moveMentionSelection(1, -1, 3)).toBe(0)
})

test('wraps around the files', () => {
  expect(moveMentionSelection(2, 1, 3)).toBe(0)
  expect(moveMentionSelection(0, -1, 3)).toBe(2)
})

test('keeps the highlight inside the files after the list became shorter', () => {
  expect(moveMentionSelection(5, 1, 2)).toBe(0)
})

test('returns zero without files', () => {
  expect(moveMentionSelection(3, 1, 0)).toBe(0)
})
