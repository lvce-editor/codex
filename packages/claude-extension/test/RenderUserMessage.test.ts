import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

const createTurn = (id: string, prompt: string): ClaudeEntry => ({
  blocks: [{ text: 'Reply', type: 'text' }],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt,
  rateLimit: null,
  status: 'completed',
})

const longPrompt = Array.from({ length: 10 }, (_, index) => `line ${index + 1}`).join('\n')

const renderPrompt = (prompt: string, expandedUserMessages: readonly string[] = []): readonly VirtualDomNode[] =>
  render({
    ...createInitialState(),
    entries: [createTurn('entry-1', prompt)],
    expandedUserMessages,
  })

const findTextNode = (nodes: readonly VirtualDomNode[]): VirtualDomNode | undefined =>
  nodes.find((node) => typeof node.className === 'string' && node.className.startsWith('ClaudeUserMessageText'))

const findToggleNode = (nodes: readonly VirtualDomNode[]): VirtualDomNode | undefined =>
  nodes.find((node) => node.className === 'ClaudeUserMessageToggle')

test('clamps a long prompt and shows a toggle that is collapsed', () => {
  const nodes = renderPrompt(longPrompt)
  expect(findTextNode(nodes)?.className).toBe('ClaudeUserMessageText ClaudeUserMessageClamped')
  expect(findToggleNode(nodes)).toStrictEqual(
    expect.objectContaining({
      ariaExpanded: false,
      ariaLabel: 'Expand message',
      name: 'toggleUserMessage:entry-1',
      onClick: 'handleClick',
    }),
  )
})

test('shows all of an expanded long prompt with a toggle that is expanded', () => {
  const nodes = renderPrompt(longPrompt, ['entry-1'])
  expect(findTextNode(nodes)?.className).toBe('ClaudeUserMessageText')
  expect(findToggleNode(nodes)).toStrictEqual(
    expect.objectContaining({
      ariaExpanded: true,
      ariaLabel: 'Collapse message',
    }),
  )
})

test('does not show a toggle for a one-line prompt', () => {
  const nodes = renderPrompt('Fix the bug')
  expect(findTextNode(nodes)?.className).toBe('ClaudeUserMessageText')
  expect(findToggleNode(nodes)).toBeUndefined()
})

test('clamps a single long line without spaces and shows a toggle', () => {
  const nodes = renderPrompt('0123456789'.repeat(200))
  expect(findTextNode(nodes)?.className).toBe('ClaudeUserMessageText ClaudeUserMessageClamped')
  expect(findToggleNode(nodes)).toBeDefined()
})

test('does not expand a long prompt that is not in the expanded list', () => {
  const nodes = renderPrompt(longPrompt, ['entry-2'])
  expect(findToggleNode(nodes)).toStrictEqual(expect.objectContaining({ ariaExpanded: false }))
})
