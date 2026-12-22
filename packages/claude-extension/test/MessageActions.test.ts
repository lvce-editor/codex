import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getForkSource } from '../src/parts/GetForkSource/GetForkSource.ts'
import { isMessageActionEnabled } from '../src/parts/IsMessageActionEnabled/IsMessageActionEnabled.ts'
import { closedMessageMenu, messageActions, messageActionsTitle } from '../src/parts/MessageActions/MessageActions.ts'
import { getMessageMenuSelectedIndex, moveMessageMenuSelection } from '../src/parts/MoveMessageMenuSelection/MoveMessageMenuSelection.ts'

const createTurn = (id: string, ids: Partial<Pick<ClaudeEntry, 'messageId' | 'promptId' | 'sessionId'>>): ClaudeEntry => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: id,
  rateLimit: null,
  status: 'completed',
  ...ids,
})

const withIds = (id: string, sessionId = 'session-1'): ClaudeEntry =>
  createTurn(id, {
    messageId: `${id}-reply`,
    promptId: `${id}-prompt`,
    sessionId,
  })

test('forks before the first prompt into a new session', () => {
  expect(getForkSource([withIds('turn-1')], 0)).toBeNull()
})

test('forks before a later prompt from the end of the turn before it', () => {
  const entries = [withIds('turn-1', 'session-a'), withIds('turn-2')]
  expect(getForkSource(entries, 1)).toStrictEqual({
    messageId: 'turn-1-reply',
    sessionId: 'session-a',
  })
})

test('cannot fork after a turn without a reply in a session', () => {
  const entries = [createTurn('turn-1', {}), withIds('turn-2')]
  expect(getForkSource(entries, 1)).toBeUndefined()
  expect(isMessageActionEnabled('fork', entries, 1, false)).toBe(false)
  expect(isMessageActionEnabled('rewind', entries, 1, false)).toBe(true)
  expect(isMessageActionEnabled('forkAndRewind', entries, 1, false)).toBe(false)
})

test('cannot rewind a prompt without its uuid', () => {
  const entries = [createTurn('turn-1', { sessionId: 'session-1' })]
  expect(isMessageActionEnabled('fork', entries, 0, false)).toBe(true)
  expect(isMessageActionEnabled('rewind', entries, 0, false)).toBe(false)
  expect(isMessageActionEnabled('forkAndRewind', entries, 0, false)).toBe(false)
})

test('runs no message action while Claude is busy', () => {
  const entries = [withIds('turn-1')]
  expect(isMessageActionEnabled('fork', entries, 0, true)).toBe(false)
  expect(isMessageActionEnabled('rewind', entries, 0, true)).toBe(false)
  expect(isMessageActionEnabled('rewind', entries, 3, false)).toBe(false)
})

test('moves the highlighted message action in a loop', () => {
  expect(moveMessageMenuSelection(0, 1)).toBe(1)
  expect(moveMessageMenuSelection(2, 1)).toBe(0)
  expect(moveMessageMenuSelection(0, -1)).toBe(2)
})

test('highlights the first message action with Down and the last with Up when none is highlighted', () => {
  expect(closedMessageMenu.selectedIndex).toBe(-1)
  expect(moveMessageMenuSelection(closedMessageMenu.selectedIndex, 1)).toBe(0)
  expect(moveMessageMenuSelection(closedMessageMenu.selectedIndex, -1)).toBe(2)
})

test('treats an out of range highlight as no highlight', () => {
  expect(getMessageMenuSelectedIndex(-1)).toBe(-1)
  expect(getMessageMenuSelectedIndex(3)).toBe(-1)
  expect(getMessageMenuSelectedIndex(1.5)).toBe(-1)
  expect(getMessageMenuSelectedIndex(1)).toBe(1)
  expect(moveMessageMenuSelection(5, 1)).toBe(0)
})

test('puts a separator before the rewind action only', () => {
  expect(messageActions.map((action) => Boolean(action.separatorBefore))).toStrictEqual([false, true, false])
  expect(messageActionsTitle).toBe('Fork or rewind')
})
