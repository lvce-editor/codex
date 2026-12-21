// cspell:ignore claudeai

import { expect, test } from '@jest/globals'
import type { LoginMethod } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getLoginArgs } from '../src/parts/GetLoginArgs/GetLoginArgs.ts'

test('signs in with a Claude subscription or an Anthropic Console account', () => {
  expect(getLoginArgs('subscription')).toStrictEqual(['auth', 'login', '--claudeai'])
  expect(getLoginArgs('console')).toStrictEqual(['auth', 'login', '--console'])
})

test('rejects an unknown login method', () => {
  expect(() => getLoginArgs('sso' as LoginMethod)).toThrow('Unknown login method: sso')
})
