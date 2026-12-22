import { expect, test } from '@jest/globals'
import type { AccountStatus, ClaudeEntry, RateLimitInfo } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getAccountLabel } from '../src/parts/GetAccountLabel/GetAccountLabel.ts'
import { getAccountNotice } from '../src/parts/GetAccountNotice/GetAccountNotice.ts'
import { getEntryErrorMessage } from '../src/parts/GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { getUnavailableNotice } from '../src/parts/GetUnavailableNotice/GetUnavailableNotice.ts'
import { getUsageLimitMessage } from '../src/parts/GetUsageLimitMessage/GetUsageLimitMessage.ts'
import { getUsageWarning } from '../src/parts/GetUsageWarning/GetUsageWarning.ts'
import { notLoggedInMessage, retry, signIn, signInFailedMessage, signingInMessage } from '../src/parts/Notices/Notices.ts'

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
  expect(getAccountLabel(account({ subscriptionType: 'max' }))).toBe('Claude Max')
  expect(getAccountLabel(account({ subscriptionType: '' }))).toBe('Claude account')
  expect(getAccountLabel(account({ authMethod: 'api_key' }))).toBe('API key')
  expect(getAccountLabel(account({ loggedIn: false }))).toBe('')
})

test('shows a notice for a missing CLI, a missing login and the free plan', () => {
  expect(getAccountNotice(null)).toBeUndefined()
  expect(getAccountNotice(account())).toBeUndefined()
  expect(getAccountNotice(account({ error: 'Could not find the Claude CLI', installed: false }))).toStrictEqual(
    expect.objectContaining({
      action: { label: 'Retry', name: 'refreshAccount' },
      id: 'notInstalled',
      kind: 'error',
      message: 'Could not find the Claude CLI',
    }),
  )
  expect(getAccountNotice(account({ loggedIn: false }))).toStrictEqual(
    expect.objectContaining({
      action: { label: 'Sign in', name: 'signIn', primary: true },
      id: 'notLoggedIn',
      kind: 'warning',
      link: { label: 'Bedrock, Foundry or Vertex setup guide', name: 'openProviderDocs' },
      message: notLoggedInMessage,
      secondaryActions: [
        { label: 'Anthropic Console', name: 'signInConsole' },
        { label: 'Retry', name: 'refreshAccount' },
      ],
    }),
  )
  // claude.disableLoginPrompt hides only the login notice.
  expect(getAccountNotice(account({ loggedIn: false }), { disableLoginPrompt: true })).toBeUndefined()
  expect(getAccountNotice(account({ installed: false, loggedIn: false }), { disableLoginPrompt: true })).toStrictEqual(
    expect.objectContaining({ id: 'notInstalled' }),
  )
  expect(getAccountNotice(account({ subscriptionType: 'free' }))).toStrictEqual(expect.objectContaining({ id: 'freePlan' }))
})

test('shows the state of a sign-in in the not logged in notice', () => {
  const loggedOut = account({ loggedIn: false })
  expect(getAccountNotice(loggedOut, { signIn: { error: '', status: 'waiting' } })).toStrictEqual(
    expect.objectContaining({ action: expect.objectContaining({ name: 'signIn' }), kind: 'warning', message: signingInMessage }),
  )
  // A failed sign-in keeps its buttons, so that it can be tried again.
  const failed = getAccountNotice(loggedOut, { signIn: { error: 'OAuth error: invalid code', status: 'failed' } })
  expect(failed).toStrictEqual(
    expect.objectContaining({
      action: signIn,
      detail: 'OAuth error: invalid code',
      kind: 'error',
      message: signInFailedMessage,
      title: 'Sign-in failed',
    }),
  )
  expect(failed?.secondaryActions).toContainEqual(retry)
  // Once logged in, a stale sign-in shows no notice.
  expect(getAccountNotice(account(), { signIn: { error: 'Boom', status: 'failed' } })).toBeUndefined()
  expect(getAccountNotice(loggedOut, { disableLoginPrompt: true, signIn: { error: 'Boom', status: 'failed' } })).toBeUndefined()
})

test('describes usage limits for each plan', () => {
  expect(getUsageLimitMessage(limit(), account())).toBe("You've hit your 5-hour limit. Upgrade to Max for higher limits.")
  expect(getUsageLimitMessage(limit({ rateLimitType: 'seven_day' }), account({ subscriptionType: 'max' }))).toBe("You've hit your weekly limit.")
  expect(getUsageLimitMessage(null, account({ authMethod: 'api_key' }))).toBe("You've hit your usage limit.")
  expect(getUsageLimitMessage(limit({ resetsAt: 1_800_000_000 }), account())).toMatch(resetsRegex)
})

