import { expect, test } from '@jest/globals'
import {
  addMention,
  addTrailingMention,
  applyMentionInput,
  getPromptEdit,
  getPromptSegments,
  getValidMentions,
  isMentionAt,
  updateMentionRanges,
} from '../src/parts/PromptMentions/PromptMentions.ts'

const math = { end: 16, start: 8 }

test('isMentionAt accepts an @ mention at the start of a word followed by whitespace or the end', () => {
  expect(isMentionAt('Explain @math.js ', math)).toBe(true)
  expect(isMentionAt('Explain @math.js', math)).toBe(true)
  expect(isMentionAt('Explain @math.js\nnext', math)).toBe(true)
  expect(isMentionAt('Read @"docs/My Notes.md" ', { end: 24, start: 5 })).toBe(true)
})

test('isMentionAt rejects text that is no longer a mention', () => {
  // Typed right after or right before the mention.
  expect(isMentionAt('Explain @math.jsx', math)).toBe(false)
  expect(isMentionAt('Explainx@math.js', math)).toBe(false)
  // Changed text, out of range and a lone @.
  expect(isMentionAt('Explain @ma h.js', math)).toBe(false)
  expect(isMentionAt('Explain', math)).toBe(false)
  expect(isMentionAt('@ ', { end: 1, start: 0 })).toBe(false)
  expect(isMentionAt('Read @"docs/My Notes.md ', { end: 23, start: 5 })).toBe(false)
})

test('getPromptEdit finds the replaced part from the common prefix and suffix', () => {
  expect(getPromptEdit('abc', 'abc')).toStrictEqual({ newEnd: 3, oldEnd: 3, start: 3 })
  expect(getPromptEdit('abcd', 'abd')).toStrictEqual({ newEnd: 2, oldEnd: 3, start: 2 })
  expect(getPromptEdit('ab', 'axb')).toStrictEqual({ newEnd: 2, oldEnd: 1, start: 1 })
  // A repeated character is deleted at the latest position.
  expect(getPromptEdit('@ss', '@s')).toStrictEqual({ newEnd: 2, oldEnd: 3, start: 2 })
  expect(getPromptEdit('hello', '')).toStrictEqual({ newEnd: 0, oldEnd: 5, start: 0 })
})

test('updateMentionRanges moves a mention after text typed before it', () => {
  expect(updateMentionRanges('Explain @math.js ', 'Please explain @math.js ', [math])).toStrictEqual([{ end: 23, start: 15 }])
  expect(updateMentionRanges('Explain @math.js ', 'Ex @math.js ', [math])).toStrictEqual([{ end: 11, start: 3 }])
})

test('updateMentionRanges keeps a mention when text is typed after it', () => {
  expect(updateMentionRanges('Explain @math.js ', 'Explain @math.js please', [math])).toStrictEqual([math])
  // Deleting the space after the mention keeps it.
  expect(updateMentionRanges('Explain @math.js ', 'Explain @math.js', [math])).toStrictEqual([math])
})

test('updateMentionRanges turns an edited mention into plain text', () => {
  // Typed into the middle of the mention.
  expect(updateMentionRanges('Explain @math.js ', 'Explain @ma-th.js ', [math])).toStrictEqual([])
  // Typed right after the mention, without a space.
  expect(updateMentionRanges('Explain @math.js', 'Explain @math.jsx', [math])).toStrictEqual([])
  // Typed right before the @.
  expect(updateMentionRanges('Explain @math.js ', 'Explainx@math.js ', [math])).toStrictEqual([])
  // Replaced as a whole.
  expect(updateMentionRanges('Explain @math.js ', '', [math])).toStrictEqual([])
})

test('updateMentionRanges updates several mentions', () => {
  const prompt = '@a.js and @b.js '
  const mentions = [
    { end: 5, start: 0 },
    { end: 15, start: 10 },
  ]
  expect(updateMentionRanges(prompt, '@a.jsx and @b.js ', mentions)).toStrictEqual([{ end: 16, start: 11 }])
  expect(updateMentionRanges(prompt, '@a.js or @b.js ', mentions)).toStrictEqual([
    { end: 5, start: 0 },
    { end: 14, start: 9 },
  ])
})

