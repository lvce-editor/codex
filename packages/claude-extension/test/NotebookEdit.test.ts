import { expect, test } from '@jest/globals'
import type { ClaudeEntry, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getNotebookEdit } from '../src/parts/GetNotebookEdit/GetNotebookEdit.ts'
import { getNotebookEditSummary } from '../src/parts/GetNotebookEditSummary/GetNotebookEditSummary.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const createNotebookEdit = (input: Readonly<Record<string, unknown>> | string, overrides: Partial<ToolBlock> = {}): ToolBlock => ({
  id: 'notebook-1',
  input: typeof input === 'string' ? input : JSON.stringify(input),
  name: 'NotebookEdit',
  result: 'Updated cell cell-1 with print(1)',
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
    prompt: 'Edit the notebook',
    rateLimit: null,
    status: 'completed',
  }
  return { ...createInitialState(), entries: [entry], expandedTools }
}

const hasClass = (node: Readonly<Record<string, unknown>>, className: string): boolean =>
  typeof node.className === 'string' && node.className.split(' ').includes(className)

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => hasClass(node, className))

// The texts of the elements with the class, from the text node after each.
const getTextsAfter = (state: Readonly<ClaudeViewState>, className: string): readonly unknown[] => {
  const nodes = render(state)
  return nodes.flatMap((node, position) => (hasClass(node, className) ? [(nodes[position + 1] as { readonly text?: unknown }).text] : []))
}

const replaceInput = { cell_id: 'cell-1', new_source: 'import math\nprint(math.pi)\n', notebook_path: '/workspace/demo.ipynb' }

test('reads a NotebookEdit that replaces a cell, which is the default mode', () => {
  expect(getNotebookEdit(JSON.stringify(replaceInput))).toStrictEqual({
    cellId: 'cell-1',
    cellType: '',
    mode: 'replace',
    notebookPath: '/workspace/demo.ipynb',
    source: 'import math\nprint(math.pi)\n',
  })
})

test('reads a NotebookEdit that inserts or deletes a cell', () => {
  expect(
    getNotebookEdit(JSON.stringify({ cell_type: 'markdown', edit_mode: 'insert', new_source: '# Title', notebook_path: '/a.ipynb' })),
  ).toStrictEqual({
    cellId: '',
    cellType: 'markdown',
    mode: 'insert',
    notebookPath: '/a.ipynb',
    source: '# Title',
  })
  expect(getNotebookEdit(JSON.stringify({ cell_id: 'cell-2', edit_mode: 'delete', new_source: 'x', notebook_path: '/a.ipynb' }))).toStrictEqual({
    cellId: 'cell-2',
    cellType: '',
    mode: 'delete',
    notebookPath: '/a.ipynb',
    source: '',
  })
  expect(getNotebookEdit(JSON.stringify({ cell_id: 'cell-2', edit_mode: 'delete', notebook_path: '/a.ipynb' }))?.mode).toBe('delete')
})

test('reads no NotebookEdit while the input streams or when it is malformed', () => {
  expect(getNotebookEdit('{"notebook_path":"/a.ipynb","new_source":"pri')).toBeUndefined()
  expect(getNotebookEdit(JSON.stringify({ cell_id: 'cell-1', notebook_path: '/a.ipynb' }))).toBeUndefined()
  expect(getNotebookEdit(JSON.stringify({ cell_id: 'cell-1', new_source: 'x' }))).toBeUndefined()
  expect(getNotebookEdit(JSON.stringify({ edit_mode: 'move', new_source: 'x', notebook_path: '/a.ipynb' }))).toBeUndefined()
  expect(getNotebookEdit(JSON.stringify({ edit_mode: 1, new_source: 'x', notebook_path: '/a.ipynb' }))).toBeUndefined()
  expect(getNotebookEdit(JSON.stringify({ new_source: 3, notebook_path: '/a.ipynb' }))).toBeUndefined()
})

test('summarizes a NotebookEdit as the notebook and the cell', () => {
  const edit = getNotebookEdit(JSON.stringify(replaceInput))
  expect(edit && getNotebookEditSummary(edit, '/workspace')).toBe('demo.ipynb:cell-1')
  expect(edit && getNotebookEditSummary(edit, '')).toBe('/workspace/demo.ipynb:cell-1')
  const insert = getNotebookEdit(JSON.stringify({ ...replaceInput, edit_mode: 'insert' }))
  expect(insert && getNotebookEditSummary(insert, '/workspace')).toBe('demo.ipynb')
  const noCell = getNotebookEdit(JSON.stringify({ new_source: 'x', notebook_path: '/workspace/demo.ipynb' }))
  expect(noCell && getNotebookEditSummary(noCell, '/workspace')).toBe('demo.ipynb')
})

