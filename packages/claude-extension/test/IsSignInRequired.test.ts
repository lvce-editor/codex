import { expect, test } from '@jest/globals'
import type { AccountStatus } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { defaultSettings } from '../src/parts/ClaudeSettings/ClaudeSettings.ts'
import { isSignInRequired } from '../src/parts/IsSignInRequired/IsSignInRequired.ts'

const account = (overrides: Partial<AccountStatus> = {}): AccountStatus => ({
  authMethod: 'none',
  error: '',
  installed: true,
  loggedIn: false,
  subscriptionType: '',
  ...overrides,
})

test('asks to sign in before a prompt while logged out', () => {
  expect(isSignInRequired(account(), defaultSettings)).toBe(true)
})

test('lets the CLI decide when the login is unknown or not needed', () => {
  // Not read yet.
  expect(isSignInRequired(null, defaultSettings)).toBe(false)
  expect(isSignInRequired(account({ authMethod: 'claude.ai', loggedIn: true }), defaultSettings)).toBe(false)
  // The not installed notice explains the missing CLI instead.
  expect(isSignInRequired(account({ installed: false }), defaultSettings)).toBe(false)
  // A cloud provider, see claude.disableLoginPrompt.
  expect(isSignInRequired(account(), { ...defaultSettings, disableLoginPrompt: true })).toBe(false)
  // An API key in claude.environmentVariables, which `claude auth status` does not see.
  expect(isSignInRequired(account(), { ...defaultSettings, environmentVariables: { ANTHROPIC_API_KEY: 'sk-test' } })).toBe(false)
})
