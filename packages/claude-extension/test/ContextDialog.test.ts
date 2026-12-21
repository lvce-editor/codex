// cspell:ignore autocompact

import { expect, test } from '@jest/globals'
import type { ContextUsage } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { closedContextDialog, contextEmptyText, contextEmptyTitle } from '../src/parts/ContextDialog/ContextDialog.ts'
import { formatContextTokens, formatContextTotal } from '../src/parts/FormatContextTokens/FormatContextTokens.ts'
import { getContextUsageRows } from '../src/parts/GetContextUsageRows/GetContextUsageRows.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isDialogOpen } from '../src/parts/IsDialogOpen/IsDialogOpen.ts'
import { render } from '../src/parts/Render/Render.ts'
import { getDialogFocusableNames } from '../src/parts/RenderDialogs/RenderDialogs.ts'

// The context usage of the Claude Code VS Code extension screenshot: Opus 5.5
// with 36.1k of 400k tokens.
const usage: ContextUsage = {
  categories: [
    { id: 'system_prompt', kind: 'used', name: 'System prompt', tokens: 3400 },
    { id: 'system_tools', kind: 'used', name: 'System tools', tokens: 12_700 },
    { id: 'system_tools_deferred', kind: 'deferred', name: 'System tools (deferred)', tokens: 13_602 },
    { id: 'mcp_tools', kind: 'used', name: 'MCP tools', tokens: 6600 },
    { id: 'skills', kind: 'used', name: 'Skills', tokens: 7600 },
    { id: 'memory_files', kind: 'used', name: 'Memory files', tokens: 0 },
    { id: 'messages', kind: 'used', name: 'Messages', tokens: 4100 },
    { id: 'autocompact_buffer', kind: 'buffer', name: 'Autocompact buffer', tokens: 33_000 },
    { id: 'free_space', kind: 'free', name: 'Free space', tokens: 330_900 },
  ],
  error: '',
  maxTokens: 400_000,
  model: 'claude-opus-5-5',
  percentage: 9,
  totalTokens: 36_100,
}

const withDialog = (dialog: Partial<ClaudeViewState['contextDialog']>): ClaudeViewState => ({
  ...createInitialState(),
  contextDialog: { ...closedContextDialog, visible: true, ...dialog },
})

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('formats token counts like the Claude Code VS Code extension', () => {
  expect(formatContextTokens(0)).toBe('0')
  expect(formatContextTokens(812.4)).toBe('812')
  expect(formatContextTokens(3400)).toBe('3.4k')
  expect(formatContextTokens(33_000)).toBe('33.0k')
  expect(formatContextTokens(942_704)).toBe('942.7k')
  expect(formatContextTokens(1_250_000)).toBe('1.3M')
  expect(formatContextTokens(400_000, true)).toBe('400k')
  expect(formatContextTokens(1_000_000, true)).toBe('1M')
  expect(formatContextTokens(36_100, true)).toBe('36.1k')
  expect(formatContextTotal(36_100, 400_000, 9)).toBe('36.1k / 400k tokens (9%)')
  expect(formatContextTotal(24_296, 1_000_000, 2)).toBe('24.3k / 1M tokens (2%)')
  expect(formatContextTotal(500, 0, 0)).toBe('500 tokens')
})

