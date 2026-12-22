import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getComposerTooltipKeyContext } from '../src/parts/GetComposerTooltipKeyContext/GetComposerTooltipKeyContext.ts'
import { getSettingsKeyContext } from '../src/parts/GetSettingsKeyContext/GetSettingsKeyContext.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isComposerButtonName } from '../src/parts/IsComposerButtonName/IsComposerButtonName.ts'
import { isComposerTooltipShown } from '../src/parts/IsComposerTooltipShown/IsComposerTooltipShown.ts'
import { isComposerTooltipVisible } from '../src/parts/IsComposerTooltipVisible/IsComposerTooltipVisible.ts'

const focusedState = (overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  composerButtonFocus: 'toggleAddMenu',
  ...overrides,
})

const busyState = (overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  activeRunId: 'run-1',
  settings: { ...createInitialState().settings, escapeStopsClaude: true },
  ...overrides,
})

test('shows the tooltip while a composer button has the focus', () => {
  expect(isComposerTooltipVisible(focusedState())).toBe(true)
  expect(isComposerTooltipVisible(createInitialState())).toBe(false)
})

test('Escape hides the tooltip, and it stays hidden until another button gets the focus', () => {
  expect(isComposerTooltipVisible(focusedState({ composerTooltipDismissed: true }))).toBe(false)
  expect(getComposerTooltipKeyContext(focusedState({ composerTooltipDismissed: true }))).toStrictEqual({ 'claude.composerTooltip': false })
})

test('only the focused button shows its tooltip', () => {
  const state = focusedState({ composerButtonFocus: 'toggleModelMenu' })
  expect(isComposerTooltipShown(state, 'toggleModelMenu')).toBe(true)
  expect(isComposerTooltipShown(state, 'toggleAddMenu')).toBe(false)
})

test('the open menus hide the tooltip', () => {
  expect(isComposerTooltipVisible(focusedState({ addMenu: { selectedIndex: 0, visible: true } }))).toBe(false)
  const modelMenu = { ...createInitialState().modelMenu, visible: true }
  expect(isComposerTooltipVisible(focusedState({ modelMenu }))).toBe(false)
  expect(isComposerTooltipVisible(focusedState({ permissionMenu: { selectedIndex: 0, visible: true } }))).toBe(false)
})

test('the keybinding context follows the visible tooltip', () => {
  expect(getComposerTooltipKeyContext(focusedState())).toStrictEqual({ 'claude.composerTooltip': true })
  expect(getComposerTooltipKeyContext(createInitialState())).toStrictEqual({ 'claude.composerTooltip': false })
})

test('while Claude works, Escape stops it and does not hide the tooltip', () => {
  const busy = busyState({ composerButtonFocus: 'toggleAddMenu' })
  expect(getSettingsKeyContext(busy)['claude.escapeStops']).toBe(true)
  expect(getComposerTooltipKeyContext(busy)).toStrictEqual({ 'claude.composerTooltip': false })
})

test('while Claude works with Escape not stopping it, Escape hides the tooltip', () => {
  const busy = busyState({ composerButtonFocus: 'toggleAddMenu', settings: { ...createInitialState().settings, escapeStopsClaude: false } })
  expect(getSettingsKeyContext(busy)['claude.escapeStops']).toBe(false)
  expect(getComposerTooltipKeyContext(busy)).toStrictEqual({ 'claude.composerTooltip': true })
})

test('recognizes the buttons of the composer that show a tooltip', () => {
  expect(isComposerButtonName('toggleAddMenu')).toBe(true)
  expect(isComposerButtonName('toggleModelMenu')).toBe(true)
  expect(isComposerButtonName('togglePermissionMenu')).toBe(true)
  expect(isComposerButtonName('submit')).toBe(true)
  expect(isComposerButtonName('stop')).toBe(true)
  expect(isComposerButtonName('prompt')).toBe(false)
  expect(isComposerButtonName('dismissActiveFile')).toBe(false)
})
