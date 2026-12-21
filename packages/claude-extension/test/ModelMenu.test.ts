// cspell:ignore xhigh ultracode

import { expect, test } from '@jest/globals'
import { claudeEfforts, claudeModels, closedModelMenu, findClaudeEffort, findClaudeModel } from '../src/parts/ClaudeModels/ClaudeModels.ts'
import { getCliResolvedModels } from '../src/parts/GetCliResolvedModels/GetCliResolvedModels.ts'
import { getModelButtonLabel } from '../src/parts/GetModelButtonLabel/GetModelButtonLabel.ts'
import { getModelChoice } from '../src/parts/GetModelChoice/GetModelChoice.ts'
import { getModelDisplayName } from '../src/parts/GetModelDisplayName/GetModelDisplayName.ts'
import { getModelItemKey } from '../src/parts/GetModelItemKey/GetModelItemKey.ts'
import { getModelMenuItems } from '../src/parts/GetModelMenuItems/GetModelMenuItems.ts'
import { getModelRunOptions } from '../src/parts/GetModelRunOptions/GetModelRunOptions.ts'
import { getPermissionButtonTitle } from '../src/parts/GetPermissionButtonTitle/GetPermissionButtonTitle.ts'
import { moveModelMenuRow } from '../src/parts/MoveModelMenuRow/MoveModelMenuRow.ts'
import { moveModelMenuSelection } from '../src/parts/MoveModelMenuSelection/MoveModelMenuSelection.ts'
import { stepModelMenuEffort } from '../src/parts/StepModelMenuEffort/StepModelMenuEffort.ts'

test('lists the default, Opus, Fable, Sonnet and Haiku models with descriptions', () => {
  expect(claudeModels.map((model) => model.value)).toStrictEqual(['', 'opus', 'fable', 'sonnet', 'haiku'])
  expect(findClaudeModel('opus')).toStrictEqual({ description: 'For complex work and everyday tasks', label: 'Opus', value: 'opus' })
  expect(findClaudeModel('haiku')).toStrictEqual({ description: 'Fastest for quick answers', label: 'Haiku', value: 'haiku' })
  expect(findClaudeModel('claude-opus-5-5')).toBeUndefined()
  expect(claudeModels.every((model) => model.description.length > 0)).toBe(true)
})

test('names model ids of the Claude CLI like the Claude Code VS Code extension', () => {
  expect(getModelDisplayName('claude-opus-5-5')).toBe('Opus 5.5')
  expect(getModelDisplayName('claude-fable-5-2')).toBe('Fable 5.2')
  expect(getModelDisplayName('claude-haiku-5-5')).toBe('Haiku 5.5')
  expect(getModelDisplayName('claude-opus-4-1-20250805')).toBe('Opus 4.1')
  expect(getModelDisplayName('claude-sonnet-4-20250514')).toBe('Sonnet 4')
  expect(getModelDisplayName('claude-3-5-sonnet-20241022')).toBe('Sonnet 3.5')
  expect(getModelDisplayName('claude-3-haiku-20240307')).toBe('Haiku 3')
  expect(getModelDisplayName('claude-opus-4-6[1m]')).toBe('Opus 4.6 (1M context)')
})

test('shows model ids that it does not know as they are', () => {
  expect(getModelDisplayName('mystery-model-7')).toBe('mystery-model-7')
  expect(getModelDisplayName('claude-mystery-5-5')).toBe('claude-mystery-5-5')
  expect(getModelDisplayName('us.anthropic.claude-opus-5-5-v1:0')).toBe('us.anthropic.claude-opus-5-5-v1:0')
  expect(getModelDisplayName('mystery[1m]')).toBe('mystery[1m]')
  expect(getModelDisplayName(' claude-opus-5-5 ')).toBe('Opus 5.5')
  expect(getModelDisplayName('')).toBe('')
})

test('lists the effort levels of the Claude CLI', () => {
  expect(claudeEfforts.map((effort) => effort.value)).toStrictEqual(['', 'low', 'medium', 'high', 'xhigh', 'max'])
  expect(findClaudeEffort('xhigh')).toStrictEqual({ label: 'Extra high', value: 'xhigh' })
})