test('renders a replaced cell with its new source and line numbers instead of the result', () => {
  const state = { ...createState(createNotebookEdit(replaceInput)), cwd: '/workspace' }
  expect(getTextsAfter(state, 'ClaudeToolName')).toStrictEqual(['Edit notebook cell'])
  expect(getTextsAfter(state, 'ClaudeToolSummary')).toStrictEqual(['demo.ipynb:cell-1'])
  expect(getTextsAfter(state, 'ClaudeToolLineCount')).toStrictEqual(['2 lines'])
  expect(getTextsAfter(state, 'ClaudeDiffLineNumber')).toStrictEqual(['1', '2'])
  expect(getTextsAfter(state, 'ClaudeDiffLineText')).toStrictEqual(['import math', 'print(math.pi)'])
  expect(findByClass(state, 'ClaudeNotebookEditCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeToolResult')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDiffNote')).toHaveLength(0)
})

test('renders a cell of one line', () => {
  const state = createState(createNotebookEdit({ cell_id: 'cell-1', new_source: 'print(1)', notebook_path: '/workspace/demo.ipynb' }))
  expect(getTextsAfter(state, 'ClaudeToolLineCount')).toStrictEqual(['1 line'])
  expect(getTextsAfter(state, 'ClaudeDiffLineText')).toStrictEqual(['print(1)'])
})

test('renders an inserted cell with where it went', () => {
  const after = createState(
    createNotebookEdit({ cell_id: 'cell-1', cell_type: 'code', edit_mode: 'insert', new_source: 'x = 1', notebook_path: '/a.ipynb' }),
  )
  expect(getTextsAfter(after, 'ClaudeToolSummary')).toStrictEqual(['/a.ipynb'])
  expect(getTextsAfter(after, 'ClaudeDiffNote')).toStrictEqual(['Inserted code cell after cell-1'])
  expect(getTextsAfter(after, 'ClaudeDiffLineText')).toStrictEqual(['x = 1'])
  const start = createState(createNotebookEdit({ edit_mode: 'insert', new_source: 'x = 1', notebook_path: '/a.ipynb' }))
  expect(getTextsAfter(start, 'ClaudeDiffNote')).toStrictEqual(['Inserted cell at the start'])
})

test('renders a deleted cell as removed, without source or result', () => {
  const state = createState(
    createNotebookEdit({ cell_id: 'cell-2', edit_mode: 'delete', new_source: '', notebook_path: '/a.ipynb' }, { result: 'Deleted cell cell-2' }),
  )
  expect(getTextsAfter(state, 'ClaudeToolSummary')).toStrictEqual(['/a.ipynb:cell-2'])
  expect(getTextsAfter(state, 'ClaudeNotebookCellRemoved')).toStrictEqual(['Removed'])
  expect(findByClass(state, 'ClaudeNotebookEditDelete')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeWritePreview')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeToolResult')).toHaveLength(0)
})

test('renders an empty cell', () => {
  const state = createState(createNotebookEdit({ cell_id: 'cell-1', new_source: '', notebook_path: '/a.ipynb' }))
  expect(getTextsAfter(state, 'ClaudeToolLineCount')).toStrictEqual(['0 lines'])
  expect(getTextsAfter(state, 'ClaudeWritePreviewEmptyText')).toStrictEqual(['Empty cell'])
})

test('renders a failed NotebookEdit with its error instead of the source', () => {
  const state = createState(createNotebookEdit(replaceInput, { result: 'Cell with ID "cell-1" not found in notebook.', status: 'error' }))
  expect(getTextsAfter(state, 'ClaudeToolResult')).toStrictEqual(['Cell with ID "cell-1" not found in notebook.'])
  expect(findByClass(state, 'ClaudeNotebookEditCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeWritePreview')).toHaveLength(0)
})

test('renders a streaming NotebookEdit as the generic card', () => {
  const state = createState(createNotebookEdit('{"notebook_path":"/a.ipynb","new_source":"pri', { result: '', status: 'running' }))
  expect(getTextsAfter(state, 'ClaudeToolName')).toStrictEqual(['Edit notebook cell'])
  expect(findByClass(state, 'ClaudeNotebookEditCall')).toHaveLength(0)
})

test('renders a long cell collapsed with a button to show the rest', () => {
  const source = Array.from({ length: 30 }, (_, index) => `x${index}`).join('\n')
  const block = createNotebookEdit({ cell_id: 'cell-1', new_source: source, notebook_path: '/a.ipynb' })
  const collapsed = createState(block)
  expect(findByClass(collapsed, 'ClaudeWritePreviewToggle')).toHaveLength(1)
  const expanded = createState(block, ['notebook-1'])
  expect(getTextsAfter(expanded, 'ClaudeDiffLineText')).toHaveLength(30)
})
