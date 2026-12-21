// cspell:ignore todos
import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

const todoInput = JSON.stringify({
  todos: [
    { content: 'Read math.js', status: 'completed' },
    { content: 'Add multiply', status: 'in_progress' },
    { content: 'Add a test', status: 'pending' },
  ],
})

const createRunningState = (pinnedTodosCollapsed = false): ClaudeViewState => ({
  ...createInitialState(),
  entries: [
    {
      blocks: [{ id: 'tool-1', input: todoInput, name: 'TodoWrite', result: '', status: 'running', type: 'tool' }],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: '',
      prompt: 'Plan',
      rateLimit: null,
      status: 'running',
    },
  ],
  pinnedTodosCollapsed,
})

test('pins the todos of a running turn above the composer with their count', () => {
  const state = createRunningState()

  expect(findByClass(state, 'ClaudePinnedTodos')).toHaveLength(1)
  expect(findByClass(state, 'ClaudePinnedTodosHeader')[0]).toStrictEqual(expect.objectContaining({ ariaExpanded: true, name: 'togglePinnedTodos' }))
  expect(findByClass(state, 'ClaudePinnedTodosCount')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['1 of 3 done', 'Read math.js', 'Add multiply', 'Add a test']))
})

test('places the pinned todos directly before the composer', () => {
  const nodes = render(createRunningState())
  const classNames = nodes.map((node) => (typeof node.className === 'string' ? node.className : ''))
  const pinnedIndex = classNames.findIndex((className) => className.split(' ').includes('ClaudePinnedTodos'))
  const composerIndex = classNames.findIndex((className) => className.split(' ').includes('ClaudeComposer'))

  expect(pinnedIndex).toBeGreaterThan(-1)
  expect(composerIndex).toBeGreaterThan(pinnedIndex)
})

test('keeps the transcript checklist card while the todos are pinned', () => {
  const state = createRunningState()

  expect(findByClass(state, 'ClaudeTodoCall')).toHaveLength(1)
})

test('hides the items of collapsed pinned todos but keeps the header', () => {
  const state = createRunningState(true)

  expect(findByClass(state, 'ClaudePinnedTodosCollapsed')).toHaveLength(1)
  expect(findByClass(state, 'ClaudePinnedTodosHeader')[0]).toStrictEqual(expect.objectContaining({ ariaExpanded: false }))
  expect(findByClass(state, 'ClaudePinnedTodos')[0]).toStrictEqual(
    expect.objectContaining({ className: 'ClaudePinnedTodos ClaudePinnedTodosCollapsed' }),
  )
  // Only the transcript card keeps its three items.
  expect(findByClass(state, 'ClaudeTodoItem')).toHaveLength(3)
})

test('lists the pinned todos below the header while expanded', () => {
  const state = createRunningState()

  // The transcript card and the pinned list both show the three items.
  expect(findByClass(state, 'ClaudeTodoItem')).toHaveLength(6)
})

test('does not pin todos once the turn has ended', () => {
  const state = createRunningState()
  const ended: ClaudeViewState = { ...state, entries: [{ ...state.entries[0], status: 'completed' }] }

  expect(findByClass(ended, 'ClaudePinnedTodos')).toHaveLength(0)
})
