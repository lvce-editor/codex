import { expect, test } from '@jest/globals'
import type { AccountStatus, ClaudeEntry, RateLimitInfo } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { formatResetTime } from '../src/parts/FormatResetTime/FormatResetTime.ts'
import { getUpgradeAction } from '../src/parts/GetUpgradeAction/GetUpgradeAction.ts'
import { getUsageBanner } from '../src/parts/GetUsageBanner/GetUsageBanner.ts'

const resetsRegex = /^You've hit your 5-hour limit · resets \S/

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

const entry = (overrides: Partial<ClaudeEntry> = {}): ClaudeEntry => ({
  blocks: [],
  error: "You've hit your usage limit",
  errorDetail: "You've hit your usage limit",
  errorKind: 'usageLimit',
  id: 'run-1',
  output: '',
  prompt: 'Hi',
  rateLimit: limit(),
  status: 'failed',
  ...overrides,
})

const upgrade = { label: 'Upgrade to Max', name: 'openUpgradePage' }
const viewUsage = { label: 'View usage', name: 'showUsage' }

test('offers an upgrade only to plans that a higher plan can raise', () => {
  expect(getUpgradeAction(account())).toStrictEqual(upgrade)
  expect(getUpgradeAction(account({ subscriptionType: 'free' }))).toStrictEqual({ label: 'Upgrade', name: 'openUpgradePage' })
  expect(getUpgradeAction(account({ subscriptionType: 'max' }))).toBeUndefined()
  expect(getUpgradeAction(account({ subscriptionType: 'team' }))).toBeUndefined()
  expect(getUpgradeAction(account({ authMethod: 'api_key' }))).toBeUndefined()
  expect(getUpgradeAction(null)).toBeUndefined()
})

test('shows the usage limit of a failed prompt with View usage and an upgrade on the Pro plan', () => {
  expect(getUsageBanner([entry()], limit(), account())).toStrictEqual({
    actions: [upgrade, viewUsage],
    key: 'limit:run-1',
    kind: 'limit',
    message: "You've hit your 5-hour limit",
  })
  const withReset = entry({ rateLimit: limit({ resetsAt: 1_800_000_000 }) })
  expect(getUsageBanner([withReset], null, account())?.message).toMatch(resetsRegex)
})

test('shows only View usage for the usage limit of the Max plan and unknown logins', () => {
  const weekly = entry({ rateLimit: limit({ rateLimitType: 'seven_day' }) })
  expect(getUsageBanner([weekly], null, account({ subscriptionType: 'max' }))).toStrictEqual({
    actions: [viewUsage],
    key: 'limit:run-1',
    kind: 'limit',
    message: "You've hit your weekly limit",
  })
  expect(getUsageBanner([weekly], null, null)?.actions).toStrictEqual([viewUsage])
})

test('names a usage limit without a rate limit event and never shows an invalid reset time', () => {
  expect(getUsageBanner([entry({ rateLimit: null })], null, null)?.message).toBe("You've hit your usage limit")
  const outOfRange = entry({ rateLimit: limit({ resetsAt: 1e20 }) })
  expect(getUsageBanner([outOfRange], null, null)?.message).toBe("You've hit your 5-hour limit")
})

test('shows the usage limit only while it is the last prompt', () => {
  const next = entry({ error: '', errorDetail: '', errorKind: '', id: 'run-2', rateLimit: null, status: 'running' })
  expect(getUsageBanner([entry(), next], limit(), account())).toBeUndefined()
  expect(getUsageBanner([entry(), { ...next, status: 'completed' }], limit(), account())).toBeUndefined()
  expect(getUsageBanner([entry({ error: 'Boom', errorKind: 'exitCode' })], null, account())).toBeUndefined()
  expect(getUsageBanner([], null, account())).toBeUndefined()
})

test('shows the usage warning when no prompt hit the limit', () => {
  expect(getUsageBanner([], limit({ status: 'allowed_warning', utilization: 85 }), account())).toStrictEqual({
    actions: [
      { label: 'Get more usage', name: 'openUpgradePage' },
      { label: 'View usage', name: 'openUsagePage' },
    ],
    key: 'five_hour:0',
    kind: 'warning',
    message: "You've used 85% of your 5-hour limit",
  })
})

test('formats no reset time when it is unknown or out of range', () => {
  expect(formatResetTime(0)).toBe('')
  expect(formatResetTime(NaN)).toBe('')
  expect(formatResetTime(Infinity)).toBe('')
  expect(formatResetTime(1e20)).toBe('')
  expect(formatResetTime(1_800_000_000)).not.toBe('')
  expect(formatResetTime(1_800_000_000)).not.toContain('Invalid')
})
