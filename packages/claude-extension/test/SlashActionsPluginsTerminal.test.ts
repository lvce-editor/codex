import { expect, test } from '@jest/globals'
import { findPromptCommand } from '../src/parts/FindPromptCommand/FindPromptCommand.ts'
import { getSlashMenuItems } from '../src/parts/GetSlashMenuItems/GetSlashMenuItems.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { slashCommands } from '../src/parts/SlashCommands/SlashCommands.ts'

const getMenuIds = (prompt: string): readonly string[] => getSlashMenuItems({ ...createInitialState(), prompt }).map((item) => item.id)

test('a typed /plugin runs the Manage plugins action instead of sending it to the CLI', () => {
  expect(findPromptCommand('/plugin')?.id).toBe('managePlugins')
})

test('the Manage plugins action replaces the plugin command of the CLI in the menu', () => {
  expect(getMenuIds('/plugin')).toStrictEqual(['managePlugins'])
})

test('the Open Claude in Terminal action is listed in the Session section', () => {
  const command = slashCommands.find((item) => item.id === 'openInTerminal')
  expect(command?.label).toBe('Open Claude in Terminal')
  expect(command?.section).toBe('Session')
  expect(getMenuIds('/terminal')).toStrictEqual(['openInTerminal'])
})
