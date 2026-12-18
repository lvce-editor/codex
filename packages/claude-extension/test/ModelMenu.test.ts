// cspell:ignore xhigh

import { expect, test } from '@jest/globals'
import { claudeEfforts, claudeModels, closedModelMenu, findClaudeEffort, findClaudeModel } from '../src/parts/ClaudeModels/ClaudeModels.ts'
import { getModelButtonLabel } from '../src/parts/GetModelButtonLabel/GetModelButtonLabel.ts'
import { getModelItemKey } from '../src/parts/GetModelItemKey/GetModelItemKey.ts'
import { getModelMenuItems } from '../src/parts/GetModelMenuItems/GetModelMenuItems.ts'
import { getModelRunOptions } from '../src/parts/GetModelRunOptions/GetModelRunOptions.ts'
import { getPermissionButtonTitle } from '../src/parts/GetPermissionButtonTitle/GetPermissionButtonTitle.ts'
import { moveModelMenuSelection } from '../src/parts/MoveModelMenuSelection/MoveModelMenuSelection.ts'

test('lists the default, Fable, Opus and Sonnet models', () => {
  expect(claudeModels.map((model) => model.value)).toEqual(['', 'fable', 'opus', 'sonnet'])
  expect(findClaudeModel('opus')).toEqual({ label: 'Opus', value: 'opus' })
  expect(findClaudeModel('haiku')).toBeUndefined()
})

test('lists the effort levels of the Claude CLI', () => {
  expect(claudeEfforts.map((effort) => effort.value)).toEqual(['', 'low', 'medium', 'high', 'xhigh', 'max'])
  expect(findClaudeEffort('xhigh')).toEqual({ label: 'Extra high', value: 'xhigh' })
})

test('labels the Model button with the model and a non-default effort', () => {
  expect(getModelButtonLabel('opus', 'medium')).toBe('Opus Medium')
  expect(getModelButtonLabel('opus', '')).toBe('Opus')
  expect(getModelButtonLabel('', '')).toBe('Default')
  expect(getModelButtonLabel('', 'high')).toBe('Default High')
  expect(getModelButtonLabel('unknown', 'low')).toBe('Default Low')
})

test('checks the chosen model and effort in the menu rows', () => {
  const items = getModelMenuItems('fable', 'max')
  expect(items.filter((item) => item.checked).map((item) => getModelItemKey(item))).toEqual(['model:fable', 'effort:max'])
  expect(items.map((item) => getModelItemKey(item))).toHaveLength(claudeModels.length + claudeEfforts.length)
  expect(getModelItemKey({ group: 'effort', value: '' })).toBe('effort:default')
})

test('moves the highlight through the rows and wraps around at both ends', () => {
  expect(moveModelMenuSelection(0, 1, 10)).toBe(1)
  expect(moveModelMenuSelection(9, 1, 10)).toBe(0)
  expect(moveModelMenuSelection(0, -1, 10)).toBe(9)
  expect(moveModelMenuSelection(42, 0, 10)).toBe(9)
})

test('sends only the chosen model and effort to the CLI', () => {
  expect(getModelRunOptions('', '')).toEqual({})
  expect(getModelRunOptions('opus', '')).toEqual({ model: 'opus' })
  expect(getModelRunOptions('', 'low')).toEqual({ effort: 'low' })
  expect(getModelRunOptions('sonnet', 'max')).toEqual({ effort: 'max', model: 'sonnet' })
})

test('starts with the Model menu closed', () => {
  expect(closedModelMenu).toEqual({ selectedIndex: 0, visible: false })
})

test('describes the Mode button tooltip with the mode and the switch hint', () => {
  expect(getPermissionButtonTitle('plan')).toBe('Explores and presents a plan before editing. Click to change, or press Shift+Tab to switch.')
  expect(getPermissionButtonTitle('')).toBe('Asks before edits and most commands. Click to change, or press Shift+Tab to switch.')
})
