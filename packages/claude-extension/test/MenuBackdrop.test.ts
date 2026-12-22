import { expect, test } from '@jest/globals'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { openedAddMenu } from '../src/parts/Attachments/Attachments.ts'
import { closedModelMenu } from '../src/parts/ClaudeModels/ClaudeModels.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { closeMenusName, renderMenuBackdrop } from '../src/parts/RenderMenuBackdrop/RenderMenuBackdrop.ts'

const createState = (overrides: Readonly<Partial<ClaudeViewState>> = {}): ClaudeViewState => ({
  ...createInitialState(),
  ...overrides,
})

test('renders no backdrop while no menu is open', () => {
  expect(renderMenuBackdrop(createState())).toStrictEqual([])
})

test('renders a backdrop that closes the menus while the Mode picker is open', () => {
  const state = createState({ permissionMenu: { selectedIndex: 0, visible: true } })
  expect(renderMenuBackdrop(state)).toHaveLength(1)
  expect(renderMenuBackdrop(state)[0].node).toMatchObject({ className: 'ClaudeMenuBackdrop', name: closeMenusName, onClick: 'handleClick' })
})

test('renders a backdrop while the Model, add or message menu is open', () => {
  expect(renderMenuBackdrop(createState({ modelMenu: { ...closedModelMenu, visible: true } }))).toHaveLength(1)
  expect(renderMenuBackdrop(createState({ addMenu: { ...openedAddMenu } }))).toHaveLength(1)
  expect(renderMenuBackdrop(createState({ messageMenu: { entryId: 'entry-1', selectedIndex: 0 } }))).toHaveLength(1)
})