test('addMention replaces the mentions it overlaps and keeps the order', () => {
  expect(addMention([{ end: 20, start: 15 }], { end: 5, start: 0 })).toStrictEqual([
    { end: 5, start: 0 },
    { end: 20, start: 15 },
  ])
  expect(addMention([{ end: 8, start: 0 }], { end: 9, start: 0 })).toStrictEqual([{ end: 9, start: 0 }])
})

test('addTrailingMention adds the mention before the trailing space of the prompt', () => {
  expect(addTrailingMention('Explain @mat', 'Explain @math.js ', [], '@math.js')).toStrictEqual([math])
  expect(addTrailingMention('', '@"My Notes.md" ', [], '@"My Notes.md"')).toStrictEqual([{ end: 14, start: 0 }])
  // The mentions before it stay.
  expect(addTrailingMention('@a.js and @b', '@a.js and @b.js ', [{ end: 5, start: 0 }], '@b.js')).toStrictEqual([
    { end: 5, start: 0 },
    { end: 15, start: 10 },
  ])
  // A mention that the picker completed again is not added twice.
  expect(addTrailingMention('Explain @math.js', 'Explain @math.js ', [math], '@math.js')).toStrictEqual([math])
})

test('addTrailingMention adds nothing when the prompt does not end with the reference', () => {
  expect(addTrailingMention('', 'Explain ', [], '@math.js')).toStrictEqual([])
})

test('applyMentionInput removes the whole mention on Backspace at its end', () => {
  expect(applyMentionInput('Explain @math.js', 'Explain @math.j', [math])).toStrictEqual({ mentions: [], prompt: 'Explain ', replaced: true })
  // A mention in the middle of the prompt; the mentions after it move.
  expect(
    applyMentionInput('@a.js @b.js and', '@a.j @b.js and', [
      { end: 5, start: 0 },
      { end: 11, start: 6 },
    ]),
  ).toStrictEqual({ mentions: [{ end: 6, start: 1 }], prompt: ' @b.js and', replaced: true })
  // A quoted path, whose last character is the closing quote.
  expect(applyMentionInput('Read @"My Notes.md"', 'Read @"My Notes.md', [{ end: 19, start: 5 }])).toStrictEqual({
    mentions: [],
    prompt: 'Read ',
    replaced: true,
  })
})

test('applyMentionInput deletes the space after a mention as usual', () => {
  expect(applyMentionInput('Explain @math.js ', 'Explain @math.js', [math])).toStrictEqual({
    mentions: [math],
    prompt: 'Explain @math.js',
    replaced: false,
  })
})

test('applyMentionInput turns a mention into plain text when another character of it is deleted or typed', () => {
  expect(applyMentionInput('Explain @math.js ', 'Explain @mth.js ', [math])).toStrictEqual({
    mentions: [],
    prompt: 'Explain @mth.js ',
    replaced: false,
  })
  expect(applyMentionInput('Explain @math.js ', 'Explain @ma-th.js ', [math])).toStrictEqual({
    mentions: [],
    prompt: 'Explain @ma-th.js ',
    replaced: false,
  })
})

test('applyMentionInput leaves ordinary typing unchanged', () => {
  expect(applyMentionInput('Hello', 'Hell', [])).toStrictEqual({ mentions: [], prompt: 'Hell', replaced: false })
  expect(applyMentionInput('Explain @math.js now', 'Explain @math.js no', [math])).toStrictEqual({
    mentions: [math],
    prompt: 'Explain @math.js no',
    replaced: false,
  })
})

test('getValidMentions drops stale and overlapping ranges', () => {
  expect(getValidMentions('Explain @math.js', [math, { end: 40, start: 30 }, { end: 16, start: 9 }])).toStrictEqual([math])
})

test('getPromptSegments splits the prompt into text and mentions', () => {
  expect(getPromptSegments('Explain @math.js now', [math])).toStrictEqual([
    { mention: false, text: 'Explain ' },
    { mention: true, text: '@math.js' },
    { mention: false, text: ' now' },
  ])
  expect(getPromptSegments('@math.js', [{ end: 8, start: 0 }])).toStrictEqual([{ mention: true, text: '@math.js' }])
  expect(getPromptSegments('Explain @math.js', [])).toStrictEqual([])
})
