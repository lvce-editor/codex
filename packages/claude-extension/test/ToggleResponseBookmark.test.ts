import { expect, test } from '@jest/globals'
import { toggleResponseBookmark } from '../src/parts/ToggleResponseBookmark/ToggleResponseBookmark.ts'

test('adds an answer that is not bookmarked', () => {
  expect(toggleResponseBookmark([], 'run-1')).toEqual(['run-1'])
  expect(toggleResponseBookmark(['run-1'], 'run-2')).toEqual(['run-1', 'run-2'])
})

test('removes an answer that is bookmarked already', () => {
  expect(toggleResponseBookmark(['run-1'], 'run-1')).toEqual([])
  expect(toggleResponseBookmark(['run-1', 'run-2', 'run-3'], 'run-2')).toEqual(['run-1', 'run-3'])
})

test('does not change the bookmarks it is given', () => {
  const bookmarks = ['run-1']
  toggleResponseBookmark(bookmarks, 'run-2')
  expect(bookmarks).toEqual(['run-1'])
})
