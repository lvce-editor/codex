import { expect, test } from '@jest/globals'
import type { McpServerListing } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { getMcpStatusClassName, getMcpStatusLabel } from '../src/parts/GetMcpStatusLabel/GetMcpStatusLabel.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { isDialogOpen } from '../src/parts/IsDialogOpen/IsDialogOpen.ts'
import { closedMcpDialog, mcpEmptyText, mcpEmptyTitle } from '../src/parts/McpDialog/McpDialog.ts'
import { render } from '../src/parts/Render/Render.ts'
import { getDialogFocusableNames } from '../src/parts/RenderDialogs/RenderDialogs.ts'

const listing: McpServerListing = {
  error: '',
  servers: [
    {
      error: '',
      name: 'github',
      scope: 'user',
      status: 'connected',
      tools: [
        { description: 'Create an issue', name: 'create_issue' },
        { description: '', name: 'list_issues' },
      ],
      version: '1.2.0',
    },
    { error: 'Connection closed', name: 'broken', scope: 'project', status: 'failed', tools: [], version: '' },
    { error: '', name: 'linear', scope: '', status: 'needs-auth', tools: [], version: '' },
  ],
}

const withDialog = (dialog: Partial<ClaudeViewState['mcpDialog']>): ClaudeViewState => ({
  ...createInitialState(),
  mcpDialog: { ...closedMcpDialog, visible: true, ...dialog },
})

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('labels the statuses of the MCP servers', () => {
  expect(getMcpStatusLabel('connected')).toBe('Connected')
  expect(getMcpStatusLabel('failed')).toBe('Failed')
  expect(getMcpStatusLabel('needs-auth')).toBe('Needs authentication')
  expect(getMcpStatusLabel('pending')).toBe('Connecting…')
  expect(getMcpStatusLabel('disabled')).toBe('Disabled')
  expect(getMcpStatusLabel('reconnecting')).toBe('reconnecting')
  expect(getMcpStatusLabel('')).toBe('Unknown')
  expect(getMcpStatusClassName('needs-auth')).toBe('ClaudeMcpServerStatus ClaudeMcpServerStatusNeedsAuth')
  expect(getMcpStatusClassName('reconnecting')).toBe('ClaudeMcpServerStatus')
})

test('renders no dialog while it is closed', () => {
  const state = createInitialState()
  expect(findByClass(state, 'ClaudeMcpDialog')).toHaveLength(0)
  expect(isDialogOpen(state)).toBe(false)
})

test('renders each MCP server with its status, error and tools', () => {
  const state = withDialog({ listing })
  const [dialog] = findByClass(state, 'ClaudeMcpDialog')
  expect(dialog).toMatchObject({ ariaLabel: 'MCP servers', ariaModal: true, role: 'dialog' })
  expect(isDialogOpen(state)).toBe(true)
  expect(findByClass(state, 'ClaudeMcpServer')).toHaveLength(3)
  expect(findByClass(state, 'ClaudeMcpServerStatusConnected')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeMcpServerStatusFailed')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeMcpServerStatusNeedsAuth')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeMcpServerError')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeMcpTool')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeMcpToolDescription')).toHaveLength(1)
  const texts = getTexts(state)
  for (const text of [
    'MCP servers',
    'github',
    'Connected',
    'user',
    '1.2.0',
    'create_issue',
    'Create an issue',
    'broken',
    'Failed',
    'Connection closed',
  ]) {
    expect(texts).toContain(text)
  }
  expect(texts).toContain('Needs authentication')
  expect(texts).toContain('Learn more about MCP')
  expect(texts.indexOf('github')).toBeLessThan(texts.indexOf('broken'))
  expect(texts).not.toContain(mcpEmptyTitle)
  // Tab moves between the close button and the link.
  expect(getDialogFocusableNames(state)).toStrictEqual(['closeMcpDialog', 'openMcpDocs'])
})

test('renders an empty state without MCP servers', () => {
  const state = withDialog({ listing: { error: '', servers: [] } })
  expect(findByClass(state, 'ClaudeMcpEmpty')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeMcpServer')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining([mcpEmptyTitle, mcpEmptyText]))
})

test('renders loading, updating and error states', () => {
  expect(getTexts(withDialog({ loading: true }))).toContain('Loading MCP servers…')
  // The previous servers stay while they are read again.
  const updating = withDialog({ listing, loading: true })
  expect(findByClass(updating, 'ClaudeMcpServer')).toHaveLength(3)
  expect(getTexts(updating)).toContain('Updating…')
  // Like the Claude Code VS Code extension, an error offers Try again.
  const failed = withDialog({ error: 'The node process could not start.' })
  expect(findByClass(failed, 'ClaudeMcpError')).toHaveLength(1)
  expect(getTexts(failed)).toContain('Couldn’t load servers: The node process could not start.')
  expect(getTexts(failed)).toContain('Try again')
  expect(getDialogFocusableNames(failed)).toStrictEqual(['closeMcpDialog', 'retryMcpStatus', 'openMcpDocs'])
  const cliError = withDialog({ error: 'Unknown request', listing: { error: 'Unknown request', servers: [] } })
  expect(getTexts(cliError)).toContain('Couldn’t load servers: Unknown request')
  expect(findByClass(cliError, 'ClaudeMcpEmpty')).toHaveLength(0)
})
