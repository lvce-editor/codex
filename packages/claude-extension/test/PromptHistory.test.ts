import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { addPromptHistoryEntry } from '../src/parts/AddPromptHistoryEntry/AddPromptHistoryEntry.ts'
import { getPromptHistoryKeyContext } from '../src/parts/GetPromptHistoryKeyContext/GetPromptHistoryKeyContext.ts'
import { getPromptHistoryTitle } from '../src/parts/GetPromptHistoryTitle/GetPromptHistoryTitle.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { emptyPromptHistory, maxPromptHistoryLength } from '../src/parts/PromptHistory/PromptHistory.ts'
import { recallPromptHistoryDown } from '../src/parts/RecallPromptHistoryDown/RecallPromptHistoryDown.ts'
import { recallPromptHistoryUp } from '../src/parts/RecallPromptHistoryUp/RecallPromptHistoryUp.ts'

test('records submitted prompts, skipping blank prompts and consecutive duplicates', () => {
  let history = addPromptHistoryEntry(emptyPromptHistory, 'first')
  history = addPromptHistoryEntry(history, ' '.repeat(3))
  history = addPromptHistoryEntry(history, 'first')
  history = addPromptHistoryEntry(history, 'second')
  expect(history.entries).toStrictEqual(['first', 'second'])
})

test('keeps only the newest prompts', () => {
  let filled = emptyPromptHistory
  for (let i = 0; i < maxPromptHistoryLength + 5; i++) {
    filled = addPromptHistoryEntry(filled, `prompt ${i}`)
  }
  expect(filled.entries).toHaveLength(maxPromptHistoryLength)
  expect(filled.entries[0]).toBe('prompt 5')
})

test('without entries, Arrow Up does nothing', () => {
  expect(recallPromptHistoryUp(emptyPromptHistory, 'draft')).toBeUndefined()
  expect(recallPromptHistoryDown(emptyPromptHistory)).toBeUndefined()
})

test('Arrow Up shows the newest prompt, then older ones, and stops at the oldest', () => {
  const history = addPromptHistoryEntry(addPromptHistoryEntry(emptyPromptHistory, 'older'), 'newer')
  const first = recallPromptHistoryUp(history, '')
  expect(first?.value).toBe('newer')
  const second = recallPromptHistoryUp(first!.history, 'newer')
  expect(second?.value).toBe('older')
  const third = recallPromptHistoryUp(second!.history, 'older')
  expect(third?.value).toBe('older')
})

test('Arrow Up does not replace a typed draft', () => {
  const history = addPromptHistoryEntry(emptyPromptHistory, 'sent')
  expect(recallPromptHistoryUp(history, 'draft')).toBeUndefined()
  expect(recallPromptHistoryUp(history, 'line one\nline two')).toBeUndefined()
})

test('Arrow Down at the newest prompt keeps it shown', () => {
  const history = addPromptHistoryEntry(emptyPromptHistory, 'sent')
  const up = recallPromptHistoryUp(history, '')
  expect(up?.value).toBe('sent')
  expect(recallPromptHistoryDown(up!.history)).toBeUndefined()
})

test('Arrow Down moves forward through the entries and stops at the newest', () => {
  const history = addPromptHistoryEntry(addPromptHistoryEntry(emptyPromptHistory, 'one'), 'two')
  const up1 = recallPromptHistoryUp(history, '')
  const up2 = recallPromptHistoryUp(up1!.history, 'two')
  expect(up2?.value).toBe('one')
  const down1 = recallPromptHistoryDown(up2!.history)
  expect(down1?.value).toBe('two')
  expect(recallPromptHistoryDown(down1!.history)).toBeUndefined()
})

test('a submitted prompt ends browsing', () => {
  const up = recallPromptHistoryUp(addPromptHistoryEntry(emptyPromptHistory, 'sent'), '')
  const after = addPromptHistoryEntry(up!.history, 'next')
  expect(after.index).toBe(-1)
  expect(recallPromptHistoryDown(after)).toBeUndefined()
})

const composerState = (prompt: string): ClaudeViewState => ({ ...createInitialState(), composerFocused: true, prompt })

test('Arrow Up is available in an empty composer, and in text only while browsing', () => {
  const history = addPromptHistoryEntry(emptyPromptHistory, 'sent')
  const state = composerState
  expect(getPromptHistoryKeyContext(state(''), history)['claude.promptHistoryUp']).toBe(true)
  expect(getPromptHistoryKeyContext(state('draft'), history)['claude.promptHistoryUp']).toBe(false)
  expect(getPromptHistoryKeyContext(state('line one\nline two'), history)['claude.promptHistoryUp']).toBe(false)
  const browsing = recallPromptHistoryUp(history, '')!.history
  expect(getPromptHistoryKeyContext(state('sent'), browsing)['claude.promptHistoryUp']).toBe(true)
  expect(getPromptHistoryKeyContext(state('sent'), browsing)['claude.promptHistoryDown']).toBe(true)
  expect(getPromptHistoryKeyContext(state('sent'), history)['claude.promptHistoryDown']).toBe(false)
  expect(getPromptHistoryKeyContext(state(''), emptyPromptHistory)['claude.promptHistoryUp']).toBe(false)
})

test('the tooltip of the prompt field tells the position of a recalled prompt', () => {
  const history = addPromptHistoryEntry(addPromptHistoryEntry(emptyPromptHistory, 'one'), 'two')
  expect(getPromptHistoryTitle(history)).toBe('')
  const up = recallPromptHistoryUp(history, '')
  expect(getPromptHistoryTitle(up!.history)).toBe('Recalled prompt 2 of 2. Arrow Down shows a newer prompt.')
  const older = recallPromptHistoryUp(up!.history, 'two')
  expect(getPromptHistoryTitle(older!.history)).toBe('Recalled prompt 1 of 2. Arrow Down shows a newer prompt.')
})
