import { expect, test } from '@jest/globals'
import {
  footnoteClickPrefix,
  getFootnoteIdPrefix,
  getFootnoteNoteId,
  getFootnoteReferenceId,
  isFootnoteElementId,
} from '../src/parts/FootnoteIds/FootnoteIds.ts'

test('names the entry and the text block in the id prefix', () => {
  expect(getFootnoteIdPrefix('run-1', 0)).toBe('ClaudeFootnote-run-1-0')
  expect(getFootnoteIdPrefix('run-2', 3)).toBe('ClaudeFootnote-run-2-3')
})

test('replaces characters that would break a #id selector', () => {
  expect(getFootnoteIdPrefix('session:a.b c#d', 1)).toBe('ClaudeFootnote-session_a_b_c_d-1')
})

test('creates the ids of a reference and of a note', () => {
  expect(getFootnoteReferenceId('ClaudeFootnote-run-1-0', 2)).toBe('ClaudeFootnote-run-1-0-ref-2')
  expect(getFootnoteNoteId('ClaudeFootnote-run-1-0', 2)).toBe('ClaudeFootnote-run-1-0-note-2')
  expect(footnoteClickPrefix).toBe('footnote:')
})

test('accepts only footnote ids as click targets', () => {
  const noteId = getFootnoteNoteId(getFootnoteIdPrefix('run-1', 0), 1)
  expect(isFootnoteElementId(noteId)).toBe(true)
  expect(isFootnoteElementId('ClaudeInput')).toBe(false)
  expect(isFootnoteElementId('ClaudeFootnote-x, .ClaudeInput')).toBe(false)
  expect(isFootnoteElementId('ClaudeFootnote-')).toBe(false)
})
