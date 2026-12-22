import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ContextUsageInfo } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { applyRunSnapshot } from '../src/parts/ApplyRunSnapshot/ApplyRunSnapshot.ts'
import { defaultSettings } from '../src/parts/ClaudeSettings/ClaudeSettings.ts'
import { getContextUsagePercentage } from '../src/parts/GetContextUsagePercentage/GetContextUsagePercentage.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

// 200,000 tokens without 20,000 output tokens and the 13,000 token buffer.
const usableTokens = 167_000

const createEntry = (id: string, contextUsage?: ContextUsageInfo): ClaudeEntry => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: 'Question',
  rateLimit: null,
  status: 'completed',
  ...(contextUsage && { contextUsage }),
})

const usage = (usedTokens: number, contextWindow = 200_000, maxOutputTokens = 32_000): ContextUsageInfo => ({
  contextWindow,
  maxOutputTokens,
  usedTokens,
})

const findContextUsage = (entries: readonly ClaudeEntry[], threshold: number): readonly Record<string, unknown>[] => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries,
    settings: { ...defaultSettings, contextUsageThreshold: threshold },
  }
  return render(state).filter((node) => node.className === 'ClaudeContextUsage')
}

const percentageOf = (...usages: readonly (ContextUsageInfo | undefined)[]): number | undefined =>
  getContextUsagePercentage(usages.map((item, index) => createEntry(String(index), item)))?.percentage

test('measures the tokens against the context before auto-compact', () => {
  expect(percentageOf(usage(usableTokens * 0.6))).toBeCloseTo(60)
  // A small output limit leaves more of the window.
  expect(percentageOf(usage(83_500, 100_000, 4000))).toBeCloseTo(100)
  expect(percentageOf(usage(usableTokens * 2))).toBe(100)
  expect(percentageOf(usage(0))).toBe(0)
})

test('has no context usage while the tokens or the context window are unknown', () => {
  expect(percentageOf()).toBeUndefined()
  expect(percentageOf(undefined)).toBeUndefined()
  expect(percentageOf(usage(-1))).toBeUndefined()
  expect(percentageOf(usage(1000, 0, 0))).toBeUndefined()
  // A window too small for the reserved tokens.
  expect(percentageOf(usage(1000, 20_000, 32_000))).toBeUndefined()
})

test('uses the latest reported tokens and context window', () => {
  // The running turn reported its tokens, but no result yet.
  const earlier = usage(usableTokens * 0.2)
  const running = usage(usableTokens * 0.7, 0, 0)
  expect(percentageOf(earlier, running)).toBeCloseTo(70)
  // A new turn that has not reported anything yet keeps the previous usage.
  expect(percentageOf(earlier, running, undefined)).toBeCloseTo(70)
  const unreported = usage(-1, 0, 0)
  expect(percentageOf(earlier, running, unreported)).toBeCloseTo(70)
  // A compacted conversation uses no context.
  const compacted = usage(0, 0, 0)
  expect(percentageOf(earlier, running, compacted)).toBe(0)
})

test('keeps the context usage of a snapshot on its entry', () => {
  const entry = createEntry('1')
  const snapshot = {
    blocks: [],
    error: '',
    errorDetail: '',
    errorKind: '',
    id: '1',
    output: '',
    rateLimit: null,
    sessionId: 'session-1',
    status: 'completed',
    version: 1,
  } as const
  expect(applyRunSnapshot(entry, { ...snapshot, contextUsage: usage(100) }).contextUsage).toStrictEqual(usage(100))
  // A node process older than the indicator reports none.
  expect(applyRunSnapshot(entry, snapshot)).not.toHaveProperty('contextUsage')
  expect(applyRunSnapshot(entry, { ...snapshot, contextUsage: null })).not.toHaveProperty('contextUsage')
})

test('shows the context usage once more than the threshold is used', () => {
  const entries = [createEntry('1', usage(usableTokens * 0.6))]
  expect(findContextUsage(entries, 50)).toStrictEqual([
    expect.objectContaining({
      ariaLabel: '60% context used',
      title: '40% of context remaining until auto-compact.',
    }),
  ])
  expect(render({ ...createInitialState(), entries }).some((node) => (node as { readonly text?: unknown }).text === '60%')).toBe(true)
  expect(findContextUsage(entries, 80)).toStrictEqual([])
  expect(findContextUsage(entries, 60)).toStrictEqual([])
  const empty = [createEntry('1', usage(0))]
  expect(findContextUsage(empty, 0)).toStrictEqual([])
  const almostEmpty = [createEntry('1', usage(1))]
  expect(findContextUsage(almostEmpty, 0)).toHaveLength(1)
  expect(findContextUsage([], 0)).toStrictEqual([])
})
