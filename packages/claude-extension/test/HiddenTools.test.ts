import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { getVisibleBlocks, isHiddenBlock } from '../src/parts/HiddenTools/HiddenTools.ts'
import { renderTimeline } from '../src/parts/Render/Render.ts'

type RenderedNode = Readonly<Record<string, unknown>>

const tool = (id: string, name: string, input: Readonly<Record<string, unknown>>, extra: Partial<ToolBlock> = {}): ToolBlock => ({
  id,
  input: JSON.stringify(input),
  name,
  result: '',
  status: 'done',
  type: 'tool',
  ...extra,
})

const toolSearch = (result: string): ToolBlock => tool('search-1', 'ToolSearch', { max_results: 5, query: 'select:Glob,Grep' }, { result })

const noMatch = 'No matching deferred tools found'

const entry = (blocks: readonly OutputBlock[], status: ClaudeEntry['status'] = 'completed'): ClaudeEntry => ({
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-1',
  output: '',
  prompt: 'Find the tests',
  rateLimit: null,
  status,
})

const getClassNames = (nodes: readonly RenderedNode[]): readonly string[] =>
  nodes.map((node) => node.className).filter((className): className is string => typeof className === 'string')

const getTexts = (nodes: readonly RenderedNode[]): readonly string[] =>
  nodes.map((node) => node.text).filter((text): text is string => typeof text === 'string')

test('hides ToolSearch calls', () => {
  expect(isHiddenBlock(toolSearch(''))).toBe(true)
  expect(isHiddenBlock(tool('read-1', 'Read', { file_path: 'a.ts' }))).toBe(false)
  expect(isHiddenBlock({ text: 'ToolSearch', type: 'text' })).toBe(false)
})

test('keeps the other blocks in order', () => {
  const read = tool('read-1', 'Read', { file_path: 'a.ts' })
  const blocks: readonly OutputBlock[] = [{ text: 'Searching.', type: 'text' }, toolSearch(noMatch), read, { text: 'Done.', type: 'text' }]

  expect(getVisibleBlocks(blocks)).toStrictEqual([blocks[0], read, blocks[3]])
})

test('returns the same blocks when nothing is hidden', () => {
  const blocks: readonly OutputBlock[] = [{ text: 'Hi', type: 'text' }]

  expect(getVisibleBlocks(blocks)).toBe(blocks)
})

test('renders no tool card for a ToolSearch call', () => {
  const nodes = renderTimeline(entry([toolSearch(noMatch), { text: 'Found the tests.', type: 'text' }])).flatMap(flatten) as readonly RenderedNode[]
  const classNames = getClassNames(nodes)

  expect(classNames.some((className) => className.includes('ClaudeToolCall'))).toBe(false)
  expect(classNames.filter((className) => className.startsWith('ClaudeAssistantText'))).toStrictEqual(['ClaudeAssistantText'])
  expect(getTexts(nodes).join('|')).not.toContain('select:Glob,Grep')
})

test('renders no timeline for a turn with only ToolSearch calls', () => {
  const onlyToolSearch = entry([toolSearch(noMatch)])

  expect(renderTimeline(onlyToolSearch)).toStrictEqual([])
})

test('shows the answer text without a bullet while a ToolSearch call runs', () => {
  const nodes = renderTimeline(
    entry([{ text: 'Loading tools.', type: 'text' }, tool('search-1', 'ToolSearch', { query: 'select:Glob' }, { status: 'running' })], 'running'),
  ).flatMap(flatten) as readonly RenderedNode[]

  expect(getClassNames(nodes)).toContain('ClaudeAssistantText')
  expect(getClassNames(nodes).some((className) => className.includes('ClaudeDotProgress'))).toBe(false)
})
