import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashQuery } from '../src/parts/GetSlashQuery/GetSlashQuery.ts'
import { getSlashSelectedIndex } from '../src/parts/GetSlashSelectedIndex/GetSlashSelectedIndex.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isSlashMenuOpen } from '../src/parts/IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { moveSlashSelection } from '../src/parts/MoveSlashSelection/MoveSlashSelection.ts'

const withPrompt = (prompt: string): ClaudeViewState => ({
  ...createInitialState(),
  prompt,
})

test('reads the query of a prompt that starts with a slash', () => {
  expect(getSlashQuery('/')).toBe('')
  expect(getSlashQuery('/Mod')).toBe('mod')
  expect(getSlashQuery('hello')).toBeUndefined()
  expect(getSlashQuery('/mod now')).toBeUndefined()
})

test('lists every command for a bare slash and filters by the query', () => {
  expect(getSlashMenuItems(withPrompt('/')).map((item) => item.id)).toEqual(['attachFile', 'mentionFile', 'newChat', 'clear', 'modes', 'usage'])
  expect(getSlashMenuItems(withPrompt('/mod')).map((item) => item.id)).toEqual(['modes'])
  expect(getSlashMenuItems(withPrompt('/file')).map((item) => item.id)).toEqual(['attachFile', 'mentionFile'])
  expect(getSlashMenuItems(withPrompt('/usage')).map((item) => item.id)).toEqual(['usage'])
  expect(getSlashMenuItems(withPrompt('/clear')).map((item) => item.id)).toEqual(['clear'])
  expect(getSlashMenuItems(withPrompt('/zzz'))).toEqual([])
  expect(getSlashMenuItems(withPrompt('hello'))).toEqual([])
})

test('stays closed for a dismissed prompt until the prompt changes', () => {
  const state = {
    ...withPrompt('/mo'),
    slashMenu: { dismissedPrompt: '/mo', selectedIndex: 0 },
  }
  expect(getSlashMenuItems(state)).toEqual([])
  expect(isSlashMenuOpen(state)).toBe(false)
  expect(isSlashMenuOpen({ ...state, prompt: '/mod' })).toBe(true)
})

test('yields to the other menus of the view', () => {
  const state = withPrompt('/')
  expect(isSlashMenuOpen(state)).toBe(true)
  expect(isSlashMenuOpen({ ...state, addMenu: { selectedIndex: 0, visible: true } })).toBe(false)
  expect(
    isSlashMenuOpen({
      ...state,
      permissionMenu: { selectedIndex: 0, visible: true },
    }),
  ).toBe(false)
  expect(isSlashMenuOpen({ ...state, historyVisible: true })).toBe(false)
})

test('wraps the highlight around the items', () => {
  expect(moveSlashSelection(0, -1, 4)).toBe(3)
  expect(moveSlashSelection(3, 1, 4)).toBe(0)
  expect(moveSlashSelection(1, 1, 4)).toBe(2)
  expect(moveSlashSelection(0, 1, 0)).toBe(0)
})

test('keeps the highlight inside the items after the query changed', () => {
  expect(getSlashSelectedIndex(3, 1)).toBe(0)
  expect(getSlashSelectedIndex(-1, 4)).toBe(0)
})
