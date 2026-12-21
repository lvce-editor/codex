// cspell:ignore menuitemradio

import { expect, test } from '@jest/globals'
import { getCurrentOutputStyle } from '../src/parts/GetCurrentOutputStyle/GetCurrentOutputStyle.ts'
import { getModelRunOptions } from '../src/parts/GetModelRunOptions/GetModelRunOptions.ts'
import { getOutputStyleMenuItems } from '../src/parts/GetOutputStyleMenuItems/GetOutputStyleMenuItems.ts'
import { getOutputStyleItemId } from '../src/parts/OutputStyles/OutputStyles.ts'

test('the current output style is the chosen one, then the CLI one, then the default', () => {
  expect(getCurrentOutputStyle('Explanatory', 'Learning')).toBe('Explanatory')
  expect(getCurrentOutputStyle('', 'Learning')).toBe('Learning')
  expect(getCurrentOutputStyle('', '')).toBe('default')
})

test('the menu lists the output styles of the CLI with the current one checked', () => {
  const styles = ['default', 'Proactive', 'Explanatory', 'Learning']
  expect(getOutputStyleMenuItems(styles, 'Explanatory', 'default')).toStrictEqual([
    { checked: false, label: 'Default', name: 'default' },
    { checked: false, label: 'Proactive', name: 'Proactive' },
    { checked: true, label: 'Explanatory', name: 'Explanatory' },
    { checked: false, label: 'Learning', name: 'Learning' },
  ])
})

test('the menu falls back to the default style when the CLI reports none', () => {
  expect(getOutputStyleMenuItems([], '', '')).toStrictEqual([{ checked: true, label: 'Default', name: 'default' }])
})

test('the menu checks the style the CLI uses when no style was chosen', () => {
  expect(getOutputStyleMenuItems(['default', 'Concise'], '', 'Concise')).toStrictEqual([
    { checked: false, label: 'Default', name: 'default' },
    { checked: true, label: 'Concise', name: 'Concise' },
  ])
})

test('item ids are numbered by their position in the menu', () => {
  expect(getOutputStyleItemId(3)).toBe('ClaudeOutputStyleItem-3')
})

test('only a chosen output style is sent with a prompt', () => {
  expect(getModelRunOptions('', '', false, '')).toStrictEqual({})
  expect(getModelRunOptions('', '', false, 'Explanatory')).toStrictEqual({ outputStyle: 'Explanatory' })
})
