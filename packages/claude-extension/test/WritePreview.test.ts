import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getContentLines } from '../src/parts/GetContentLines/GetContentLines.ts'
import { getWriteContent } from '../src/parts/GetWriteContent/GetWriteContent.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const createWrite = (input: Readonly<Record<string, unknown>> | string, overrides: Partial<ToolBlock> = {}): ToolBlock => ({
  id: 'write-1',
  input: typeof input === 'string' ? input : JSON.stringify(input),
  name: 'Write',
  result: 'File created successfully at: /workspace/subtract.js',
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
    prompt: 'Create subtract.js',
    rateLimit: null,
    status: 'completed',
  }
  return { ...createInitialState(), entries: [entry], expandedTools }
}

const hasClass = (node: Readonly<Record<string, unknown>>, className: string): boolean =>
  typeof node.className === 'string' && node.className.split(' ').includes(className)

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => hasClass(node, className))

// The text of an element with the class, from the text node after it.
const getTextAfter = (state: Readonly<ClaudeViewState>, className: string, index = 0): unknown => {
  const nodes = render(state)
  const positions = nodes.map((node, position) => (hasClass(node, className) ? position : -1)).filter((position) => position !== -1)
  const position = positions.at(index)
  if (position === undefined) {
    throw new Error(`Missing element ${index} with class ${className}`)
  }
  return (nodes[position + 1] as { readonly text?: unknown }).text
}

test('reads the content of a Write tool call', () => {
  expect(getWriteContent(createWrite({ content: 'a\nb', file_path: '/a.ts' }))).toBe('a\nb')
  expect(getWriteContent(createWrite({ content: '', file_path: '/a.ts' }))).toBe('')
})

test('reads no content while the input streams, for other tools or without content', () => {
  expect(getWriteContent(createWrite('{"file_path":"/a.ts","content":"a'))).toBeUndefined()
  expect(getWriteContent(createWrite({ file_path: '/a.ts' }))).toBeUndefined()
  expect(getWriteContent(createWrite({ content: 3, file_path: '/a.ts' }))).toBeUndefined()
  expect(getWriteContent(createWrite({ content: 'a', file_path: '/a.ts' }, { name: 'Read' }))).toBeUndefined()
})

test('splits content into lines like an editor counts them', () => {
  expect(getContentLines('')).toStrictEqual([])
  expect(getContentLines('a')).toStrictEqual(['a'])
  expect(getContentLines('a\nb\n')).toStrictEqual(['a', 'b'])
  expect(getContentLines('a\r\nb')).toStrictEqual(['a', 'b'])
  expect(getContentLines('a\n\n')).toStrictEqual(['a', ''])
  expect(getContentLines('\n')).toStrictEqual([''])
})

test('renders the written content as added lines with line numbers instead of the result', () => {
  const state = createState(createWrite({ content: 'one\ntwo\nthree\n', file_path: '/workspace/three.txt' }))

  expect(findByClass(state, 'ClaudeWriteCall')).toHaveLength(1)
  expect(getTextAfter(state, 'ClaudeToolLinesAdded')).toBe('+3')
  expect(findByClass(state, 'ClaudeDiffLineAdded')).toHaveLength(3)
  expect([0, 1, 2].map((index) => getTextAfter(state, 'ClaudeDiffLineNumber', index))).toStrictEqual(['1', '2', '3'])
  expect([0, 1, 2].map((index) => getTextAfter(state, 'ClaudeDiffLineText', index))).toStrictEqual(['one', 'two', 'three'])
  expect(findByClass(state, 'ClaudeToolResult')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeWritePreviewToggle')).toHaveLength(0)
})

test('shows the first lines of a long file with a button to show the rest', () => {
  const content = Array.from({ length: 500 }, (_, index) => `line ${index + 1}`).join('\n')
  const block = createWrite({ content, file_path: '/workspace/long.txt' })
  const collapsed = createState(block)

  expect(getTextAfter(collapsed, 'ClaudeToolLinesAdded')).toBe('+500')
  expect(findByClass(collapsed, 'ClaudeDiffLine')).toHaveLength(12)
  expect(findByClass(collapsed, 'ClaudeWritePreviewToggle')[0]).toStrictEqual(
    expect.objectContaining({
      ariaExpanded: false,
      ariaLabel: 'Show 488 more lines',
      name: 'toggleTool:write-1',
      onClick: 'handleClick',
    }),
  )
  expect(getTextAfter(collapsed, 'ClaudeWritePreviewToggle')).toBe('Show more')

  const expanded = createState(block, ['write-1'])

  expect(findByClass(expanded, 'ClaudeDiffLine')).toHaveLength(500)
  expect(getTextAfter(expanded, 'ClaudeDiffLineText', 499)).toBe('line 500')
  expect(findByClass(expanded, 'ClaudeWritePreviewToggle')[0]).toStrictEqual(expect.objectContaining({ ariaExpanded: true, ariaLabel: 'Show less' }))
  expect(getTextAfter(expanded, 'ClaudeWritePreviewToggle')).toBe('Show less')
})

test('shows no button when the file fits', () => {
  const content = Array.from({ length: 12 }, (_, index) => `line ${index + 1}`).join('\n')
  const state = createState(createWrite({ content, file_path: '/workspace/twelve.txt' }))

  expect(findByClass(state, 'ClaudeDiffLine')).toHaveLength(12)
  expect(findByClass(state, 'ClaudeWritePreviewToggle')).toHaveLength(0)
})

test('says that an empty file is empty', () => {
  const state = createState(createWrite({ content: '', file_path: '/workspace/empty.txt' }))

  expect(getTextAfter(state, 'ClaudeToolLinesAdded')).toBe('+0')
  expect(findByClass(state, 'ClaudeWritePreviewEmpty')).toHaveLength(1)
  expect(getTextAfter(state, 'ClaudeWritePreviewEmptyText')).toBe('Empty file')
  expect(findByClass(state, 'ClaudeDiffLine')).toHaveLength(0)
})

test('shows the error of a failed Write instead of its content', () => {
  const state = createState(
    createWrite(
      { content: 'a\nb', file_path: '/workspace/readonly.txt' },
      { result: 'EACCES: permission denied, open /workspace/readonly.txt', status: 'error' },
    ),
  )

  expect(findByClass(state, 'ClaudeWriteCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeWritePreview')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeToolLinesAdded')).toHaveLength(0)
  expect(getTextAfter(state, 'ClaudeToolResult')).toBe('EACCES: permission denied, open /workspace/readonly.txt')
  expect(findByClass(state, 'ClaudeToolCall')[0]).toStrictEqual(expect.objectContaining({ className: expect.stringContaining('ClaudeDotFailure') }))
})

test('shows no preview while the input of a Write still streams', () => {
  const state = createState(createWrite('{"file_path":"/workspace/a.txt","content":"a', { result: '', status: 'running' }))

  expect(findByClass(state, 'ClaudeWritePreview')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeToolCall')).toHaveLength(1)
})
