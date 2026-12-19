import { expect, test } from '@jest/globals'
import { applyMentionCompletion } from '../src/parts/ApplyMentionCompletion/ApplyMentionCompletion.ts'

test('replaces the @ being typed with a mention and a space', () => {
  expect(applyMentionCompletion('Explain @mat', 'math.js')).toBe('Explain @math.js ')
  expect(applyMentionCompletion('@', 'README.md')).toBe('@README.md ')
})

test('quotes a path with spaces', () => {
  expect(applyMentionCompletion('Read @My', 'docs/My Notes.md')).toBe('Read @"docs/My Notes.md" ')
})

test('keeps $ characters of the path', () => {
  expect(applyMentionCompletion('@', 'cost$1.md')).toBe('@cost$1.md ')
})

test('keeps the text before the mention', () => {
  expect(applyMentionCompletion('first @a\nsecond @mat', 'math.js')).toBe('first @a\nsecond @math.js ')
})
