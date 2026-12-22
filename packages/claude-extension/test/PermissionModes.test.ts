import { expect, test } from '@jest/globals'
import { getCurrentPermissionModeId } from '../src/parts/GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'
import { getInitialPermissionIndex } from '../src/parts/GetInitialPermissionIndex/GetInitialPermissionIndex.ts'
import { getNextPermissionModeId } from '../src/parts/GetNextPermissionModeId/GetNextPermissionModeId.ts'
import { getPermissionCliValue } from '../src/parts/GetPermissionCliValue/GetPermissionCliValue.ts'
import { getPermissionLabel } from '../src/parts/GetPermissionLabel/GetPermissionLabel.ts'
import { getPermissionMenuItems } from '../src/parts/GetPermissionMenuItems/GetPermissionMenuItems.ts'
import { getSelectedPermissionModeId } from '../src/parts/GetSelectedPermissionModeId/GetSelectedPermissionModeId.ts'
import { movePermissionSelection } from '../src/parts/MovePermissionSelection/MovePermissionSelection.ts'
import { permissionModes } from '../src/parts/PermissionModes/PermissionModes.ts'

test('lists the Modes of the Claude Code extension in order', () => {
  expect(permissionModes.map((mode) => [mode.id, mode.label, mode.cliValue])).toStrictEqual([
    ['manual', 'Manual', 'default'],
    ['acceptEdits', 'Accept edits', 'acceptEdits'],
    ['plan', 'Plan', 'plan'],
    ['auto', 'Auto', 'auto'],
  ])
})

test('describes each mode like the Mode menu of the Claude Code extension', () => {
  expect(permissionModes.map((mode) => mode.description)).toStrictEqual([
    'Asks before edits and most commands',
    'Edits and deletes project files without asking',
    'Explores and presents a plan before editing',
    'Runs what it judges lower-risk, blocks the rest, rarely asks',
  ])
})

test('falls back to Auto when no mode was chosen', () => {
  expect(getCurrentPermissionModeId('')).toBe('auto')
  expect(getPermissionLabel('')).toBe('Auto')
  expect(getPermissionCliValue('')).toBe('auto')
  expect(getPermissionCliValue('unknown')).toBe('auto')
  expect(getInitialPermissionIndex('')).toBe(3)
})

test('sends the chosen mode to the CLI', () => {
  expect(getPermissionLabel('plan')).toBe('Plan')
  expect(getPermissionCliValue('plan')).toBe('plan')
  expect(getPermissionCliValue('manual')).toBe('default')
})

test('checks the chosen mode in the menu', () => {
  const items = getPermissionMenuItems('auto')
  expect(items.filter((item) => item.checked).map((item) => item.id)).toStrictEqual(['auto'])
  expect(getPermissionMenuItems('')[3]?.checked).toBe(true)
})

test('opens the menu on the chosen mode', () => {
  expect(getInitialPermissionIndex('plan')).toBe(2)
})

test('wraps the highlight around at both ends', () => {
  expect(movePermissionSelection(0, -1)).toBe(3)
  expect(movePermissionSelection(3, 1)).toBe(0)
  expect(movePermissionSelection(1, 1)).toBe(2)
  expect(getSelectedPermissionModeId(2)).toBe('plan')
  expect(getSelectedPermissionModeId(99)).toBe('auto')
})

test('cycles through the modes for Shift+Tab', () => {
  expect(getNextPermissionModeId('')).toBe('manual')
  expect(getNextPermissionModeId('auto')).toBe('manual')
  expect(getNextPermissionModeId('plan')).toBe('auto')
})
