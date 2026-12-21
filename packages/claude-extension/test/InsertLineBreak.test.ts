import { expect, test } from '@jest/globals'
import { insertLineBreak } from '../src/parts/InsertLineBreak/InsertLineBreak.ts'

test('inserts a line break at the caret', () => {
  expect(insertLineBreak('ab', { end: 1, start: 1, value: 'ab' })).toStrictEqual({ caret: 2, prompt: 'a\nb' })
})

test('inserts a line break at the end when the caret is at the end', () => {
  expect(insertLineBreak('a', { end: 1, start: 1, value: 'a' })).toStrictEqual({ caret: 2, prompt: 'a\n' })
})

test('inserts a line break at the start', () => {
  expect(insertLineBreak('ab', { end: 0, start: 0, value: 'ab' })).toStrictEqual({ caret: 1, prompt: '\nab' })
})

test('replaces the selected text with the line break', () => {
  expect(insertLineBreak('one two three', { end: 8, start: 3, value: 'one two three' })).toStrictEqual({ caret: 4, prompt: 'one\nthree' })
})

test('handles a backward selection', () => {
  expect(insertLineBreak('abcd', { end: 1, start: 3, value: 'abcd' })).toStrictEqual({ caret: 2, prompt: 'a\nd' })
})

test('inserts a line break into an empty prompt', () => {
  expect(insertLineBreak('', undefined)).toStrictEqual({ caret: 1, prompt: '\n' })
})

test('inserts at the end when the caret is unknown', () => {
  expect(insertLineBreak('abc', undefined)).toStrictEqual({ caret: 4, prompt: 'abc\n' })
})

test('inserts at the end when the selection was read from another prompt', () => {
  // For example, a prompt from the history replaced the typed text.
  expect(insertLineBreak('recalled', { end: 1, start: 1, value: 'typed' })).toStrictEqual({ caret: 9, prompt: 'recalled\n' })
})

test('keeps a selection past the end inside the prompt', () => {
  expect(insertLineBreak('ab', { end: 9, start: 7, value: 'ab' })).toStrictEqual({ caret: 3, prompt: 'ab\n' })
})
