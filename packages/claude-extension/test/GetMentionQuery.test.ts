import { expect, test } from '@jest/globals'
import { getMentionQuery } from '../src/parts/GetMentionQuery/GetMentionQuery.ts'

test('returns the text after an @ at the start of the prompt', () => {
  expect(getMentionQuery('@')).toBe('')
  expect(getMentionQuery('@mat')).toBe('mat')
})

test('returns the text after an @ that starts the last word', () => {
  expect(getMentionQuery('Explain @mat')).toBe('mat')
  expect(getMentionQuery('Explain\n@ma')).toBe('ma')
})

test('does not treat an @ inside a word as a mention', () => {
  expect(getMentionQuery('a@b.com')).toBeUndefined()
  expect(getMentionQuery('Mail a@b')).toBeUndefined()
})

test('does not treat an @ that is followed by a space as a mention being typed', () => {
  expect(getMentionQuery('Explain @math.js ')).toBeUndefined()
  expect(getMentionQuery('Explain')).toBeUndefined()
})