test('orders the categories like the bar and leaves out deferred and empty ones', () => {
  expect(getContextUsageRows(usage)).toStrictEqual([
    { colorClassName: 'ClaudeContextColorSystemPrompt', name: 'System prompt', percent: '0.8%', share: 0.85, tokens: '3.4k' },
    { colorClassName: 'ClaudeContextColorSystemTools', name: 'System tools', percent: '3.2%', share: 3.175, tokens: '12.7k' },
    { colorClassName: 'ClaudeContextColorMcpTools', name: 'MCP tools', percent: '1.6%', share: 1.65, tokens: '6.6k' },
    { colorClassName: 'ClaudeContextColorSkills', name: 'Skills', percent: '1.9%', share: 1.9, tokens: '7.6k' },
    { colorClassName: 'ClaudeContextColorMessages', name: 'Messages', percent: '1.0%', share: 1.025, tokens: '4.1k' },
    { colorClassName: 'ClaudeContextColorFree', name: 'Free space', percent: '82.7%', share: 82.725, tokens: '330.9k' },
    { colorClassName: 'ClaudeContextColorBuffer', name: 'Autocompact buffer', percent: '8.3%', share: 8.25, tokens: '33.0k' },
  ])
  // Unknown categories have a neutral color, and without the size of the
  // context window there are no percentages.
  expect(getContextUsageRows({ ...usage, categories: [{ id: 'other', kind: 'used', name: 'Other', tokens: 10 }], maxTokens: 0 })).toStrictEqual([
    { colorClassName: 'ClaudeContextColorOther', name: 'Other', percent: '', share: 0, tokens: '10' },
  ])
})

test('renders no dialog while it is closed', () => {
  const state = createInitialState()
  expect(findByClass(state, 'ClaudeContextDialog')).toHaveLength(0)
  expect(isDialogOpen(state)).toBe(false)
})

test('renders the model, the used tokens, the bar and the categories', () => {
  const state = withDialog({ usage })
  const [dialog] = findByClass(state, 'ClaudeContextDialog')
  expect(dialog).toMatchObject({ ariaLabel: 'Context usage', ariaModal: true, role: 'dialog' })
  expect(isDialogOpen(state)).toBe(true)
  const texts = getTexts(state)
  for (const text of [
    'Context usage',
    'Opus 5.5',
    '36.1k / 400k tokens (9%)',
    'Compact',
    'Category',
    'Tokens',
    '%',
    'Free space',
    '330.9k',
    '82.7%',
  ]) {
    expect(texts).toContain(text)
  }
  expect(texts).not.toContain('System tools (deferred)')
  expect(findByClass(state, 'ClaudeContextBar')[0]).toMatchObject({ ariaValueNow: 9, role: 'progressbar' })
  expect(findByClass(state, 'ClaudeContextBarSegment')).toHaveLength(7)
  expect(findByClass(state, 'ClaudeContextBarSegment')[0]).toMatchObject({ width: '0.85%' })
  // The header row and a row for each category.
  expect(findByClass(state, 'ClaudeContextRow')).toHaveLength(8)
  expect(findByClass(state, 'ClaudeContextSwatch')).toHaveLength(7)
  expect(findByClass(state, 'ClaudeContextEmpty')).toHaveLength(0)
  // Tab moves between the close button and the Compact button.
  expect(getDialogFocusableNames(state)).toStrictEqual(['closeContextDialog', 'compactContext'])
})

test('renders an empty state before the first prompt', () => {
  const state = withDialog({ noSession: true })
  expect(findByClass(state, 'ClaudeContextEmpty')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining([contextEmptyTitle, contextEmptyText]))
  expect(findByClass(state, 'ClaudeContextError')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeContextCompact')).toHaveLength(0)
  expect(getDialogFocusableNames(state)).toStrictEqual(['closeContextDialog'])
})

test('renders loading and error states', () => {
  expect(getTexts(withDialog({ loading: true }))).toContain('Loading context usage…')
  const failed = withDialog({ error: 'The node process could not start.' })
  expect(findByClass(failed, 'ClaudeContextError')).toHaveLength(1)
  expect(getTexts(failed)).toContain('Couldn’t load context usage: The node process could not start.')
  expect(getDialogFocusableNames(failed)).toStrictEqual(['closeContextDialog', 'retryContextUsage'])
  const cliError = withDialog({ usage: { ...usage, categories: [], error: 'Unknown request' } })
  expect(getTexts(cliError)).toContain('Couldn’t load context usage: Unknown request')
  expect(findByClass(cliError, 'ClaudeContextCompact')).toHaveLength(0)
})
