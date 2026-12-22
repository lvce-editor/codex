import { expect, test } from '@jest/globals'
import type { OutputBlock, TextBlock, ThinkingBlock, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { mergeThinkingBlocks } from '../src/parts/MergeThinkingBlocks/MergeThinkingBlocks.ts'

// Extra fields may be undefined, such as a missing duration of a streaming block.
const thinking = (text: string, extra: Readonly<Record<string, unknown>> = {}): ThinkingBlock => ({
  durationMs: 1000,
  redacted: false,
  startedAt: 0,
  streaming: false,
  text,
  type: 'thinking',
  ...extra,
})

const answerBlock = (): TextBlock => ({ text: 'Answer.', type: 'text' })

const tool = (id: string): ToolBlock => ({ id, input: '{}', name: 'Read', result: '', status: 'done', type: 'tool' }) as unknown as ToolBlock

const blocksOf = (rows: ReturnType<typeof mergeThinkingBlocks>): readonly OutputBlock[] => rows.map((row) => row.block)

test('merges adjacent thinking blocks into one row that keeps the first index', () => {
  const first = thinking('First.', { durationMs: 1000 })
  const second = thinking('Second.', { durationMs: 2000, startedAt: 5 })
  const answer = answerBlock()
  const rows = mergeThinkingBlocks([first, second, answer])
  expect(rows).toHaveLength(2)
  expect(rows[0].index).toBe(0)
  expect(rows[1]).toStrictEqual({ block: answer, index: 2 })
  expect(rows[0].block).toStrictEqual({
    durationMs: 3000,
    redacted: false,
    startedAt: 0,
    streaming: false,
    text: 'First.\n\nSecond.',
    type: 'thinking',
  })
})

test('does not merge thinking blocks across a tool call or text', () => {
  const blocks = [thinking('One.'), tool('tool-1'), thinking('Two.'), answerBlock(), thinking('Three.')]
  expect(blocksOf(mergeThinkingBlocks(blocks))).toStrictEqual([blocks[0], blocks[1], blocks[2], blocks[3], blocks[4]])
})

test('does not merge thinking blocks of different subagents', () => {
  const main = thinking('Main.', { parentToolUseId: undefined })
  const subagent = thinking('Subagent.', { parentToolUseId: 'agent-1' })
  const otherSubagent = thinking('Other.', { parentToolUseId: 'agent-2' })
  expect(blocksOf(mergeThinkingBlocks([main, subagent, otherSubagent]))).toStrictEqual([main, subagent, otherSubagent])
})

test('merges the thinking blocks of one subagent and keeps its parent', () => {
  const first = thinking('Inner one.', { parentToolUseId: 'agent-1' })
  const second = thinking('Inner two.', { durationMs: 500, parentToolUseId: 'agent-1' })
  const [row] = mergeThinkingBlocks([first, second])
  expect(row.block).toStrictEqual(expect.objectContaining({ parentToolUseId: 'agent-1', text: 'Inner one.\n\nInner two.' }))
})

test('hides a short thinking block without text when the turn has other blocks', () => {
  const short = thinking('', { durationMs: 900 })
  const answer = answerBlock()
  expect(mergeThinkingBlocks([short, answer])).toStrictEqual([{ block: answer, index: 1 }])
})

test('hides a thinking block without text and without duration', () => {
  const unknown = thinking('', { durationMs: undefined })
  const answer = answerBlock()
  expect(blocksOf(mergeThinkingBlocks([unknown, answer]))).toStrictEqual([answer])
})

test('keeps a short redacted thinking block without text', () => {
  const redacted = thinking('', { durationMs: 300, redacted: true })
  const answer = answerBlock()
  expect(blocksOf(mergeThinkingBlocks([redacted, answer]))).toStrictEqual([redacted, answer])
})

test('keeps a long thinking block without text', () => {
  const long = thinking('', { durationMs: 20_000 })
  const answer = answerBlock()
  expect(blocksOf(mergeThinkingBlocks([long, answer]))).toStrictEqual([long, answer])
})

test('keeps a short thinking block that has text', () => {
  const short = thinking('Quick.', { durationMs: 300 })
  const answer = answerBlock()
  expect(blocksOf(mergeThinkingBlocks([short, answer]))).toStrictEqual([short, answer])
})

test('keeps a still streaming thinking block without text', () => {
  const streaming = thinking('', { durationMs: undefined, streaming: true })
  const answer = answerBlock()
  expect(blocksOf(mergeThinkingBlocks([streaming, answer]))).toStrictEqual([streaming, answer])
})

test('keeps the only block of a turn even when it is a short empty thinking', () => {
  const only = thinking('', { durationMs: undefined })
  expect(blocksOf(mergeThinkingBlocks([only]))).toStrictEqual([only])
})

test('merges a streaming thinking block into a streaming row without a duration', () => {
  const done = thinking('Done.', { durationMs: 2000 })
  const streaming = thinking('Still', { durationMs: undefined, streaming: true })
  const [row] = mergeThinkingBlocks([done, streaming])
  expect(row.block).toStrictEqual(expect.objectContaining({ streaming: true, text: 'Done.\n\nStill' }))
  expect(row.block).not.toHaveProperty('durationMs')
})

test('merges redacted blocks only when both are redacted', () => {
  const redacted = thinking('', { durationMs: 1000, redacted: true })
  const [allRedacted] = mergeThinkingBlocks([redacted, thinking('', { durationMs: 1000, redacted: true })])
  expect(allRedacted.block).toStrictEqual(expect.objectContaining({ redacted: true }))
  const [partly] = mergeThinkingBlocks([redacted, thinking('Visible.', { durationMs: 1000 })])
  expect(partly.block).toStrictEqual(expect.objectContaining({ redacted: false, text: 'Visible.' }))
})

test('returns the same blocks when there is nothing to merge or hide', () => {
  const blocks = [thinking('One.'), answerBlock()]
  expect(blocksOf(mergeThinkingBlocks(blocks))).toStrictEqual(blocks)
  expect(mergeThinkingBlocks(blocks)[0].block).toBe(blocks[0])
})
