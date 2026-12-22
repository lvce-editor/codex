import { expect, test } from '@jest/globals'
import type { AccountStatus, StatusReport } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { StatusInput } from '../src/parts/GetStatusSections/GetStatusSections.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getLoginMethod, getMcpServersSummary, getStatusModel, getStatusSections } from '../src/parts/GetStatusSections/GetStatusSections.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'
import { renderClosedDialog } from '../src/parts/RenderDialog/RenderDialog.ts'
import { renderStatusPanel } from '../src/parts/RenderStatusPanel/RenderStatusPanel.ts'
import { closedStatusPanel } from '../src/parts/StatusPanel/StatusPanel.ts'

const account: AccountStatus = {
  authMethod: 'claude.ai',
  email: 'someone@example.com',
  error: '',
  installed: true,
  loggedIn: true,
  organization: "someone@example.com's Organization",
  subscriptionType: 'max',
}

const report: StatusReport = {
  error: '',
  mcpServers: [
    { name: 'github', status: 'connected' },
    { name: 'claude.ai Claude Docs', status: 'connected' },
  ],
  models: [
    { resolvedModel: 'claude-opus-5-5', value: 'default' },
    { resolvedModel: 'claude-haiku-5-5', value: 'haiku' },
  ],
  version: '2.1.353',
}

const input: StatusInput = {
  account,
  cwd: '/home/someone/project',
  panel: { ...closedStatusPanel, report, visible: true },
  resolvedModels: {},
  selectedModel: '',
  selectedPermissionMode: '',
  sessionId: '9c349659-81b3-4607-889d-4132fb986310',
}

const withPanel = (panel: Partial<ClaudeViewState['statusPanel']>): ClaudeViewState => ({
  ...createInitialState(),
  account,
  cwd: input.cwd,
  sessionId: input.sessionId,
  statusPanel: { ...closedStatusPanel, visible: true, ...panel },
})

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('lists the session and environment like the Claude Code VS Code extension', () => {
  expect(getStatusSections(input)).toStrictEqual([
    {
      rows: [
        ['Version', '2.1.353'],
        ['Session ID', '9c349659-81b3-4607-889d-4132fb986310'],
        ['Working folder', '/home/someone/project'],
        ['Login method', 'Claude Max account'],
        ['Organization', "someone@example.com's Organization"],
        ['Email', 'someone@example.com'],
      ],
      title: 'Session',
    },
    {
      rows: [
        ['Model', 'claude-opus-5-5'],
        ['Permission mode', 'Auto'],
        ['MCP servers', '2 connected'],
      ],
      title: 'Environment',
    },
  ])
})

test('shows that the status of the CLI is loading until it arrives', () => {
  const sections = getStatusSections({ ...input, account: null, panel: { ...closedStatusPanel, loading: true, visible: true }, sessionId: '' })
  expect(sections[0].rows).toStrictEqual([
    ['Version', 'Loading…'],
    ['Session ID', 'New session'],
    ['Working folder', '/home/someone/project'],
    ['Login method', 'Loading…'],
  ])
  expect(sections[1].rows).toStrictEqual([
    ['Model', 'Default'],
    ['Permission mode', 'Auto'],
    ['MCP servers', 'Loading…'],
  ])
  // Without a report, the rows of the CLI are left out after a failure.
  const failed = getStatusSections({ ...input, panel: { ...closedStatusPanel, error: 'The node process exited.', visible: true } })
  expect(failed[0].rows.map(([label]) => label)).not.toContain('Version')
  expect(failed[1].rows.map(([label]) => label)).toStrictEqual(['Model', 'Permission mode'])
})

test('describes how Claude Code is signed in', () => {
  expect(getLoginMethod(account)).toBe('Claude Max account')
  expect(getLoginMethod({ ...account, subscriptionType: '' })).toBe('Claude account')
  expect(getLoginMethod({ ...account, authMethod: 'api_key' })).toBe('API key')
  expect(getLoginMethod({ ...account, loggedIn: false })).toBe('Not signed in')
  expect(getLoginMethod({ ...account, error: 'Could not find the Claude CLI.', loggedIn: false })).toBe('Could not find the Claude CLI.')
  expect(getLoginMethod(null)).toBe('Loading…')
})

test('shows the model that new prompts use', () => {
  // The model that the CLI answered with wins over the reported model.
  expect(getStatusModel('', { '': 'claude-fable-5-2' }, report)).toBe('claude-fable-5-2')
  expect(getStatusModel('haiku', {}, report)).toBe('claude-haiku-5-5')
  expect(getStatusModel('', {}, report)).toBe('claude-opus-5-5')
  expect(getStatusModel('sonnet', {}, report)).toBe('Sonnet')
  expect(getStatusModel('unknown', {}, null)).toBe('Default')
})

test('summarizes the MCP servers by status', () => {
  expect(getMcpServersSummary([])).toBe('None')
  expect(
    getMcpServersSummary([
      { name: 'github', status: 'connected' },
      { name: 'slack', status: 'failed' },
      { name: 'docs', status: 'connected' },
      { name: 'linear', status: 'pending' },
    ]),
  ).toBe('2 connected · 1 failed · 1 pending')
})

test('renders no Status panel while it is closed', () => {
  expect(findByClass(createInitialState(), 'ClaudeStatusPanel')).toHaveLength(0)
  expect(renderStatusPanel({ ...input, panel: closedStatusPanel })).toStrictEqual(renderClosedDialog())
})

test('renders the Status panel as a dialog', () => {
  const state = withPanel({ report })
  const panel = findByClass(state, 'ClaudeStatusPanel')
  expect(panel).toHaveLength(1)
  expect(panel[0]).toStrictEqual(expect.objectContaining({ ariaLabel: 'Status', ariaModal: true, role: 'dialog', tabIndex: 0 }))
  const texts = getTexts(state)
  for (const text of ['Status', 'Session', 'Version', '2.1.353', 'Environment', 'MCP servers', '2 connected', 'someone@example.com']) {
    expect(texts).toContain(text)
  }
  expect(findByClass(state, 'ClaudeStatusPanelClose')[0]).toStrictEqual(expect.objectContaining({ name: 'closeStatusPanel' }))
  expect(findByClass(state, 'ClaudeStatusError')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeStatusRow').map((node: Readonly<Record<string, unknown>>) => node['data-row'])).toStrictEqual([
    'version',
    'session-id',
    'working-folder',
    'login-method',
    'organization',
    'email',
    'model',
    'permission-mode',
    'mcp-servers',
  ])
})

test('renders why the status could not be read', () => {
  const state = withPanel({ report: { ...report, error: 'Not logged in', mcpServers: [], version: '' } })
  expect(findByClass(state, 'ClaudeStatusError')[0]).toStrictEqual(expect.objectContaining({ role: 'alert' }))
  expect(getTexts(state)).toContain('Not logged in')
  expect(getTexts(withPanel({ loading: true, report }))).toContain('Updating…')
})
