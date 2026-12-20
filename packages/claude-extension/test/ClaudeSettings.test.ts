import { expect, test } from '@jest/globals'
import { defaultSettings } from '../src/parts/ClaudeSettings/ClaudeSettings.ts'
import { getClaudeSettings } from '../src/parts/GetClaudeSettings/GetClaudeSettings.ts'
import { parseClaudeSettings } from '../src/parts/ParseClaudeSettings/ParseClaudeSettings.ts'
import { parseEnvironmentVariables } from '../src/parts/ParseEnvironmentVariables/ParseEnvironmentVariables.ts'

test('uses the defaults of the Claude Code VS Code extension', () => {
  expect(parseClaudeSettings({})).toEqual({
    archiveInactiveSessions: true,
    attachOpenFile: true,
    contextUsageThreshold: 50,
    disableLoginPrompt: false,
    environmentVariables: {},
    escapeStopsClaude: true,
    initialPermissionMode: '',
    pinPrompt: true,
    respectGitIgnore: true,
    showMessageTimestamps: true,
    useCtrlEnterToSend: false,
  })
  expect(parseClaudeSettings({})).toEqual(defaultSettings)
})

test('reads valid values and ignores invalid ones', () => {
  expect(
    parseClaudeSettings({
      archiveInactiveSessions: false,
      attachOpenFile: false,
      disableLoginPrompt: true,
      escapeStopsClaude: false,
      initialPermissionMode: 'plan',
      pinPrompt: false,
      respectGitIgnore: false,
      showMessageTimestamps: false,
      useCtrlEnterToSend: true,
    }),
  ).toEqual({
    ...defaultSettings,
    archiveInactiveSessions: false,
    attachOpenFile: false,
    disableLoginPrompt: true,
    escapeStopsClaude: false,
    initialPermissionMode: 'plan',
    pinPrompt: false,
    respectGitIgnore: false,
    showMessageTimestamps: false,
    useCtrlEnterToSend: true,
  })
  expect(
    parseClaudeSettings({
      escapeStopsClaude: 'false',
      initialPermissionMode: 'bypassPermissions',
      pinPrompt: 0,
    }),
  ).toEqual(defaultSettings)
})

test('reads the context usage threshold as a percentage', () => {
  expect(parseClaudeSettings({ contextUsageThreshold: 80 }).contextUsageThreshold).toBe(80)
  expect(parseClaudeSettings({ contextUsageThreshold: 0 }).contextUsageThreshold).toBe(0)
  expect(parseClaudeSettings({ contextUsageThreshold: 100 }).contextUsageThreshold).toBe(100)
  expect(parseClaudeSettings({ contextUsageThreshold: 12.5 }).contextUsageThreshold).toBe(12.5)
  for (const value of [-1, 101, NaN, '80', null]) {
    expect(parseClaudeSettings({ contextUsageThreshold: value }).contextUsageThreshold).toBe(50)
  }
})

test('reads environment variables from name and value pairs', () => {
  expect(
    parseEnvironmentVariables([
      { name: 'ANTHROPIC_MODEL', value: 'claude-opus-5-5' },
      { name: 'EMPTY', value: '' },
      { name: 'ANTHROPIC_MODEL', value: 'claude-sonnet-5-5' },
      { name: '', value: 'no name' },
      { name: 'A=B', value: 'invalid name' },
      { name: 'NUMBER', value: 1 },
      null,
      'NAME=value',
    ]),
  ).toEqual({ ANTHROPIC_MODEL: 'claude-sonnet-5-5', EMPTY: '' })
  expect(parseEnvironmentVariables(undefined)).toEqual({})
  expect(parseEnvironmentVariables({ name: 'A', value: 'B' })).toEqual({})
})

test('reads each setting with the claude prefix', async () => {
  const values: Readonly<Record<string, unknown>> = {
    'claude.environmentVariables': [{ name: 'FOO', value: 'bar' }],
    'claude.initialPermissionMode': 'acceptEdits',
    'claude.useCtrlEnterToSend': true,
  }
  const settings = await getClaudeSettings(async (key) => values[key])
  expect(settings).toEqual({
    ...defaultSettings,
    environmentVariables: { FOO: 'bar' },
    initialPermissionMode: 'acceptEdits',
    useCtrlEnterToSend: true,
  })
})

test('uses the default of a setting that cannot be read', async () => {
  const settings = await getClaudeSettings(async (key) => {
    if (key === 'claude.pinPrompt') {
      throw new Error('preferences are not available')
    }
    return key === 'claude.escapeStopsClaude' ? false : undefined
  })
  expect(settings).toEqual({ ...defaultSettings, escapeStopsClaude: false })
})