test('warns before the usage limit is reached', () => {
  expect(getUsageWarning(null)).toBeUndefined()
  expect(getUsageWarning(limit({ status: 'allowed' }))).toBeUndefined()
  expect(getUsageWarning(limit({ status: 'allowed_warning', utilization: 85.4 }))).toStrictEqual({
    key: 'five_hour:0',
    message: "You've used 85% of your 5-hour limit",
    resetTime: '',
  })
  expect(getUsageWarning(limit({ rateLimitType: 'seven_day_opus', status: 'allowed_warning' }))?.message).toBe(
    "You're close to your weekly Opus limit",
  )
})

test('formats the warning for weekly limits with a reset time', () => {
  const warning = getUsageWarning(
    limit({
      rateLimitType: 'seven_day',
      resetsAt: 1_800_000_000,
      status: 'allowed_warning',
      utilization: 77,
    }),
  )
  expect(warning?.message).toBe("You've used 77% of your weekly limit")
  expect(warning?.resetTime).not.toBe('')
  expect(warning?.key).toBe('seven_day:1800000000')
})

test('uses a new key for a new limit window so a dismissed warning returns', () => {
  const first = getUsageWarning(limit({ resetsAt: 1_800_000_000, status: 'allowed_warning' }))
  const second = getUsageWarning(limit({ resetsAt: 1_800_604_800, status: 'allowed_warning' }))
  expect(first?.key).not.toBe(second?.key)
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

  expect(getEntryErrorMessage(entry, account())).toBe("You've hit your 5-hour limit. Upgrade to Max for higher limits.")
  expect(getEntryErrorMessage({ ...entry, error: 'Boom', errorKind: 'exitCode' }, account())).toBe('Boom')
})

test('explains when the node process is not available', () => {
  expect(getUnavailableNotice('')).toBeUndefined()
  expect(getUnavailableNotice('Node rpc is not available on this platform')).toStrictEqual(
    expect.objectContaining({
      action: { label: 'Retry', name: 'refreshAccount' },
      id: 'unavailable',
      kind: 'error',
      title: 'Claude Code is not available',
    }),
  )
  const notice = getUnavailableNotice('Node rpc is not available on this platform')
  expect(notice?.detail).toBe('Node rpc is not available on this platform')
  expect(notice?.message).not.toContain('Node rpc')
  expect(notice?.steps).toStrictEqual([
    'Open this folder in the Lvce Editor desktop app.',
    'Or start Lvce Editor as a server and open it in the browser.',
  ])
})

test('names the error code of the local node process notice', () => {
  expect(getUnavailableNotice('Node rpc is not available')?.code).toBe('CLAUDE_NODE_UNAVAILABLE')
  expect(getUnavailableNotice('Node rpc is not available', 'file:///home/user')?.id).toBe('unavailable')
})

test('explains a remote connection failure without suggesting the desktop app', () => {
  const notice = getUnavailableNotice('Remote SSH process connection closed before opening', 'remote-ssh://user@example.com/home/user/project')

  expect(notice).toStrictEqual(
    expect.objectContaining({
      action: { label: 'Retry', name: 'refreshAccount' },
      code: 'CLAUDE_REMOTE_UNAVAILABLE',
      id: 'remoteUnavailable',
      kind: 'error',
      title: 'Claude Code is not available on the remote host',
    }),
  )
  expect(notice?.message).toContain('the remote host example.com')
  expect(notice?.detail).toBe('Remote SSH process connection closed before opening')
  expect(notice?.steps?.[0]).toBe('Check that you can connect to the remote host example.com.')
  expect(notice?.message).not.toContain('desktop app')
  expect(notice?.steps?.join(' ')).not.toContain('desktop app')
})

test('explains that virtual workspaces are not supported', () => {
  const notice = getUnavailableNotice('Claude Code does not support memfs:// workspaces', 'memfs:///workspace')

  expect(notice).toStrictEqual(
    expect.objectContaining({
      code: 'CLAUDE_UNSUPPORTED_WORKSPACE',
      id: 'unsupportedWorkspace',
      kind: 'error',
      title: 'Claude Code does not support this workspace',
    }),
  )
  expect(notice?.action).toBeUndefined()
  expect(notice?.message).toContain('memfs://')
  expect(notice?.detail).toBeUndefined()
  expect(notice?.steps).toStrictEqual(['Open a local folder.', 'Or open a Remote SSH folder.'])
})
