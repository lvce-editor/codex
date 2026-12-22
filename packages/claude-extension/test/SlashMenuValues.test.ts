// cspell:ignore xhigh ultracode

import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { getNextEffort } from '../src/parts/GetNextEffort/GetNextEffort.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isSlashEffortSelected } from '../src/parts/IsSlashEffortSelected/IsSlashEffortSelected.ts'
import { renderSlashMenu } from '../src/parts/RenderSlashMenu/RenderSlashMenu.ts'

const withPrompt = (prompt: string, overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  prompt,
  ...overrides,
})

const flatten = (tree: TreeNode): readonly TreeNode[] => [tree, ...tree.children.flatMap(flatten)]

const nodes = (state: Readonly<ClaudeViewState>): readonly TreeNode[] => renderSlashMenu(state).flatMap(flatten)

const findById = (state: Readonly<ClaudeViewState>, id: string): TreeNode | undefined => nodes(state).find((tree) => tree.node.id === id)

const findByClass = (tree: TreeNode, className: string): readonly TreeNode[] =>
  flatten(tree).filter((child) => String(child.node.className).split(' ').includes(className))

const getText = (tree: TreeNode): string =>
  flatten(tree)
    .map((child) => (child.node.text === undefined ? '' : String(child.node.text)))
    .join('')

test('moves the effort one level up or down and stops at both ends', () => {
  expect(getNextEffort('', 1)).toBe('low')
  expect(getNextEffort('medium', 1)).toBe('high')
  expect(getNextEffort('medium', -1)).toBe('low')
  expect(getNextEffort('low', -1)).toBe('')
  expect(getNextEffort('', -1)).toBe('')
  expect(getNextEffort('max', 1)).toBe('max')
  expect(getNextEffort('unknown', 1)).toBe('low')
})

test('shows the chosen model on the Switch model row', () => {
  const row = findById(withPrompt('/'), 'ClaudeSlashItem-switchModel')
  expect(row).toBeDefined()
  expect(findByClass(row!, 'ClaudeSlashItemValue').map(getText)).toStrictEqual(['Default (recommended)'])

  const opus = findById(withPrompt('/', { resolvedModels: { opus: 'claude-opus-5-5' }, selectedModel: 'opus' }), 'ClaudeSlashItem-switchModel')
  expect(findByClass(opus!, 'ClaudeSlashItemValue').map(getText)).toStrictEqual(['Opus 5.5'])
})

test('shows the effort slider with the chosen level on the Effort row', () => {
  const row = findById(withPrompt('/', { selectedEffort: 'medium' }), 'ClaudeSlashItem-effort')
  expect(row).toBeDefined()
  expect(row!.node.role).toBe('option')
  expect(findByClass(row!, 'ClaudeModelEffortValue').map(getText)).toStrictEqual(['(Medium)'])
  const steps = findByClass(row!, 'ClaudeModelEffortStep')
  expect(steps.map((step) => step.node.name)).toStrictEqual([
    'slashChoice:effort:default',
    'slashChoice:effort:low',
    'slashChoice:effort:medium',
    'slashChoice:effort:high',
    'slashChoice:effort:xhigh',
    'slashChoice:effort:max',
  ])
  expect(steps.map((step) => step.node.id)).toContain('ClaudeSlashEffort-effort-medium')
  expect(findByClass(row!, 'ClaudeModelEffortStepFilled')).toHaveLength(3)
})

test('shows the Ultracode switch with its state on the Ultracode row', () => {
  const off = findById(withPrompt('/'), 'ClaudeSlashItem-ultracode')
  expect(off!.node.ariaChecked).toBe(false)
  expect(findByClass(off!, 'ClaudeModelSwitch')).toHaveLength(1)
  expect(findByClass(off!, 'ClaudeModelSwitchOn')).toHaveLength(0)

  const on = findById(withPrompt('/', { selectedUltracode: true }), 'ClaudeSlashItem-ultracode')
  expect(on!.node.ariaChecked).toBe(true)
  expect(findByClass(on!, 'ClaudeModelSwitchOn')).toHaveLength(1)
})

test('shows the Thinking switch, on by default, on the Thinking row', () => {
  const on = findById(withPrompt('/'), 'ClaudeSlashItem-thinking')
  expect(on!.node.ariaChecked).toBe(true)
  expect(findByClass(on!, 'ClaudeSlashItemLabel').map(getText)).toStrictEqual(['Thinking'])
  expect(findByClass(on!, 'ClaudeModelSwitchOn')).toHaveLength(1)

  const off = findById(withPrompt('/', { selectedThinking: false }), 'ClaudeSlashItem-thinking')
  expect(off!.node.ariaChecked).toBe(false)
  expect(findByClass(off!, 'ClaudeModelSwitch')).toHaveLength(1)
  expect(findByClass(off!, 'ClaudeModelSwitchOn')).toHaveLength(0)
})

test('shows the fast mode switch, off by default, on the Toggle fast mode row', () => {
  const off = findById(withPrompt('/fast'), 'ClaudeSlashItem-fastMode')
  expect(off!.node.ariaChecked).toBe(false)
  expect(findByClass(off!, 'ClaudeSlashItemLabel').map(getText)).toStrictEqual(['Toggle fast mode'])
  expect(findByClass(off!, 'ClaudeModelSwitch')).toHaveLength(1)
  expect(findByClass(off!, 'ClaudeModelSwitchOn')).toHaveLength(0)

  const on = findById(withPrompt('/fast', { selectedFastMode: true }), 'ClaudeSlashItem-fastMode')
  expect(on!.node.ariaChecked).toBe(true)
  expect(findByClass(on!, 'ClaudeModelSwitchOn')).toHaveLength(1)

  // The rows without a switch have no checked state.
  const attach = findById(withPrompt('/attach'), 'ClaudeSlashItem-attachFile')
  expect(attach!.node).not.toHaveProperty('ariaChecked')
  expect(findByClass(attach!, 'ClaudeModelSwitch')).toHaveLength(0)
})

test('knows when the Effort row of the / menu is highlighted', () => {
  expect(isSlashEffortSelected(withPrompt('/effort'))).toBe(true)
  expect(isSlashEffortSelected(withPrompt('/switch'))).toBe(false)
  expect(isSlashEffortSelected(withPrompt('hello'))).toBe(false)
  expect(isSlashEffortSelected(withPrompt('/', { slashMenu: { dismissedPrompt: '', openedByButton: false, selectedIndex: 8 } }))).toBe(true)
  expect(isSlashEffortSelected(withPrompt('/effort', { slashMenu: { dismissedPrompt: '/effort', openedByButton: false, selectedIndex: 0 } }))).toBe(
    false,
  )
})
