import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { emptyResponsePreview, getResponseBookmarks, maximumPreviewLength } from '../src/parts/GetResponseBookmarks/GetResponseBookmarks.ts'

const createTurn = (id: string, text: string): ClaudeEntry => ({
  blocks: text ? [{ text, type: 'text' }] : [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: `Prompt of ${id}`,
  rateLimit: null,
  status: 'completed',
})

test('lists the bookmarked answers in the order of the transcript', () => {
  const entries = [createTurn('run-1', 'First'), createTurn('run-2', 'Second'), createTurn('run-3', 'Third')]
  expect(getResponseBookmarks(entries, ['run-3', 'run-1'])).toStrictEqual([
    { entryId: 'run-1', preview: 'First' },
    { entryId: 'run-3', preview: 'Third' },
  ])
})

test('leaves out bookmarks whose turn is gone', () => {
  expect(getResponseBookmarks([createTurn('run-1', 'First')], ['run-9'])).toStrictEqual([])
})

test('puts the Markdown source of the answer on one line', () => {
  const entry = createTurn('run-1', '# Title\n\nFirst   paragraph\n\n```js\nconst a = 1\n```')
  expect(getResponseBookmarks([entry], ['run-1'])).toStrictEqual([{ entryId: 'run-1', preview: '# Title First paragraph ```js const a = 1 ```' }])
})

test('shortens a long preview with an ellipsis', () => {
  const text = 'word '.repeat(50)
  const [bookmark] = getResponseBookmarks([createTurn('run-1', text)], ['run-1'])
  expect(bookmark.preview).toHaveLength(maximumPreviewLength)
  expect(bookmark.preview.endsWith('…')).toBe(true)
})

test('names an answer without text', () => {
  expect(getResponseBookmarks([createTurn('run-1', '')], ['run-1'])).toStrictEqual([{ entryId: 'run-1', preview: emptyResponsePreview }])
})
