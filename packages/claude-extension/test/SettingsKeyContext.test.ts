import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { openedAddMenu } from '../src/parts/Attachments/Attachments.ts'
import { getSettingsKeyContext } from '../src/parts/GetSettingsKeyContext/GetSettingsKeyContext.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'

const createState = (
  overrides: Readonly<Partial<ClaudeViewState>> = {},
): ClaudeViewState => ({
  ...createInitialState(),
  composerFocused: true,
  ...overrides,
})

test('Enter and Ctrl+Enter send while the prompt has the focus', () => {
  expect(getSettingsKeyContext(createState())).toEqual({
    'claude.composerFocus': true,
    'claude.enterSends': true,
    'claude.escapeStops': false,
  })
  expect(
    getSettingsKeyContext(createState({ composerFocused: false })),
  ).toEqual({
    'claude.composerFocus': false,
    'claude.enterSends': false,
    'claude.escapeStops': false,
  })
})

test('only Ctrl+Enter sends when claude.useCtrlEnterToSend is on', () => {
  const state = createState()
  const context = getSettingsKeyContext({
    ...state,
    settings: { ...state.settings, useCtrlEnterToSend: true },
  })
  expect(context['claude.composerFocus']).toBe(true)
  expect(context['claude.enterSends']).toBe(false)
})

test('menus keep Enter and Escape', () => {
  const menus: readonly Partial<ClaudeViewState>[] = [
    { addMenu: openedAddMenu },
    { permissionMenu: { selectedIndex: 0, visible: true } },
    { messageMenu: { entryId: 'run-1', selectedIndex: 0 } },
    { prompt: '/' },
  ]
  for (const menu of menus) {
    expect(
      getSettingsKeyContext(createState({ activeRunId: 'run-1', ...menu })),
    ).toEqual({
      'claude.composerFocus': false,
      'claude.enterSends': false,
      'claude.escapeStops': false,
    })
  }
})

test('Escape stops Claude while it works unless claude.escapeStopsClaude is off', () => {
  const running = createState({ activeRunId: 'run-1', composerFocused: false })
  expect(getSettingsKeyContext(running)['claude.escapeStops']).toBe(true)
  expect(
    getSettingsKeyContext({ ...running, activeRunId: '', starting: true })[
      'claude.escapeStops'
    ],
  ).toBe(true)
  expect(
    getSettingsKeyContext({
      ...running,
      settings: { ...running.settings, escapeStopsClaude: false },
    })['claude.escapeStops'],
  ).toBe(false)
  expect(
    getSettingsKeyContext({ ...running, historyVisible: true })[
      'claude.escapeStops'
    ],
  ).toBe(false)
})