test('labels the Model button with the model and a non-default effort', () => {
  expect(getModelButtonLabel('opus', 'medium')).toBe('Opus Medium')
  expect(getModelButtonLabel('opus', '')).toBe('Opus')
  expect(getModelButtonLabel('', '')).toBe('Default')
  expect(getModelButtonLabel('', 'high')).toBe('Default High')
  expect(getModelButtonLabel('unknown', 'low')).toBe('Default Low')
  expect(getModelButtonLabel('haiku', '')).toBe('Haiku')
})

test('labels the Model button with the model that the CLI resolved the choice to', () => {
  const resolved = { '': 'claude-opus-5-5', haiku: 'claude-haiku-5-5' }
  expect(getModelButtonLabel('', '', resolved)).toBe('Opus 5.5')
  expect(getModelButtonLabel('', 'medium', resolved)).toBe('Opus 5.5 Medium')
  expect(getModelButtonLabel('haiku', '', resolved)).toBe('Haiku 5.5')
  // A choice that no prompt used yet shows its name.
  expect(getModelButtonLabel('sonnet', '', resolved)).toBe('Sonnet')
  expect(getModelButtonLabel('unknown', '', resolved)).toBe('Opus 5.5')
  expect(getModelButtonLabel('', '', { '': 'mystery-model-7' })).toBe('mystery-model-7')
})

test('checks the chosen model and effort in the menu rows', () => {
  const items = getModelMenuItems('fable', 'max')
  expect(items.filter((item) => item.checked).map((item) => getModelItemKey(item))).toStrictEqual(['model:fable', 'effort:max'])
  // The models, the effort levels and the Ultracode switch.
  expect(items.map((item) => getModelItemKey(item))).toHaveLength(claudeModels.length + claudeEfforts.length + 1)
  expect(getModelItemKey({ group: 'effort', value: '' })).toBe('effort:default')
})

test('describes each model row and the default model with its resolved model', () => {
  const models = getModelMenuItems('', '').filter((item) => item.group === 'model')
  expect(models.map((item) => [item.label, item.description])).toStrictEqual([
    ['Default (recommended)', 'The default model of the Claude CLI'],
    ['Opus', 'For complex work and everyday tasks'],
    ['Fable', 'For your toughest challenges'],
    ['Sonnet', 'Most efficient for simpler tasks'],
    ['Haiku', 'Fastest for quick answers'],
  ])
  const resolved = getModelMenuItems('', '', { '': 'claude-opus-5-5', fable: 'claude-fable-5-2' }).filter((item) => item.group === 'model')
  expect(resolved.map((item) => [item.label, item.description]).slice(0, 3)).toStrictEqual([
    ['Default (recommended)', 'Opus 5.5'],
    ['Opus', 'For complex work and everyday tasks'],
    ['Fable 5.2', 'For your toughest challenges'],
  ])
  expect(getModelMenuItems('', '', { '': 'mystery-model-7' })[0].description).toBe('mystery-model-7')
  expect(
    getModelMenuItems('', '')
      .filter((item) => item.group === 'effort')
      .every((item) => item.description === ''),
  ).toBe(true)
})

test('moves the highlight through the rows and wraps around at both ends', () => {
  expect(moveModelMenuSelection(0, 1, 10)).toBe(1)
  expect(moveModelMenuSelection(9, 1, 10)).toBe(0)
  expect(moveModelMenuSelection(0, -1, 10)).toBe(9)
  expect(moveModelMenuSelection(42, 0, 10)).toBe(9)
})

