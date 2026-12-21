import { expect, test } from '@jest/globals'
import type { ClaudeEntry, CompactBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { formatTokenCount } from '../src/parts/FormatTokenCount/FormatTokenCount.ts'
import { getCompactKey } from '../src/parts/GetCompactKey/GetCompactKey.ts'
import { getCompactLabel } from '../src/parts/GetCompactLabel/GetCompactLabel.ts'
import { getSessionText } from '../src/parts/GetSessionText/GetSessionText.ts'
import { renderTimeline } from '../src/parts/Render/Render.ts'
import { renderCompactBoundary } from '../src/parts/RenderCompactBoundary/RenderCompactBoundary.ts'

type RenderedNode = Readonly<Record<string, unknown>>

const compact = (extra: Partial<CompactBlock> = {}): CompactBlock => ({
  preTokens: 36_000,
  summary: 'The user asked to rename the parser.',
  trigger: 'manual',
  type: 'compact',
  ...extra,
})

const isString = (value: unknown): value is string => typeof value === 'string'

const texts = (nodes: readonly RenderedNode[]): readonly string[] => nodes.map((node) => node.text).filter(isString)

const classNames = (nodes: readonly RenderedNode[]): readonly string[] => nodes.map((node) => node.className).filter(isString)

const entry = (blocks: ClaudeEntry['blocks']): ClaudeEntry =>
  ({
    blocks,
    error: '',
    errorDetail: '',
    errorKind: '',
    id: 'run-1',
    output: '',
    prompt: '/compact',
    rateLimit: null,
    status: 'completed',
  }) as unknown as ClaudeEntry

test('formats token counts like the Claude Code VS Code extension', () => {
  expect(formatTokenCount(0)).toBe('0')
  expect(formatTokenCount(800)).toBe('800')
  expect(formatTokenCount(999)).toBe('999')
  expect(formatTokenCount(1000)).toBe('1k')
  expect(formatTokenCount(36_000)).toBe('36k')
  expect(formatTokenCount(36_104)).toBe('36k')
  expect(formatTokenCount(167_400)).toBe('167k')
  expect(formatTokenCount(999_499)).toBe('999k')
  expect(formatTokenCount(999_500)).toBe('1M')
  expect(formatTokenCount(1_250_000)).toBe('1.3M')
})

test('labels a compaction with its trigger and token count', () => {
  expect(getCompactLabel(compact())).toBe('Compacted · manual · from 36k tokens')
  expect(getCompactLabel(compact({ preTokens: 545_164, trigger: 'auto' }))).toBe('Compacted · auto · from 545k tokens')
})

test('leaves out a missing trigger or token count from the label', () => {
  expect(getCompactLabel(compact({ trigger: '' }))).toBe('Compacted · from 36k tokens')
  expect(getCompactLabel(compact({ preTokens: 0 }))).toBe('Compacted · manual')
  expect(getCompactLabel(compact({ preTokens: 0, trigger: '' }))).toBe('Compacted')
})

test('keys a compaction by its turn and block position', () => {
  expect(getCompactKey('run-1', 0)).toBe('compact:run-1:0')
})

test('renders a collapsed separator with an arrow when there is a summary', () => {
  const node = renderCompactBoundary(compact(), 'toggleTool:compact:run-1:0', false)
  const nodes = flatten(node)
  const button = nodes.find((item) => item.className === 'ClaudeCompactToggle')

  expect(texts(nodes)).toContain('Compacted · manual · from 36k tokens')
  expect(texts(nodes)).not.toContain('The user asked to rename the parser.')
  expect(classNames(nodes)).toContain('ClaudeAgentChevron')
  expect(button).toMatchObject({ ariaExpanded: false, name: 'toggleTool:compact:run-1:0', onClick: 'handleClick' })
})

test('renders the summary when the separator is expanded', () => {
  const nodes = flatten(renderCompactBoundary(compact(), 'toggleTool:compact:run-1:0', true))

  expect(texts(nodes)).toContain('The user asked to rename the parser.')
  expect(classNames(nodes)).toContain('ClaudeAgentChevron ClaudeAgentChevronExpanded')
  expect(classNames(nodes)).toContain('ClaudeCompactBoundary ClaudeCompactBoundaryExpanded')
})

test('renders a separator without a button or arrow when there is no summary', () => {
  const node = renderCompactBoundary(compact({ summary: '' }), 'toggleTool:compact:run-1:0', true)
  const nodes = flatten(node)

  expect(node.node).toMatchObject({ ariaLabel: 'Compacted · manual · from 36k tokens', role: 'separator' })
  expect(texts(nodes)).toContain('Compacted · manual · from 36k tokens')
  expect(classNames(nodes)).not.toContain('ClaudeCompactToggle')
  expect(classNames(nodes)).not.toContain('ClaudeAgentChevron')
})

test('renders the compaction of a turn, expanded only when its key is saved', () => {
  const collapsed = renderTimeline(entry([compact()]), []).flatMap(flatten)
  const expanded = renderTimeline(entry([compact()]), ['compact:run-1:0']).flatMap(flatten)

  expect(texts(collapsed)).toContain('Compacted · manual · from 36k tokens')
  expect(texts(collapsed)).not.toContain('The user asked to rename the parser.')
  expect(texts(expanded)).toContain('The user asked to rename the parser.')
})

test('exports a compaction as its label, without the summary', () => {
  const entries = [entry([compact()])]
  expect(getSessionText(entries)).toBe('> /compact\n\nCompacted · manual · from 36k tokens\n')
})
