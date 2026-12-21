import { expect, test } from '@jest/globals'
import { cyclePermissionMode } from '../src/parts/CyclePermissionMode/CyclePermissionMode.ts'

const closedMenu = { selectedIndex: 0, visible: false }

test('switches to the next mode and leaves a closed menu closed', () => {
  expect(cyclePermissionMode({ permissionMenu: closedMenu, selectedPermissionMode: '' })).toStrictEqual({
    permissionMenu: closedMenu,
    selectedPermissionMode: 'manual',
  })
  expect(cyclePermissionMode({ permissionMenu: closedMenu, selectedPermissionMode: 'acceptEdits' }).selectedPermissionMode).toBe('plan')
  expect(cyclePermissionMode({ permissionMenu: closedMenu, selectedPermissionMode: 'plan' }).selectedPermissionMode).toBe('auto')
  expect(cyclePermissionMode({ permissionMenu: closedMenu, selectedPermissionMode: 'auto' }).selectedPermissionMode).toBe('manual')
})

test('moves the highlight of an open menu to the new mode', () => {
  expect(cyclePermissionMode({ permissionMenu: { selectedIndex: 0, visible: true }, selectedPermissionMode: 'manual' })).toStrictEqual({
    permissionMenu: { selectedIndex: 1, visible: true },
    selectedPermissionMode: 'acceptEdits',
  })
})

test('changes the mode once when the highlight of an open menu is elsewhere', () => {
  // The highlight was moved to Auto with the arrow keys, but Shift+Tab
  // switches from the current mode.
  expect(cyclePermissionMode({ permissionMenu: { selectedIndex: 3, visible: true }, selectedPermissionMode: 'acceptEdits' })).toStrictEqual({
    permissionMenu: { selectedIndex: 2, visible: true },
    selectedPermissionMode: 'plan',
  })
})
