// cspell:ignore todos
import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { createQuestionForm } from '../src/parts/QuestionForm/QuestionForm.ts'
import { render } from '../src/parts/Render/Render.ts'
import { renderSlot } from '../src/parts/RenderSlot/RenderSlot.ts'

// The sibling indices from the root to the prompt. The
// view is diffed by position, so a node keeps its element, and its focus,
// while its path stays the same.
const getPromptPath = (state: Readonly<ClaudeViewState>): readonly number[] => {
  const nodes = render(state)
  const stack: { childIndex: number; remaining: number }[] = []
  const path: number[] = []
  for (const node of nodes) {
    while (stack.length > 0 && stack.at(-1)?.remaining === 0) {
      stack.pop()
      path.pop()
    }
    const parent = stack.at(-1)
    const index = parent ? parent.childIndex++ : 0
    if (parent) {
      parent.remaining--
    }
    if (node.className === 'ClaudeInput') {
      return [...path, index]
    }
    const childCount = typeof node.childCount === 'number' ? node.childCount : 0
    if (childCount === 0) {
      continue
    }
    stack.push({ childIndex: 0, remaining: childCount })
    path.push(index)
  }
  throw new Error('no prompt')
}

const todoInput = JSON.stringify({
  todos: [{ content: 'Read math.js', status: 'in_progress' }],
})

const runningTurn: ClaudeEntry = {
  blocks: [{ id: 'tool-1', input: todoInput, name: 'TodoWrite', result: '', status: 'running', type: 'tool' }],
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-1',
  output: '',
  prompt: 'Plan',
  rateLimit: null,
  status: 'running',
}

test('renderSlot renders its nodes in a slot', () => {
  expect(render({ ...createInitialState() }).filter((node) => node.className === 'ClaudeSlot').length).toBeGreaterThan(0)
  expect(renderSlot([]).node).toStrictEqual(expect.objectContaining({ childCount: 0, className: 'ClaudeSlot' }))
})

test('the prompt keeps its position when the todo list of a running turn is pinned above it', () => {
  const idle = createInitialState()
  const running: ClaudeViewState = { ...idle, activeRunId: 'run-1', entries: [runningTurn] }

  expect(render(running).some((node) => node.className === 'ClaudePinnedTodos')).toBe(true)
  expect(getPromptPath(running)).toStrictEqual(getPromptPath(idle))
})

test('the prompt keeps its position when a question card is shown above it', () => {
  const idle = createInitialState()
  const waiting: ClaudeViewState = {
    ...idle,
    activeRunId: 'run-1',
    entries: [runningTurn],
    question: createQuestionForm('run-1', {
      questions: [{ header: 'Color', multiSelect: false, options: [{ description: '', label: 'Red' }], question: 'Which color?' }],
      requestId: 'request-1',
      toolUseId: 'tool-2',
    }),
  }

  expect(render(waiting).some((node) => typeof node.className === 'string' && node.className.includes('ClaudeQuestionItems'))).toBe(true)
  expect(getPromptPath(waiting)).toStrictEqual(getPromptPath(idle))
})

test('the prompt keeps its position when sending removes its attachments', () => {
  const idle = createInitialState()
  const withAttachment: ClaudeViewState = { ...idle, attachments: ['src/math.js'] }

  expect(render(withAttachment).some((node) => typeof node.className === 'string' && node.className.includes('ClaudeComposerAttachments'))).toBe(true)
  expect(getPromptPath(withAttachment)).toStrictEqual(getPromptPath(idle))
})

test('keeps the position of the prompt when its mention tokens come and go', () => {
  const plain = getPromptPath({ ...createInitialState(), prompt: 'Explain @math.js ' })
  const withToken = getPromptPath({ ...createInitialState(), prompt: 'Explain @math.js ', promptMentions: [{ end: 16, start: 8 }] })
  expect(withToken).toStrictEqual(plain)
})
