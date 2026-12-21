import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { insertSlashCommand } from '../src/parts/InsertSlashCommand/InsertSlashCommand.ts'
import { isSlashMenuOpen } from '../src/parts/IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { render } from '../src/parts/Render/Render.ts'
import { closedSlashMenu } from '../src/parts/SlashCommands/SlashCommands.ts'

const createState = (overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  ...overrides,
})

const openedByButton = { ...closedSlashMenu, openedByButton: true }

// The names of the buttons of the composer footer, in the order of the
// document, which is also the order of the Tab key.
const getFooterButtonNames = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .filter((node) => node.type === VirtualDomElements.Button && typeof node.name === 'string')
    .map((node) => node.name as string)
    .filter((name) => ['submit', 'toggleAddMenu', 'toggleModelMenu', 'togglePermissionMenu', 'toggleSlashMenu'].includes(name))

test('the / button follows the + button and comes before the Model and Mode buttons', () => {
  expect(getFooterButtonNames(createState())).toStrictEqual(['toggleAddMenu', 'toggleSlashMenu', 'toggleModelMenu', 'togglePermissionMenu', 'submit'])
})

const findSlashButton = (state: Readonly<ClaudeViewState>): unknown => render(state).find((node) => node.name === 'toggleSlashMenu')

test('the / button reports whether the / menu is open', () => {
  const button = findSlashButton
  expect(button(createState())).toStrictEqual(
    expect.objectContaining({
      ariaExpanded: false,
      ariaLabel: 'Show command menu (/)',
      className: 'ClaudeSlashButton',
      title: 'Show command menu (/)',
    }),
  )
  expect(button(createState({ prompt: '/' }))).toStrictEqual(
    expect.objectContaining({ ariaExpanded: true, className: 'ClaudeSlashButton ClaudeSlashButtonActive' }),
  )
  expect(button(createState({ prompt: 'hello', slashMenu: openedByButton }))).toStrictEqual(expect.objectContaining({ ariaExpanded: true }))
})

test('a menu opened by the / button lists the commands of a bare slash and keeps the prompt', () => {
  const bareSlash = getSlashMenuItems(createState({ prompt: '/' })).map((item) => item.id)
  const state = createState({ prompt: 'hello', slashMenu: openedByButton })
  expect(getSlashMenuItems(state).map((item) => item.id)).toStrictEqual(bareSlash)
  expect(isSlashMenuOpen(state)).toBe(true)
  expect(isSlashMenuOpen(createState({ prompt: 'hello' }))).toBe(false)
})

test('a menu opened by the / button filters by a slash command typed in the prompt', () => {
  const state = createState({ prompt: 'hello /mod', slashMenu: openedByButton })
  expect(getSlashMenuItems(state).map((item) => item.id)).toStrictEqual(['switchModel', 'fastMode', 'modes'])
})

test('a menu opened by the / button yields to the other menus', () => {
  const state = createState({ prompt: 'hello', slashMenu: openedByButton })
  expect(isSlashMenuOpen({ ...state, addMenu: { selectedIndex: 0, visible: true } })).toBe(false)
  expect(isSlashMenuOpen({ ...state, historyVisible: true })).toBe(false)
})

test('insertSlashCommand replaces the slash command being typed', () => {
  expect(insertSlashCommand('/mo', '/model ')).toBe('/model ')
  expect(insertSlashCommand('hello /mo', '/model ')).toBe('hello /model ')
})

test('insertSlashCommand follows the text of a prompt without a slash command', () => {
  expect(insertSlashCommand('hello', '/model ')).toBe('hello /model ')
  expect(insertSlashCommand('hello ', '/model ')).toBe('hello /model ')
  expect(insertSlashCommand('hello\n', '/model ')).toBe('hello\n/model ')
  expect(insertSlashCommand('', '/model ')).toBe('/model ')
})
