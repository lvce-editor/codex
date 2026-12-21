import { expect, test } from '@jest/globals'
import { getPendingToolIds } from '../src/parts/GetPendingToolIds/GetPendingToolIds.ts'

const card = (runId: string, toolUseId: string, submitting = false): { pending: { toolUseId: string }; runId: string; submitting: boolean } => ({
  pending: { toolUseId },
  runId,
  submitting,
})

test('returns the tool calls of the turn that wait for the user', () => {
  expect(getPendingToolIds('run-1', [card('run-1', 'tool-1'), null, card('run-1', 'tool-2')])).toEqual(['tool-1', 'tool-2'])
})

test('returns nothing when no card waits', () => {
  expect(getPendingToolIds('run-1', [null, null, null])).toEqual([])
})

test('ignores the cards of other turns', () => {
  expect(getPendingToolIds('run-1', [card('run-2', 'tool-1')])).toEqual([])
})

test('ignores a card whose answer is being sent', () => {
  expect(getPendingToolIds('run-1', [card('run-1', 'tool-1', true)])).toEqual([])
})

test('ignores a card without a tool call', () => {
  expect(getPendingToolIds('run-1', [card('run-1', '')])).toEqual([])
})
