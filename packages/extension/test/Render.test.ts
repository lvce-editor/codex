import { expect, test } from '@jest/globals'
import type {
  CodexModel,
  CodexThread,
} from '../src/parts/CodexTypes/CodexTypes.ts'
import { render } from '../src/parts/Render/Render.ts'
import {
  createInitialState,
  type CodexViewState,
} from '../src/parts/ViewState/ViewState.ts'

const thread: CodexThread = {
  cliVersion: '0.1.0',
  createdAt: 1_700_000_000,
  cwd: '/workspace/project',
  id: 'thread-1',
  name: 'Fix failing tests',
  preview: 'Fix failing tests',
  status: { activeFlags: [], type: 'active' },
  turns: [],
  updatedAt: 1_700_000_001,
}

const model: CodexModel = {
  defaultReasoningEffort: 'medium',
  description: 'Test model',
  displayName: 'Test Model',
  id: 'test-model',
  isDefault: true,
  model: 'test-model',
  supportedReasoningEfforts: [
    { description: 'Fast', reasoningEffort: 'low' },
    { description: 'Balanced', reasoningEffort: 'medium' },
  ],
}

const createState = (
  overrides: Readonly<Partial<CodexViewState>> = {},
): CodexViewState => ({
  ...createInitialState(),
  loading: false,
  ...overrides,
})

const getText = (nodes: readonly Readonly<Record<string, unknown>>[]): string =>
  nodes
    .map((node) => (typeof node.text === 'string' ? node.text : ''))
    .join(' ')

const eightThreads: readonly CodexThread[] = Array.from(
  { length: 8 },
  (_, index) => ({
    ...thread,
    id: `thread-${index + 1}`,
    name: `Session ${index + 1}`,
    status: { type: 'idle' },
  }),
)

test('renders session names, status, and working directory', () => {
  const nodes = render(createState({ sessions: [thread] }))

  expect(getText(nodes)).toContain('Fix failing tests')
  expect(getText(nodes)).toContain('In progress')
  expect(getText(nodes)).toContain('/workspace/project')
  expect(nodes).toContainEqual(
    expect.objectContaining({ name: 'session:thread-1' }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({ name: 'stop:thread-1' }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({
      ariaLabel: 'Refresh sessions',
      className: 'CodexIconButton CodexRefreshButton',
      name: 'refresh',
    }),
  )
})

test('renders the composer with work locally strip, placeholder and toolbar', () => {
  const nodes = render(
    createState({
      models: [model],
      prompt: 'Draft',
      settings: {
        approvalPolicy: 'never',
        approvalsReviewer: null,
        model: 'test-model',
        reasoningEffort: null,
        sandboxMode: 'danger-full-access',
      },
    }),
  )

  expect(getText(nodes)).toContain('Work locally')
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'CodexComposerInput',
      name: 'prompt',
      onBlur: 'handleBlur',
      onFocus: 'handleFocus',
      placeholder: 'Do anything',
      value: 'Draft',
    }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'CodexComposerAdd',
      name: 'openSlashMenu',
    }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'CodexSendButton',
      name: 'submitPrompt',
    }),
  )
  expect(getText(nodes)).toContain('Full access')
  expect(getText(nodes)).toContain('Test Model Medium')
})

test('hides model and access labels when settings are unavailable', () => {
  const nodes = render(createState())
  expect(nodes).not.toContainEqual(
    expect.objectContaining({ name: 'toggleAccessMenu' }),
  )
  expect(nodes).not.toContainEqual(
    expect.objectContaining({ className: 'CodexModelLabel' }),
  )
})

test('limits the chat list and offers view all', () => {
  const nodes = render(createState({ sessions: eightThreads }))
  expect(
    nodes.filter((node) => node.className === 'CodexSession'),
  ).toHaveLength(6)
  expect(getText(nodes)).toContain('View all (8)')

  const expanded = render(
    createState({ sessions: eightThreads, showAllSessions: true }),
  )
  expect(
    expanded.filter((node) => node.className === 'CodexSession'),
  ).toHaveLength(8)
  expect(getText(expanded)).toContain('Show less')
})

test('renders the slash command popup with the selected row', () => {
  const nodes = render(
    createState({
      prompt: '/',
      slashMenu: { dismissedPrompt: '', selectedIndex: 1, submenu: '' },
    }),
  )
  const items = nodes.filter(
    (node) =>
      typeof node.className === 'string' &&
      node.className.startsWith('CodexSlashItem'),
  )
  expect(items).toHaveLength(11)
  expect(items[1]).toEqual(
    expect.objectContaining({
      className: 'CodexSlashItem CodexSlashItemSelected',
      name: 'slash:feedback',
      role: 'option',
    }),
  )
  expect(getText(nodes)).toContain('Code review')
  expect(getText(nodes)).toContain('Show rate limits and current settings')
  expect(getText(nodes)).not.toContain('Work locally')
})

