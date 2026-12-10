import { expect, test } from '@jest/globals'
import type { CodexModel } from '../src/parts/CodexTypes/CodexTypes.ts'
import { findSlashCommand } from '../src/parts/FindSlashCommand/FindSlashCommand.ts'
import { getSelectedIndex } from '../src/parts/GetSelectedIndex/GetSelectedIndex.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashQuery } from '../src/parts/GetSlashQuery/GetSlashQuery.ts'
import { isSlashMenuOpen } from '../src/parts/IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { moveSelection } from '../src/parts/MoveSelection/MoveSelection.ts'
import {
  createInitialState,
  type CodexViewState,
} from '../src/parts/ViewState/ViewState.ts'

const model: CodexModel = {
  defaultReasoningEffort: 'medium',
  description: 'Test model',
  displayName: 'Test Model',
  id: 'test-model',
  isDefault: true,
  model: 'test-model',
  supportedReasoningEfforts: [
    { description: 'Fast', reasoningEffort: 'low' },
    { description: 'Balanced', reasoningEffort: 'medium' },
  ],
}

const createState = (
  overrides: Readonly<Partial<CodexViewState>> = {},
): CodexViewState => ({
  ...createInitialState(),
  loading: false,
  models: [model],
  ...overrides,
})

test('parses slash queries', () => {
  expect(getSlashQuery('/')).toBe('')
  expect(getSlashQuery('/Sta')).toBe('sta')
  expect(getSlashQuery('/status now')).toBeUndefined()
  expect(getSlashQuery('hello /status')).toBeUndefined()
})

test('lists all commands for a bare slash', () => {
  const items = getSlashMenuItems(createState({ prompt: '/' }))
  expect(items.map((item) => item.id)).toEqual([
    'review',
    'feedback',
    'goal',
    'ide-context',
    'init',
    'mcp',
    'model',
    'plan',
    'reasoning',
    'sketch',
    'status',
  ])
})

test('filters commands by prefix of a word', () => {
  expect(
    getSlashMenuItems(createState({ prompt: '/st' })).map((item) => item.id),
  ).toEqual(['status'])
  expect(
    getSlashMenuItems(createState({ prompt: '/re' })).map((item) => item.id),
  ).toEqual(['review', 'reasoning'])
  expect(getSlashMenuItems(createState({ prompt: '/zzz' }))).toEqual([])
})

test('shows the current model and effort as descriptions', () => {
  const items = getSlashMenuItems(createState({ prompt: '/' }))
  expect(items.find((item) => item.id === 'model')?.description).toBe(
    'Test Model Medium',
  )
  expect(items.find((item) => item.id === 'reasoning')?.description).toBe(
    'Medium',
  )
})

test('does not open after it was dismissed for the same prompt', () => {
  const state = createState({
    prompt: '/st',
    slashMenu: { dismissedPrompt: '/st', selectedIndex: 0, submenu: '' },
  })
  expect(isSlashMenuOpen(state)).toBe(false)
})

test('lists models and reasoning efforts in submenus', () => {
  const models = getSlashMenuItems(
    createState({
      slashMenu: { dismissedPrompt: '', selectedIndex: 0, submenu: 'model' },
    }),
  )
  expect(models).toEqual([
    expect.objectContaining({ checked: true, id: 'model:test-model' }),
  ])
  const efforts = getSlashMenuItems(
    createState({
      selectedEffort: 'low',
      slashMenu: {
        dismissedPrompt: '',
        selectedIndex: 0,
        submenu: 'reasoning',
      },
    }),
  )
  expect(efforts.map((item) => [item.id, item.checked])).toEqual([
    ['reasoning:low', true],
    ['reasoning:medium', false],
  ])
})

test('wraps keyboard selection', () => {
  const state = createState({ prompt: '/re' })
  expect(getSelectedIndex(state)).toBe(0)
  expect(moveSelection(state, -1)).toBe(1)
  expect(
    moveSelection(
      { ...state, slashMenu: { ...state.slashMenu, selectedIndex: 1 } },
      1,
    ),
  ).toBe(0)
})

test('finds a fully typed command', () => {
  expect(findSlashCommand(' /status ')?.id).toBe('status')
  expect(findSlashCommand('/plan-mode')?.id).toBe('plan')
  expect(findSlashCommand('/unknown')).toBeUndefined()
  expect(findSlashCommand('status')).toBeUndefined()
})
