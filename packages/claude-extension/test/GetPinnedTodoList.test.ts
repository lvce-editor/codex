// cspell:ignore todos
import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock, RunStatus, ToolStatus } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getPinnedTodoList } from '../src/parts/GetPinnedTodoList/GetPinnedTodoList.ts'

const todos = (...statuses: readonly string[]): string =>
  JSON.stringify({ todos: statuses.map((status, index) => ({ content: `Step ${index + 1}`, status })) })

const toolBlock = (id: string, name: string, input: string, status: ToolStatus = 'done'): OutputBlock => ({
  id,
  input,
  name,
  result: '',
  status,
  type: 'tool',
})

const createEntry = (id: string, status: RunStatus, blocks: readonly OutputBlock[]): ClaudeEntry => ({
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: 'Plan',
  rateLimit: null,
  status,
})

test('returns undefined without entries', () => {
  expect(getPinnedTodoList([])).toBeUndefined()
})

test('pins the latest TodoWrite list of the running turn', () => {
  const entries = [
    createEntry('run-1', 'running', [
      toolBlock('tool-1', 'TodoWrite', todos('in_progress', 'pending')),
      toolBlock('tool-2', 'TodoWrite', todos('completed', 'in_progress')),
    ]),
  ]

  expect(getPinnedTodoList(entries)).toStrictEqual({
    completed: 1,
    items: [
      { content: 'Step 1', status: 'completed' },
      { content: 'Step 2', status: 'in_progress' },
    ],
  })
})

test('pins nothing once the turn has ended', () => {
  const blocks = [toolBlock('tool-1', 'TodoWrite', todos('pending'))]

  expect(getPinnedTodoList([createEntry('run-1', 'completed', blocks)])).toBeUndefined()
  expect(getPinnedTodoList([createEntry('run-1', 'failed', blocks)])).toBeUndefined()
  expect(getPinnedTodoList([createEntry('run-1', 'stopped', blocks)])).toBeUndefined()
})

test('pins nothing while only earlier turns have todos', () => {
  const entries = [
    createEntry('run-1', 'completed', [toolBlock('tool-1', 'TodoWrite', todos('pending'))]),
    createEntry('run-2', 'running', [toolBlock('tool-2', 'Read', JSON.stringify({ file_path: '/a.ts' }))]),
  ]

  expect(getPinnedTodoList(entries)).toBeUndefined()
})

test('ignores other tools in the running turn', () => {
  const entries = [createEntry('run-1', 'running', [toolBlock('tool-1', 'Read', JSON.stringify({ file_path: '/a.ts' }))])]

  expect(getPinnedTodoList(entries)).toBeUndefined()
})

test('falls back to the previous list when the latest TodoWrite failed or is still streaming', () => {
  const entries = [
    createEntry('run-1', 'running', [
      toolBlock('tool-1', 'TodoWrite', todos('in_progress')),
      toolBlock('tool-2', 'TodoWrite', todos('completed'), 'error'),
      toolBlock('tool-3', 'TodoWrite', '{"todos": [{"content"', 'running'),
    ]),
  ]

  expect(getPinnedTodoList(entries)).toStrictEqual({ completed: 0, items: [{ content: 'Step 1', status: 'in_progress' }] })
})

test('pins an empty todos list of the running turn', () => {
  const entries = [createEntry('run-1', 'running', [toolBlock('tool-1', 'TodoWrite', JSON.stringify({ todos: [] }))])]

  expect(getPinnedTodoList(entries)).toStrictEqual({ completed: 0, items: [] })
})

test('pins nothing when the latest TodoWrite input has no todos list', () => {
  const entries = [createEntry('run-1', 'running', [toolBlock('tool-1', 'TodoWrite', JSON.stringify({ items: 'a' }))])]

  expect(getPinnedTodoList(entries)).toBeUndefined()
})
