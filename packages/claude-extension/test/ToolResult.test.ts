import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getToolResultPreview } from '../src/parts/GetToolResultPreview/GetToolResultPreview.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isToolResultClamped } from '../src/parts/IsToolResultClamped/IsToolResultClamped.ts'
import { render } from '../src/parts/Render/Render.ts'
import { getToolResultKey } from '../src/parts/RenderToolResult/RenderToolResult.ts'
import { stripAnsi } from '../src/parts/StripAnsi/StripAnsi.ts'

const escape = '\u{1B}'
const bell = '\u{7}'
const red = `${escape}[31m`
const reset = `${escape}[0m`

const numberedLines = (count: number): string => Array.from({ length: count }, (_, index) => `line ${index}`).join('\n')

const createBash = (overrides: Partial<ToolBlock> = {}): ToolBlock => ({
  id: 'tool-1',
  input: '{"command":"npm test"}',
  name: 'Bash',
  result: numberedLines(3),
  status: 'done',
  type: 'tool',
  ...overrides,
})

const createState = (block: ToolBlock, expandedTools: readonly string[] = []): ClaudeViewState => {
  const entry: ClaudeEntry = {
    blocks: [block],
    error: '',
    errorDetail: '',
    errorKind: '',
    id: 'run-1',
    output: '',
    prompt: 'Run tests',
    rateLimit: null,
    status: 'completed',
  }
  return { ...createInitialState(), entries: [entry], expandedTools }
}

const hasClass = (node: Readonly<Record<string, unknown>>, className: string): boolean =>
  typeof node.className === 'string' && node.className.split(' ').includes(className)

const countByClass = (state: Readonly<ClaudeViewState>, className: string): number => render(state).filter((node) => hasClass(node, className)).length

// The text of the tool result, from the text node after its element.
const getToolResultText = (state: Readonly<ClaudeViewState>): unknown => {
  const nodes = render(state)
  const position = nodes.findIndex((node) => hasClass(node, 'ClaudeToolResult'))
  return (nodes[position + 1] as { readonly text?: unknown }).text
}

test('strips color and title escape sequences', () => {
  expect(stripAnsi(`${red}error${reset}: failed`)).toBe('error: failed')
  expect(stripAnsi(`${escape}[1;32m✓${escape}[39m ok`)).toBe('✓ ok')
  expect(stripAnsi(`${escape}]0;title${bell}text`)).toBe('text')
  expect(stripAnsi('plain text')).toBe('plain text')
})

test('hides the output of a successful call until its row is expanded', () => {
  const collapsed = createState(createBash({ result: numberedLines(3) }))
  expect(countByClass(collapsed, 'ClaudeToolResult')).toBe(0)
  expect(countByClass(collapsed, 'ClaudeToolLineCount')).toBe(1)

  const expanded = createState(createBash({ result: numberedLines(3) }), ['tool-1'])
  expect(countByClass(expanded, 'ClaudeToolResult')).toBe(1)
})

test('shows short output in full without a button', () => {
  expect(getToolResultPreview(numberedLines(3), false)).toBe(numberedLines(3))
  expect(getToolResultPreview('ok\n', false)).toBe('ok')
  expect(isToolResultClamped(numberedLines(8))).toBe(false)
  const state = createState(createBash({ result: numberedLines(3) }), ['tool-1'])
  expect(countByClass(state, 'ClaudeToolResult')).toBe(1)
  expect(countByClass(state, 'ClaudeToolResultToggle')).toBe(0)
})

test('clamps long output to its first lines until it is expanded', () => {
  const result = numberedLines(200)
  expect(isToolResultClamped(result)).toBe(true)
  expect(getToolResultPreview(result, false).split('\n')).toHaveLength(8)
  expect(getToolResultPreview(result, true).split('\n')).toHaveLength(200)

  // The row is expanded, and its long output is still clamped.
  const collapsed = createState(createBash({ result }), ['tool-1'])
  expect(countByClass(collapsed, 'ClaudeToolResultToggle')).toBe(1)
  expect(getToolResultText(collapsed)).toBe(getToolResultPreview(result, false))

  const expanded = createState(createBash({ result }), ['tool-1', getToolResultKey('tool-1')])
  expect(getToolResultText(expanded)).toBe(result)
})

test('ANSI codes do not reach the rendered result', () => {
  const state = createState(createBash({ result: `${red}red${reset} line` }), ['tool-1'])
  expect(getToolResultText(state)).toBe('red line')
})

test('a failed call shows its output without a click', () => {
  const state = createState(createBash({ result: 'command not found', status: 'error' }))
  expect(countByClass(state, 'ClaudeToolRow')).toBe(0)
  expect(getToolResultText(state)).toBe('command not found')
})

test('a call without output is not a row with an expand affordance', () => {
  const state = createState(createBash({ result: '' }))
  expect(countByClass(state, 'ClaudeToolRow')).toBe(0)
  expect(countByClass(state, 'ClaudeToolResult')).toBe(0)
})

test('a collapsed row is a button that reports its expanded state', () => {
  const nodes = render(createState(createBash()))
  const row = nodes.find((node) => hasClass(node, 'ClaudeToolRow')) as Record<string, unknown> | undefined
  expect(row).toBeDefined()
  expect(row?.ariaExpanded).toBe(false)
  expect(row?.name).toBe('toggleTool:tool-1')
})

test('the Copy command button of a collapsed Bash row is next to the row, not inside it', () => {
  const nodes = render(createState(createBash()))
  const rowIndex = nodes.findIndex((node) => hasClass(node, 'ClaudeToolRow'))
  const header = nodes[rowIndex - 1] as Record<string, unknown>
  expect(hasClass(header, 'ClaudeToolHeader')).toBe(true)
  expect(header.childCount).toBe(2)
  const copy = nodes.find((node) => hasClass(node, 'ClaudeBashCopyButton')) as Record<string, unknown> | undefined
  expect(copy?.name).toBe('copyCommand:tool-1')
})
