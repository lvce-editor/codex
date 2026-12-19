import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ThinkingBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { getThinkingKey } from '../src/parts/GetThinkingKey/GetThinkingKey.ts'
import { getThinkingLabel } from '../src/parts/GetThinkingLabel/GetThinkingLabel.ts'
import { getThinkingSeconds } from '../src/parts/GetThinkingSeconds/GetThinkingSeconds.ts'
import { renderTimeline } from '../src/parts/Render/Render.ts'
import { renderThinkingBlock } from '../src/parts/RenderThinkingBlock/RenderThinkingBlock.ts'

type RenderedNode = Readonly<Record<string, unknown>>

interface Summary {
  readonly classNames: readonly string[]
  readonly texts: readonly string[]
}

const thinking = (extra: Partial<ThinkingBlock> = {}): ThinkingBlock => ({
  redacted: false,
  startedAt: 1,
  streaming: false,
  text: 'Weigh the options.',
  type: 'thinking',
  ...extra,
})

const isString = (value: unknown): value is string => typeof value === 'string'

// The class names and the texts of the nodes of a rendered row.
const summarize = (nodes: readonly RenderedNode[]): Summary => ({
  classNames: nodes.map((node) => node.className).filter(isString),
  texts: nodes.map((node) => node.text).filter(isString),
})

const summarizeTree = (node: TreeNode): Summary => summarize(flatten(node))

const turn = (expandedTools: readonly string[]): readonly RenderedNode[] =>
  renderTimeline(
    {
      blocks: [thinking({ durationMs: 2000 }), { text: 'Use option B.', type: 'text' }],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: 'Use option B.',
      prompt: 'Which option?',
      rateLimit: null,
      status: 'completed',
    } as unknown as ClaudeEntry,
    expandedTools,
  ).flatMap(flatten)

test('keys a thinking row by its turn and block position', () => {
  expect(getThinkingKey('run-1', 0)).toBe('thinking:run-1:0')
})

test('rounds the duration to whole seconds with a minimum of one second', () => {
  expect(getThinkingSeconds(0)).toBe(1)
  expect(getThinkingSeconds(400)).toBe(1)
  expect(getThinkingSeconds(1499)).toBe(1)
  expect(getThinkingSeconds(1500)).toBe(2)
  expect(getThinkingSeconds(12_600)).toBe(13)
})

test('labels a streaming thinking as Thinking while the turn runs', () => {
  expect(getThinkingLabel(thinking({ streaming: true }), 'running')).toBe('Thinking…')
})

test('labels a completed thinking with its duration', () => {
  expect(getThinkingLabel(thinking({ durationMs: 1200 }), 'completed')).toBe('Thought for 1s')
  expect(getThinkingLabel(thinking({ durationMs: 4800 }), 'running')).toBe('Thought for 5s')
})

test('labels a stopped thinking without a duration as Thought', () => {
  expect(getThinkingLabel(thinking({ streaming: true }), 'stopped')).toBe('Thought')
  expect(getThinkingLabel(thinking({ streaming: true }), 'completed')).toBe('Thought')
})

test('renders a collapsed row by default, without the thinking text', () => {
  const summary = summarizeTree(renderThinkingBlock(thinking({ durationMs: 2000 }), 'toggleTool:thinking:run-1:0', false, 'completed'))

  expect(summary.classNames).toContain('ClaudeTimelineItem ClaudeThinking')
  expect(summary.texts).toContain('Thought for 2s')
  expect(summary.texts).not.toContain('Weigh the options.')
})

test('renders the thinking text when the row is expanded', () => {
  const summary = summarizeTree(renderThinkingBlock(thinking({ durationMs: 2000 }), 'toggleTool:thinking:run-1:0', true, 'completed'))

  expect(summary.classNames).toContain('ClaudeTimelineItem ClaudeThinking ClaudeThinkingExpanded')
  expect(summary.texts).toContain('Weigh the options.')
})

test('marks a streaming row while the turn is running', () => {
  const summary = summarizeTree(renderThinkingBlock(thinking({ streaming: true }), 'toggleTool:thinking:run-1:0', false, 'running'))

  expect(summary.classNames).toContain('ClaudeTimelineItem ClaudeThinking ClaudeThinkingStreaming')
  expect(summary.texts).toContain('Thinking…')
})

test('renders a redacted thinking as a row without text or toggle', () => {
  const node = renderThinkingBlock(thinking({ durationMs: 1000, redacted: true, text: '' }), 'toggleTool:thinking:run-1:0', false, 'completed')
  const summary = summarizeTree(node)

  expect(summary.classNames).toContain('ClaudeTimelineItem ClaudeThinking ClaudeThinkingRedacted')
  expect(summary.texts).toContain('Thought for 1s')
  expect(node.node).not.toHaveProperty('onClick')
})

test('renders the thinking rows of a turn, expanded only when their key is saved', () => {
  const collapsed = summarize(turn([]))
  const expanded = summarize(turn(['thinking:run-1:0']))

  expect(collapsed.texts).toContain('Thought for 2s')
  expect(collapsed.texts).not.toContain('Weigh the options.')
  expect(expanded.texts).toContain('Weigh the options.')
  expect(expanded.classNames).toContain('ClaudeTimelineItem ClaudeThinking ClaudeThinkingExpanded')
})