// The rows of the menu: five models (0-4), six effort levels (5-10) and the
// Ultracode switch (11).
test('moves over the effort levels as one row and lands on the chosen level', () => {
  const items = getModelMenuItems('', 'medium')
  // Haiku, then the chosen effort level Medium, then Ultracode.
  expect(moveModelMenuRow(items, 4, 1)).toBe(7)
  expect(moveModelMenuRow(items, 7, 1)).toBe(11)
  expect(moveModelMenuRow(items, 5, 1)).toBe(11)
  expect(moveModelMenuRow(items, 10, -1)).toBe(4)
  expect(moveModelMenuRow(items, 11, -1)).toBe(7)
  expect(moveModelMenuRow(items, 0, 1)).toBe(1)
})

test('lands on the first effort level when no level is chosen', () => {
  const items = getModelMenuItems('', 'unknown')
  expect(moveModelMenuRow(items, 4, 1)).toBe(5)
})

test('wraps the row highlight around at both ends', () => {
  const items = getModelMenuItems('', '')
  expect(moveModelMenuRow(items, 11, 1)).toBe(0)
  expect(moveModelMenuRow(items, 0, -1)).toBe(11)
  // Seven rows: a full turn comes back to the same row.
  expect(moveModelMenuRow(items, 2, 7)).toBe(2)
  // An index past the end counts as the last row.
  expect(moveModelMenuRow(items, 42, 1)).toBe(0)
  expect(moveModelMenuRow([], 3, 1)).toBe(0)
})

test('steps the highlighted effort level and stops at the lowest and highest level', () => {
  const items = getModelMenuItems('', 'medium')
  expect(stepModelMenuEffort(items, 7, 1)).toBe(8)
  expect(stepModelMenuEffort(items, 7, -1)).toBe(6)
  expect(stepModelMenuEffort(items, 10, 1)).toBe(10)
  expect(stepModelMenuEffort(items, 5, -1)).toBe(5)
  expect(items[stepModelMenuEffort(items, 9, 1)].value).toBe('max')
})

test('does not step the effort level while a model or Ultracode is highlighted', () => {
  const items = getModelMenuItems('', '')
  expect(stepModelMenuEffort(items, 2, 1)).toBe(2)
  expect(stepModelMenuEffort(items, 11, -1)).toBe(11)
  expect(stepModelMenuEffort([], 0, 1)).toBe(0)
})

test('sends only the chosen model and effort to the CLI', () => {
  expect(getModelRunOptions('', '')).toStrictEqual({})
  expect(getModelRunOptions('opus', '')).toStrictEqual({ model: 'opus' })
  expect(getModelRunOptions('', 'low')).toStrictEqual({ effort: 'low' })
  expect(getModelRunOptions('sonnet', 'max')).toStrictEqual({ effort: 'max', model: 'sonnet' })
  expect(getModelRunOptions('haiku', '')).toStrictEqual({ model: 'haiku' })
})

test('sends Ultracode to the CLI only when it is on', () => {
  expect(getModelRunOptions('', '', false)).toStrictEqual({})
  expect(getModelRunOptions('', '', true)).toStrictEqual({ ultracode: true })
  expect(getModelRunOptions('opus', 'high', true)).toStrictEqual({ effort: 'high', model: 'opus', ultracode: true })
})

test('sends thinking to the CLI only when it is turned off', () => {
  expect(getModelRunOptions('', '', false, '', true)).toStrictEqual({})
  expect(getModelRunOptions('', '', false, '', false)).toStrictEqual({ thinking: false })
  expect(getModelRunOptions('opus', 'high', true, '', false)).toStrictEqual({ effort: 'high', model: 'opus', thinking: false, ultracode: true })
})

test('lists Ultracode after the effort levels, checked when it is on', () => {
  const off = getModelMenuItems('', '').at(-1)
  expect(off).toStrictEqual({ checked: false, description: '', group: 'ultracode', label: 'Ultracode', value: 'on' })
  const on = getModelMenuItems('', '', {}, true).at(-1)
  expect(on).toStrictEqual(expect.objectContaining({ checked: true, group: 'ultracode', label: 'Ultracode' }))
  expect(getModelItemKey(on as NonNullable<typeof on>)).toBe('ultracode:on')
})

