import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const findByClass = (
  state: Readonly<ClaudeViewState>,
  className: string,
): readonly Record<string, unknown>[] =>
  render(state).filter(
    (node) =>
      typeof node.className === 'string' &&
      node.className.split(' ').includes(className),
  )

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('renders the empty state with a prompt input and send button', () => {
  const state = createInitialState()

  expect(findByClass(state, 'ClaudeEmptyTitle')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeInput')[0]).toEqual(
    expect.objectContaining({
      name: 'prompt',
      type: VirtualDomElements.TextArea,
      value: '',
    }),
  )
  expect(findByClass(state, 'ClaudeSubmitButton')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeStopButton')).toHaveLength(0)
})

test('renders output as preformatted text and a stop button while running', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    activeRunId: 'run-1',
    entries: [
      {
        error: '',
        id: 'run-1',
        output: 'line 1\nline 2',
        prompt: 'Explain',
        status: 'running',
      },
    ],
  }

  expect(findByClass(state, 'ClaudeOutput')[0]).toEqual(
    expect.objectContaining({ type: VirtualDomElements.Pre }),
  )
  expect(getTexts(state)).toEqual(
    expect.arrayContaining(['Explain', 'line 1\nline 2', 'Running…', 'Stop']),
  )
  expect(findByClass(state, 'ClaudeSubmitButton')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeEmptyTitle')).toHaveLength(0)
})

test('renders run errors', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      {
        error: 'Not logged in',
        id: 'run-1',
        output: '',
        prompt: 'Hi',
        status: 'failed',
      },
    ],
  }

  expect(getTexts(state)).toEqual(
    expect.arrayContaining(['Failed', 'Not logged in']),
  )
})
