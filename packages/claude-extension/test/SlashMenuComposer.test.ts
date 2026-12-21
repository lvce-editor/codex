import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const createState = (overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  ...overrides,
})

// The virtual DOM is diffed by position in the flat node list. A node whose
// position changes is replaced, and a replaced prompt loses its focus, so the
// keys typed after the slash are lost.
const getPromptTextAreaIndex = (prompt: string): number =>
  render(createState({ prompt }), 0).findIndex((node) => node.type === VirtualDomElements.TextArea && node.name === 'prompt')

test('the prompt textarea is rendered', () => {
  expect(getPromptTextAreaIndex('')).toBeGreaterThan(-1)
})

test('opening the slash menu keeps the prompt textarea at the same position', () => {
  expect(getPromptTextAreaIndex('/')).toBe(getPromptTextAreaIndex(''))
})

test('closing the slash menu keeps the prompt textarea at the same position', () => {
  expect(getPromptTextAreaIndex('/st ')).toBe(getPromptTextAreaIndex('/st'))
})

test('the No matching commands row keeps the prompt textarea at the same position', () => {
  expect(getPromptTextAreaIndex('/xyz')).toBe(getPromptTextAreaIndex('/st'))
})