test('reads the Ultracode row and the effort rows of a click', () => {
  expect(getModelChoice('ultracode:on')).toStrictEqual({ group: 'ultracode', value: 'on' })
  expect(getModelChoice('effort:default')).toStrictEqual({ group: 'effort', value: '' })
  expect(getModelChoice('mystery:on')).toBeUndefined()
})

test('starts with the Model menu closed', () => {
  expect(closedModelMenu).toStrictEqual({ selectedIndex: 0, visible: false })
})

test('describes the Mode button tooltip with the mode and the switch hint', () => {
  expect(getPermissionButtonTitle('plan')).toBe('Explores and presents a plan before editing. Click to change, or press Shift+Tab to switch.')
  expect(getPermissionButtonTitle('')).toBe(
    'Runs what it judges lower-risk, blocks the rest, rarely asks. Click to change, or press Shift+Tab to switch.',
  )
})

test('sends fast mode to the CLI only when it is on', () => {
  expect(getModelRunOptions('', '', false, '', true, false)).toStrictEqual({})
  expect(getModelRunOptions('', '', false, '', true, true)).toStrictEqual({ fastMode: true })
  expect(getModelRunOptions('haiku', '', true, '', true, true)).toStrictEqual({ fastMode: true, model: 'haiku', ultracode: true })
  // Fast mode is sent with the other model options.
  expect(getModelRunOptions('haiku', 'low', false, 'Explanatory', false, true)).toStrictEqual({
    effort: 'low',
    fastMode: true,
    model: 'haiku',
    outputStyle: 'Explanatory',
    thinking: false,
  })
})

const initializeModels = [
  {
    description: 'Opus 5.5 · For complex work and everyday tasks',
    displayName: 'Default (recommended)',
    resolvedModel: 'claude-opus-5-5',
    value: 'default',
  },
  { description: 'For complex work and everyday tasks', displayName: 'Opus 5.5', resolvedModel: 'claude-opus-5-5', value: 'opus' },
  { description: 'For your toughest challenges', displayName: 'Fable 5.2', resolvedModel: 'claude-fable-5-2', value: 'fable' },
  { description: 'Some other model', displayName: 'Mystery', resolvedModel: 'claude-mystery-1', value: 'mystery' },
  { description: '', displayName: 'Sonnet', resolvedModel: '', value: 'sonnet' },
]

test('maps the models of the initialize response to the model choices', () => {
  expect(getCliResolvedModels(initializeModels)).toStrictEqual({ '': 'claude-opus-5-5', fable: 'claude-fable-5-2', opus: 'claude-opus-5-5' })
  expect(getCliResolvedModels([])).toStrictEqual({})
})

test('names the Model menu rows with the versions before the first prompt', () => {
  const items = getModelMenuItems('', '', getCliResolvedModels(initializeModels))
  const models = items.filter((item) => item.group === 'model')
  expect(models.map((item) => [item.label, item.description])).toStrictEqual([
    ['Default (recommended)', 'Opus 5.5'],
    ['Opus 5.5', 'For complex work and everyday tasks'],
    ['Fable 5.2', 'For your toughest challenges'],
    ['Sonnet', 'Most efficient for simpler tasks'],
    ['Haiku', 'Fastest for quick answers'],
  ])
})

test('labels the Model button with the version before the first prompt and the effort', () => {
  const resolved = getCliResolvedModels(initializeModels)
  expect(getModelButtonLabel('', '', resolved)).toBe('Opus 5.5')
  expect(getModelButtonLabel('', 'high', resolved)).toBe('Opus 5.5 High')
  expect(getModelButtonLabel('opus', 'high', resolved)).toBe('Opus 5.5 High')
})

test('keeps the built-in names when the initialize response lists no models', () => {
  const items = getModelMenuItems('', '', getCliResolvedModels([]))
  expect(items[0]).toMatchObject({ description: 'The default model of the Claude CLI', label: 'Default (recommended)' })
  expect(items[1]).toMatchObject({ description: 'For complex work and everyday tasks', label: 'Opus' })
  expect(getModelButtonLabel('', '', {})).toBe('Default')
})
