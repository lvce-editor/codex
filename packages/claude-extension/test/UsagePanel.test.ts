import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { AccountStatus, UsageReport } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getSignInLabel } from '../src/parts/GetSignInLabel/GetSignInLabel.ts'
import { getUsageLimitLabel } from '../src/parts/GetUsageLimitLabel/GetUsageLimitLabel.ts'
import { getUsagePeriod } from '../src/parts/GetUsagePeriod/GetUsagePeriod.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'
import { getAccountRows } from '../src/parts/RenderUsagePanel/RenderUsagePanel.ts'
import { closedUsagePanel } from '../src/parts/UsagePanel/UsagePanel.ts'

const account: AccountStatus = {
  authMethod: 'claude.ai',
  email: 'someone@example.com',
  error: '',
  installed: true,
  loggedIn: true,
  organization: "someone@example.com's Organization",
  subscriptionType: 'max',
}

const report: UsageReport = {
  error: '',
  limits: [
    { detail: '3h 36m of 5h', name: 'Current session', percent: 31, resetsAt: 'Dec 18, 5:50pm (UTC)' },
    { detail: 'day 4 of 7', name: 'Current week (all models)', percent: 15, resetsAt: 'Dec 21, 9pm (UTC)' },
    { detail: '', name: 'Current week (Fable)', percent: 0, resetsAt: 'Dec 21, 9pm (UTC)' },
  ],
  note: 'Approximate · sessions on this machine only · shares overlap',
  periods: [
    {
      detail: '1300 requests · 19 sessions',
      extra: ['Top subagents: general-purpose 29%'],
      label: 'Last 24h',
      tips: [{ detail: 'run /clear', percent: 63, title: 'Start fresh when you switch tasks' }],
    },
    {
      detail: '2900 requests · 45 sessions',
      extra: [],
      label: 'Last 7d',
      tips: [{ detail: 'up to 12 at once', percent: 45, title: 'Run fewer sessions at once' }],
    },
  ],
  summary: 'You are currently using your subscription to power your Claude Code usage',
  text: '',
}

const withPanel = (panel: Partial<ClaudeViewState['usagePanel']>): ClaudeViewState => ({
  ...createInitialState(),
  account,
  usagePanel: { ...closedUsagePanel, visible: true, ...panel },
})

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('names the usage limits like the Claude Code VS Code extension', () => {
  expect(getUsageLimitLabel('Current session')).toBe('Session (5hr)')
  expect(getUsageLimitLabel('Current week (all models)')).toBe('Weekly (7 day)')
  expect(getUsageLimitLabel('Current week (Fable)')).toBe('Weekly Fable')
  expect(getUsageLimitLabel('Extra usage')).toBe('Extra usage')
})

test('describes how Claude Code is signed in', () => {
  expect(getSignInLabel(account)).toBe('Claude AI')
  expect(getSignInLabel({ ...account, authMethod: 'api_key' })).toBe('API key')
  expect(getSignInLabel({ ...account, authMethod: 'none', loggedIn: false })).toBe('Not signed in')
  expect(getAccountRows(account)).toStrictEqual([
    ['Sign-in', 'Claude AI'],
    ['Email', 'someone@example.com'],
    ['Organization', "someone@example.com's Organization"],
    ['Plan', 'Claude Max'],
  ])
  // A node process older than the panel reports no email or organization.
  const { email: _email, organization: _organization, ...olderAccount } = account
  expect(getAccountRows(olderAccount)).toStrictEqual([
    ['Sign-in', 'Claude AI'],
    ['Plan', 'Claude Max'],
  ])
  expect(getAccountRows(null)).toStrictEqual([['Sign-in', 'Loading…']])
})

test('picks the period of the Day and Week toggle', () => {
  expect(getUsagePeriod(report, 'day')?.label).toBe('Last 24h')
  expect(getUsagePeriod(report, 'week')?.label).toBe('Last 7d')
  expect(getUsagePeriod({ ...report, periods: [] }, 'week')).toBeUndefined()
})

test('renders no panel while it is closed', () => {
  expect(findByClass(createInitialState(), 'ClaudeUsagePanel')).toHaveLength(0)
})

test('renders the account, the usage limits and what contributes to the usage', () => {
  const state = withPanel({ report })
  const panel = findByClass(state, 'ClaudeUsagePanel')
  expect(panel).toHaveLength(1)
  expect(panel[0]).toStrictEqual(expect.objectContaining({ ariaLabel: 'Account & Usage', ariaModal: true, role: 'dialog', tabIndex: 0 }))
  const texts = getTexts(state)
  for (const text of [
    'Account & Usage',
    'Account',
    'someone@example.com',
    'Claude Max',
    'Usage',
    'Session (5hr)',
    '31%',
    'Resets Dec 18, 5:50pm (UTC)',
    'Weekly (7 day)',
    'Weekly Fable',
    'Manage usage on claude.ai',
    "What's contributing to your limits usage?",
    'Last 24h · 1300 requests · 19 sessions',
    'Start fresh when you switch tasks',
    ' · run /clear',
    '63%',
    'Top subagents: general-purpose 29%',
  ]) {
    expect(texts).toContain(text)
  }
  expect(texts).not.toContain('Run fewer sessions at once')
  expect(findByClass(state, 'ClaudeUsageBar')[0]).toStrictEqual(expect.objectContaining({ ariaValueNow: 31, role: 'progressbar' }))
  const fills = findByClass(state, 'ClaudeUsageBarFill')
  expect(fills.map((node: Readonly<Record<string, unknown>>) => node.width)).toStrictEqual(['31%', '15%', '0%'])
  expect(findByClass(state, 'ClaudeUsageLink')[0]).toStrictEqual(expect.objectContaining({ name: 'openUsagePage', type: VirtualDomElements.Button }))
  expect(findByClass(state, 'ClaudeUsagePanelClose')[0]).toStrictEqual(expect.objectContaining({ name: 'closeUsagePanel' }))
  expect(findByClass(state, 'ClaudeUsagePeriodButtonSelected')[0]).toStrictEqual(
    expect.objectContaining({ ariaPressed: true, name: 'usagePeriod:day' }),
  )
})

test('renders the tips of the chosen period', () => {
  const texts = getTexts(withPanel({ period: 'week', report }))
  expect(texts).toContain('Last 7d · 2900 requests · 45 sessions')
  expect(texts).toContain('Run fewer sessions at once')
  expect(texts).not.toContain('Start fresh when you switch tasks')
})

test('renders loading, errors and output that cannot be read', () => {
  expect(getTexts(withPanel({ loading: true }))).toContain('Loading usage…')
  expect(getTexts(withPanel({ error: 'The node process could not start.' }))).toContain('The node process could not start.')
  expect(getTexts(withPanel({ report: { ...report, error: 'Not logged in', limits: [], periods: [] } }))).toContain('Not logged in')
  const unknown = withPanel({ report: { ...report, limits: [], periods: [], text: 'Usage is not available.' } })
  expect(findByClass(unknown, 'ClaudeUsageText')).toHaveLength(1)
  expect(getTexts(unknown)).toContain('Usage is not available.')
  // The previous report stays while the usage is read again.
  const updating = withPanel({ loading: true, report })
  expect(getTexts(updating)).toContain('Session (5hr)')
  expect(getTexts(updating)).toContain('Updating…')
})
