import { expect, test } from '@jest/globals'
import type {
  AccountStatus,
  ClaudeEntry,
  RateLimitInfo,
} from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import {
  getAccountLabel,
  getAccountNotice,
  getEntryErrorMessage,
  getRateLimitNotice,
  getUnavailableNotice,
  getUsageLimitMessage,
} from '../src/parts/Notices/Notices.ts'

const resetsRegex = /^You've hit your 5-hour limit\. It resets .+\. Upgrade/

const account = (overrides: Partial<AccountStatus> = {}): AccountStatus => ({
  authMethod: 'claude.ai',
  error: '',
  installed: true,
  loggedIn: true,
  subscriptionType: 'pro',
  ...overrides,
})

const limit = (overrides: Partial<RateLimitInfo> = {}): RateLimitInfo => ({
  rateLimitType: 'five_hour',
  resetsAt: 0,
  status: 'rejected',
  utilization: -1,
  ...overrides,
})

test('labels the login method and plan', () => {
  expect(getAccountLabel(account())).toBe('Claude Pro')
  expect(getAccountLabel(account({ subscriptionType: 'max' }))).toBe(
    'Claude Max',
  )
  expect(getAccountLabel(account({ subscriptionType: '' }))).toBe(
    'Claude account',
  )
  expect(getAccountLabel(account({ authMethod: 'api_key' }))).toBe('API key')
  expect(getAccountLabel(account({ loggedIn: false }))).toBe('')
})

test('shows a notice for a missing CLI, a missing login and the free plan', () => {
  expect(getAccountNotice(null)).toBeUndefined()
  expect(getAccountNotice(account())).toBeUndefined()
  expect(
    getAccountNotice(
      account({ error: 'Could not find the Claude CLI', installed: false }),
    ),
  ).toEqual(
    expect.objectContaining({
      action: { label: 'Retry', name: 'refreshAccount' },
      id: 'notInstalled',
      kind: 'error',
      message: 'Could not find the Claude CLI',
    }),
  )
  expect(getAccountNotice(account({ loggedIn: false }))).toEqual(
    expect.objectContaining({ id: 'notLoggedIn', kind: 'warning' }),
  )
  expect(getAccountNotice(account({ subscriptionType: 'free' }))).toEqual(
    expect.objectContaining({ id: 'freePlan' }),
  )
})

test('describes usage limits for each plan', () => {
  expect(getUsageLimitMessage(limit(), account())).toBe(
    "You've hit your 5-hour limit. Upgrade to Max for higher limits.",
  )
  expect(
    getUsageLimitMessage(
      limit({ rateLimitType: 'seven_day' }),
      account({ subscriptionType: 'max' }),
    ),
  ).toBe("You've hit your weekly limit.")
  expect(getUsageLimitMessage(null, account({ authMethod: 'api_key' }))).toBe(
    "You've hit your usage limit.",
  )
  expect(
    getUsageLimitMessage(limit({ resetsAt: 1_800_000_000 }), account()),
  ).toMatch(resetsRegex)
})

test('warns before the usage limit is reached', () => {
  expect(getRateLimitNotice(null)).toBeUndefined()
  expect(getRateLimitNotice(limit({ status: 'allowed' }))).toBeUndefined()
  expect(
    getRateLimitNotice(limit({ status: 'allowed_warning', utilization: 85.4 })),
  ).toEqual(
    expect.objectContaining({
      id: 'usageWarning',
      message: "You've used 85% of your 5-hour limit.",
    }),
  )
  expect(
    getRateLimitNotice(
      limit({ rateLimitType: 'seven_day_opus', status: 'allowed_warning' }),
    )?.message,
  ).toBe("You're close to your weekly Opus limit.")
})

test('uses the plan-aware message for a failed prompt', () => {
  const entry: ClaudeEntry = {
    blocks: [],
    error: "You've hit your Claude usage limit.",
    errorDetail: "You've hit your usage limit",
    errorKind: 'usageLimit',
    id: 'run-1',
    output: '',
    prompt: 'Hi',
    rateLimit: limit(),
    status: 'failed',
  }

  expect(getEntryErrorMessage(entry, account())).toBe(
    "You've hit your 5-hour limit. Upgrade to Max for higher limits.",
  )
  expect(
    getEntryErrorMessage(
      { ...entry, error: 'Boom', errorKind: 'exitCode' },
      account(),
    ),
  ).toBe('Boom')
})

test('explains when the node process is not available', () => {
  expect(getUnavailableNotice('')).toBeUndefined()
  expect(
    getUnavailableNotice('Node rpc is not available on this platform'),
  ).toEqual(
    expect.objectContaining({
      action: { label: 'Retry', name: 'refreshAccount' },
      id: 'unavailable',
      kind: 'error',
      title: 'Claude Code is not available',
    }),
  )
  expect(
    getUnavailableNotice('Node rpc is not available on this platform')?.message,
  ).toContain('(Node rpc is not available on this platform)')
})