test('renders the status panel with a rate limit bar', () => {
  const nodes = render(
    createState({
      statusPanel: {
        error: '',
        loading: false,
        rateLimits: {
          limitName: null,
          primary: {
            resetsAt: null,
            usedPercent: 16,
            windowDurationMins: 1440,
          },
          secondary: null,
        },
        visible: true,
      },
    }),
  )
  expect(getText(nodes)).toContain('Status')
  expect(getText(nodes)).toContain('1d limit:')
  expect(getText(nodes)).toContain('84% left')
  expect(
    nodes.filter(
      (node) =>
        node.className === 'CodexRateLimitCell CodexRateLimitCellFilled',
    ),
  ).toHaveLength(17)
  expect(
    nodes.filter((node) => node.className === 'CodexRateLimitCell'),
  ).toHaveLength(3)
  expect(nodes).toContainEqual(expect.objectContaining({ name: 'closeStatus' }))
})

test('renders a status panel fallback when rate limits are unavailable', () => {
  const nodes = render(
    createState({
      statusPanel: {
        error: 'not signed in',
        loading: false,
        rateLimits: undefined,
        visible: true,
      },
    }),
  )
  expect(getText(nodes)).toContain('Rate limits are unavailable: not signed in')
})

test('renders a session transcript', () => {
  const selectedSession: CodexThread = {
    ...thread,
    status: { type: 'idle' },
    turns: [
      {
        completedAt: 1_700_000_003,
        error: null,
        id: 'turn-1',
        items: [
          {
            content: [{ text: 'Run the tests', type: 'text' }],
            id: 'user-1',
            type: 'userMessage',
          },
          { id: 'agent-1', text: 'All tests pass.', type: 'agentMessage' },
        ],
        startedAt: 1_700_000_002,
        status: 'completed',
      },
    ],
  }
  const nodes = render(
    createState({
      mode: 'detail',
      selectedSession,
      sessions: [selectedSession],
    }),
  )

  expect(getText(nodes)).toContain('Run the tests')
  expect(getText(nodes)).toContain('All tests pass.')
  expect(getText(nodes)).toContain('Finished')
})

test('renders a single-line detail header with a truncated title and icon back button', () => {
  const longTitle =
    'Please review every file in the repository and explain how the build works step by step'
  const selectedSession: CodexThread = {
    ...thread,
    name: longTitle,
    status: { activeFlags: [], type: 'active' },
    turns: [
      {
        completedAt: 1_700_000_003,
        error: null,
        id: 'turn-1',
        items: [
          {
            content: [{ text: longTitle, type: 'text' }],
            id: 'user-1',
            type: 'userMessage',
          },
          {
            id: 'agent-1',
            text: 'The build runs in steps.',
            type: 'agentMessage',
          },
        ],
        startedAt: 1_700_000_002,
        status: 'inProgress',
      },
    ],
  }
  const nodes = render(
    createState({
      mode: 'detail',
      selectedSession,
      sessions: [selectedSession],
    }),
  )

  expect(nodes).toContainEqual(
    expect.objectContaining({
      ariaLabel: 'Back',
      className: 'CodexIconButton CodexBackButton',
      name: 'back',
    }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'CodexTitle CodexDetailTitle',
      title: `${longTitle} — /workspace/project`,
    }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'CodexButton CodexButtonDanger CodexDetailStop',
      name: 'stop:thread-1',
    }),
  )
  expect(getText(nodes)).toContain('In progress')
  expect(getText(nodes)).not.toContain('inProgress')
  expect(nodes).toContainEqual(expect.objectContaining({ name: 'prompt' }))
})

test('renders a loading spinner before sessions are available', () => {
  const nodes = render(createState({ loading: true }))

  expect(nodes).toContainEqual(
    expect.objectContaining({ className: 'CodexSpinner' }),
  )
  expect(getText(nodes)).toContain('Loading sessions…')
})

const fullAccessSettings = {
  approvalPolicy: 'never',
  approvalsReviewer: null,
  model: 'test-model',
  reasoningEffort: null,
  sandboxMode: 'danger-full-access',
} as const

test('renders the access picker button with the current access', () => {
  const nodes = render(createState({ settings: fullAccessSettings }))
  expect(nodes).toContainEqual(
    expect.objectContaining({
      ariaExpanded: false,
      ariaHasPopup: 'menu',
      className: 'CodexAccessLabel CodexAccessLabel-full',
      name: 'toggleAccessMenu',
    }),
  )
  expect(nodes).not.toContainEqual(
    expect.objectContaining({ className: 'CodexAccessMenu' }),
  )
})

test('renders the access picker menu with the current mode checked', () => {
  const nodes = render(
    createState({
      accessMenu: { selectedIndex: 1, visible: true },
      settings: fullAccessSettings,
    }),
  )
  expect(nodes).toContainEqual(
    expect.objectContaining({
      ariaLabel: 'How should Codex actions be approved?',
      className: 'CodexAccessMenu',
      role: 'menu',
    }),
  )
  const items = nodes.filter((node) => String(node.name).startsWith('access:'))
  expect(items.map((node) => node.name)).toEqual([
    'access:ask',
    'access:auto',
    'access:full',
  ])
  expect(items.map((node) => node.ariaChecked)).toEqual([false, false, true])
  expect(items[1]?.className).toBe('CodexAccessItem CodexAccessItemSelected')
  expect(getText(nodes)).toContain('Ask for approval')
  expect(getText(nodes)).toContain(
    'Only ask for actions detected as potentially unsafe',
  )
  // The menu replaces the context strip above the composer.
  expect(getText(nodes)).not.toContain('Work locally')
})
