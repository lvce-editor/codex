import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getToolResultTable } from '../src/parts/GetToolResultTable/GetToolResultTable.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const createMcpBlock = (overrides: Partial<ToolBlock> = {}): ToolBlock => ({
  id: 'tool-1',
  input: '{"title":"Bug"}',
  name: 'mcp__github__create_issue',
  result: '{"number":42,"url":"https://github.com/example/repo/issues/42"}',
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
    prompt: 'Create an issue',
    rateLimit: null,
    status: 'completed',
  }
  return { ...createInitialState(), entries: [entry], expandedTools }
}

const hasClass = (node: Readonly<Record<string, unknown>>, className: string): boolean =>
  typeof node.className === 'string' && node.className.split(' ').includes(className)

// The text of each node with the given class, from the text node after it.
const getTextsOf = (state: Readonly<ClaudeViewState>, className: string): unknown[] => {
  const nodes = render(state)
  return nodes.flatMap((node, index) => (hasClass(node, className) ? [(nodes[index + 1] as { readonly text?: unknown }).text] : []))
}

test('parses a flat JSON object into key/value rows', () => {
  expect(getToolResultTable('{"number":42,"url":"https://example.com/42"}')).toStrictEqual([
    { key: 'number', value: '42' },
    { key: 'url', value: 'https://example.com/42' },
  ])
})

test('shows nested values, booleans, null and arrays as JSON text', () => {
  expect(getToolResultTable('{"labels":["bug","ui"],"meta":{"a":1},"draft":false,"body":null}')).toStrictEqual([
    { key: 'labels', value: '["bug","ui"]' },
    { key: 'meta', value: '{"a":1}' },
    { key: 'draft', value: 'false' },
    { key: 'body', value: 'null' },
  ])
})

test('trims whitespace around the JSON', () => {
  expect(getToolResultTable('\n  {"ok":true}\n')).toStrictEqual([{ key: 'ok', value: 'true' }])
})

test('returns undefined for text that is not JSON', () => {
  expect(getToolResultTable('Created issue 42')).toBeUndefined()
  expect(getToolResultTable('{"number":')).toBeUndefined()
})

test('returns undefined for arrays, primitives, null and empty objects', () => {
  expect(getToolResultTable('[{"number":42}]')).toBeUndefined()
  expect(getToolResultTable('42')).toBeUndefined()
  expect(getToolResultTable('"text"')).toBeUndefined()
  expect(getToolResultTable('null')).toBeUndefined()
  expect(getToolResultTable('{}')).toBeUndefined()
  expect(getToolResultTable('')).toBeUndefined()
})

test('renders a successful MCP result as a key/value table', () => {
  // A successful call is a collapsed row; the table is shown when it is expanded.
  const state = createState(createMcpBlock(), ['tool-1'])
  expect(getTextsOf(state, 'ClaudeToolResultKey')).toStrictEqual(['number', 'url'])
  expect(getTextsOf(state, 'ClaudeToolResultValue')).toStrictEqual(['42', 'https://github.com/example/repo/issues/42'])
  expect(render(state).filter((node) => hasClass(node, 'ClaudeToolResult'))).toHaveLength(0)
})

test('hides the table of a successful MCP result until its row is expanded', () => {
  const state = createState(createMcpBlock())
  expect(render(state).filter((node) => hasClass(node, 'ClaudeToolResultTable'))).toHaveLength(0)
  expect(getTextsOf(state, 'ClaudeToolLineCount')).toStrictEqual(['1 line'])
})

test('keeps the text rendering of an MCP result that is not a JSON object', () => {
  const state = createState(createMcpBlock({ result: 'Created issue 42' }), ['tool-1'])
  expect(render(state).filter((node) => hasClass(node, 'ClaudeToolResultTable'))).toHaveLength(0)
  expect(getTextsOf(state, 'ClaudeToolResult')).toStrictEqual(['Created issue 42'])
})

test('keeps the text rendering of a failed MCP result', () => {
  const state = createState(createMcpBlock({ result: '{"error":"Not found"}', status: 'error' }))
  expect(render(state).filter((node) => hasClass(node, 'ClaudeToolResultTable'))).toHaveLength(0)
  expect(getTextsOf(state, 'ClaudeToolResult')).toStrictEqual(['{"error":"Not found"}'])
})

test('keeps the text rendering of a result from a tool that is not an MCP tool', () => {
  const state = createState(createMcpBlock({ name: 'Bash', result: '{"number":42}' }), ['tool-1'])
  expect(render(state).filter((node) => hasClass(node, 'ClaudeToolResultTable'))).toHaveLength(0)
  expect(getTextsOf(state, 'ClaudeToolResult')).toStrictEqual(['{"number":42}'])
})
