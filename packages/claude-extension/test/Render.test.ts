// cspell:ignore xhigh menuitemradio todos Noticeerror ultracode

import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { openedAddMenu } from '../src/parts/Attachments/Attachments.ts'
import { formatDateLabel } from '../src/parts/FormatDateLabel/FormatDateLabel.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { createPermissionCard } from '../src/parts/PermissionCard/PermissionCard.ts'
import { createQuestionForm } from '../src/parts/QuestionForm/QuestionForm.ts'
import { render } from '../src/parts/Render/Render.ts'

const findByClass = (state: Readonly<ClaudeViewState>, className: string): readonly Record<string, unknown>[] =>
  render(state).filter((node) => typeof node.className === 'string' && node.className.split(' ').includes(className))

const getTexts = (state: Readonly<ClaudeViewState>): readonly string[] =>
  render(state)
    .map((node) => (node as { readonly text?: unknown }).text)
    .filter((text): text is string => typeof text === 'string')

test('renders the empty state with a prompt input and send button', () => {
  const state = createInitialState()

  expect(findByClass(state, 'ClaudeEmptyTitle')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeInput')[0]).toStrictEqual(
    expect.objectContaining({
      name: 'prompt',
      type: VirtualDomElements.TextArea,
      value: '',
    }),
  )
  expect(findByClass(state, 'ClaudeSubmitButton')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeStopButton')).toHaveLength(0)
})

test('lists the recent sessions on the empty state, newest first', () => {
  const now = Date.now()
  const state: ClaudeViewState = {
    ...createInitialState(),
    savedSessions: [
      { bookmarked: false, entries: [], id: 'session:older', sessionId: 'older', title: 'README outline', updatedAt: now - 86_400_000 },
      { bookmarked: false, entries: [], id: 'session:newer', sessionId: 'newer', title: 'Fix flaky login', updatedAt: now - 30 * 60_000 },
    ],
  }

  expect(findByClass(state, 'ClaudeRecentSessions')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeRecentSession').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'recentSession:session:newer',
    'recentSession:session:older',
  ])
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Recent sessions', 'Fix flaky login', '30m', 'README outline', '1d']))
})

test('hides the recent sessions without sessions and while the session history is open', () => {
  expect(findByClass(createInitialState(), 'ClaudeRecentSessions')).toHaveLength(0)
  const state: ClaudeViewState = {
    ...createInitialState(),
    historyVisible: true,
    savedSessions: [{ bookmarked: false, entries: [], id: 'session:a', sessionId: 'a', title: 'A', updatedAt: Date.now() }],
  }
  expect(findByClass(state, 'ClaudeRecentSessions')).toHaveLength(0)
  // The open chat, which is still empty, and the saved session.
  expect(findByClass(state, 'ClaudeHistoryItem')).toHaveLength(2)
})

test('lists the empty open chat as Untitled and keeps the empty text beneath it', () => {
  const state: ClaudeViewState = { ...createInitialState(), historyVisible: true }

  expect(findByClass(state, 'ClaudeHistoryItemCurrent')).toStrictEqual([
    expect.objectContaining({
      ariaCurrent: 'true',
      className: 'ClaudeMenuItem ClaudeHistoryItem ClaudeHistoryItemCurrent ClaudeMenuItemSelected ClaudeHistoryItemSelected',
      name: 'history:current',
    }),
  ])
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Untitled', 'now', 'No previous chats']))
  expect(findByClass(state, 'ClaudeHistoryEmpty')).toHaveLength(1)
})

test('hides the empty text once another chat is listed', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = { ...createInitialState(), history: searchableHistory(now), historyVisible: true }

  expect(findByClass(state, 'ClaudeHistoryEmpty')).toHaveLength(0)
  expect(getTexts(state)).not.toContain('No previous chats')
})

test('shows the loading text beneath the open chat while the saved sessions load', () => {
  const state: ClaudeViewState = { ...createInitialState(), historyVisible: true, loadingSessions: true }

  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Untitled', 'Loading sessions…']))
})

const getHeaderTitleNode = (state: Readonly<ClaudeViewState>): Record<string, unknown> | undefined => {
  const nodes = render(state)
  const index = nodes.findIndex((node) => node.className === 'ClaudeTitle')
  return index === -1 ? undefined : { ...nodes[index], text: (nodes[index + 1] as { readonly text?: unknown }).text }
}

test('renders the title of the chat in the header', () => {
  expect(getHeaderTitleNode(createInitialState())).toStrictEqual(expect.objectContaining({ text: 'Claude Code', title: 'Claude Code' }))
  const entry: ClaudeEntry = {
    blocks: [],
    error: '',
    errorDetail: '',
    errorKind: '',
    id: 'run-1',
    output: '',
    prompt: 'Add a multiply function\nKeep the style',
    rateLimit: null,
    status: 'completed',
  }
  const firstPrompt = { ...createInitialState(), entries: [entry] }
  expect(getHeaderTitleNode(firstPrompt)).toStrictEqual(
    expect.objectContaining({ text: 'Add a multiply function', title: 'Add a multiply function' }),
  )
  expect(getHeaderTitleNode({ ...firstPrompt, title: 'Add multiply' })).toStrictEqual(
    expect.objectContaining({ text: 'Add multiply', title: 'Add multiply' }),
  )
  const longTitle = 'c'.repeat(200)
  expect(getHeaderTitleNode({ ...firstPrompt, title: longTitle })).toStrictEqual(
    expect.objectContaining({ text: `${longTitle.slice(0, 79)}…`, title: longTitle }),
  )
  // The header buttons stay after a long title.
  expect(findByClass({ ...firstPrompt, title: longTitle }, 'ClaudeNewChatButton')).toHaveLength(1)
})

test('renders markdown text, tool calls and a stop button while running', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    activeRunId: 'run-1',
    entries: [
      {
        blocks: [
          { text: 'Checking files', type: 'text' },
          {
            id: 'tool-1',
            input: '{"command":"ls -la"}',
            name: 'Bash',
            result: 'a.txt',
            status: 'done',
            type: 'tool',
          },
          { text: '## Result\n- one `a.txt`', type: 'text' },
        ],
        error: '',
        errorDetail: '',
        errorKind: '',
        id: 'run-1',
        output: '',
        prompt: 'Explain',
        rateLimit: null,
        status: 'running',
      },
    ],
    settings: { ...createInitialState().settings, spinnerVerbs: ['Testing'] },
  }

  expect(findByClass(state, 'ClaudeAssistantText')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeToolCall')[0]).toStrictEqual(
    expect.objectContaining({
      className: expect.stringContaining('ClaudeDotSuccess'),
    }),
  )
  expect(findByClass(state, 'ClaudeMarkdownHeading')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeInlineCode')).toHaveLength(1)
  // Plain answer text has no bullet, not even while it streams: the run status row shows progress.
  expect(findByClass(state, 'ClaudeAssistantText')[1]).toStrictEqual(
    expect.objectContaining({
      className: 'ClaudeAssistantText',
    }),
  )
  expect(getTexts(state)).toStrictEqual(
    expect.arrayContaining(['Explain', 'Checking files', 'Bash', 'ls -la', 'a.txt', 'Result', 'Testing…', 'Stop']),
  )
  expect(findByClass(state, 'ClaudeStopButton')[0]).toStrictEqual(expect.objectContaining({ ariaLabel: 'Stop', name: 'stop' }))
  expect(findByClass(state, 'ClaudeSubmitButton')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeEmptyTitle')).toHaveLength(0)
})

test('renders run errors', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      {
        blocks: [],
        error: 'Claude Code is not logged in.',
        errorDetail: 'Not logged in · Please run /login',
        errorKind: 'notLoggedIn',
        id: 'run-1',
        output: '',
        prompt: 'Hi',
        rateLimit: null,
        status: 'failed',
      },
    ],
  }

  // One error row: the message of the CLI first, the friendly text as a hint,
  // and no separate Failed label.
  const texts = getTexts(state)
  expect(texts).toStrictEqual(
    expect.arrayContaining(['Not logged in · Please run /login', 'Claude Code is not logged in.', 'Copy error', 'Try again']),
  )
  expect(texts.indexOf('Not logged in · Please run /login')).toBeLessThan(texts.indexOf('Claude Code is not logged in.'))
  expect(texts).not.toContain('Failed')
  expect(findByClass(state, 'ClaudeRunStatus')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeErrorRow')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeEntryError-notLoggedIn')).toHaveLength(1)
})

test('renders the account and login notices', () => {
  const loggedIn: ClaudeViewState = {
    ...createInitialState(),
    account: {
      authMethod: 'claude.ai',
      error: '',
      installed: true,
      loggedIn: true,
      subscriptionType: 'max',
    },
  }
  const loggedOut: ClaudeViewState = {
    ...loggedIn,
    account: { ...loggedIn.account!, loggedIn: false },
  }

  expect(getTexts(loggedIn)).toContain('Claude Max')
  expect(findByClass(loggedIn, 'ClaudeNotice')).toHaveLength(0)
  expect(findByClass(loggedOut, 'ClaudeNotice-notLoggedIn')).toHaveLength(1)
  expect(findByClass(loggedOut, 'ClaudeNoticeAction')).toStrictEqual([
    expect.objectContaining({ name: 'signIn' }),
    expect.objectContaining({ name: 'signInConsole' }),
    expect.objectContaining({ name: 'refreshAccount' }),
  ])
  expect(findByClass(loggedOut, 'ClaudeNoticeLink')).toStrictEqual([expect.objectContaining({ name: 'openProviderDocs' })])
  expect(findByClass(loggedOut, 'ClaudeAccount')).toHaveLength(0)

  const failed: ClaudeViewState = { ...loggedOut, signIn: { error: 'OAuth error: invalid code', status: 'failed' } }
  expect(findByClass(failed, 'ClaudeNoticeerror')).toHaveLength(1)
  expect(getTexts(failed)).toContain('OAuth error: invalid code')
  expect(findByClass(failed, 'ClaudeNoticeAction')[0]).toStrictEqual(expect.objectContaining({ name: 'signIn' }))
})

test('renders a usage warning above the composer with actions and dismiss', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    rateLimit: {
      rateLimitType: 'seven_day',
      resetsAt: 0,
      status: 'allowed_warning',
      utilization: 90,
    },
  }

  expect(findByClass(state, 'ClaudeUsageWarning')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(["You've used 90% of your weekly limit", 'Get more usage', 'View usage']))
  expect(findByClass(state, 'ClaudeUsageWarningDismiss')[0]).toStrictEqual(expect.objectContaining({ name: 'dismissUsageWarning' }))
})

test('renders the usage warning links inline and attached to the composer', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    rateLimit: {
      rateLimitType: 'seven_day',
      resetsAt: 0,
      status: 'allowed_warning',
      utilization: 89,
    },
  }
  const nodes = render(state)
  const classNames = nodes.map((node) => node.className)
  const warningIndex = classNames.indexOf('ClaudeUsageWarning')
  const composerIndex = classNames.findIndex((className) => typeof className === 'string' && className.split(' ').includes('ClaudeComposer'))

  expect(findByClass(state, 'ClaudeUsageWarningSeparator')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeUsageWarningBody')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeUsageWarningDismiss')[0]).toStrictEqual(expect.objectContaining({ className: 'ClaudeUsageWarningDismiss' }))
  expect(warningIndex).toBeGreaterThan(-1)
  expect(
    classNames
      .slice(warningIndex + 1, composerIndex)
      // Only the empty slots of the parts that are not shown come in between.
      .every(
        (className) =>
          typeof className !== 'string' ||
          className.startsWith('ClaudeUsageWarning') ||
          className === 'ClaudeVisuallyHidden' ||
          className === 'ClaudeSlot',
      ),
  ).toBe(true)
})

test('hides the usage warning once it is dismissed', () => {
  const rateLimit = {
    rateLimitType: 'five_hour',
    resetsAt: 1_800_000_000,
    status: 'allowed_warning',
    utilization: 77,
  } as const
  const dismissed: ClaudeViewState = {
    ...createInitialState(),
    dismissedUsageWarning: 'five_hour:1800000000',
    rateLimit,
  }
  const nextWindow: ClaudeViewState = {
    ...dismissed,
    rateLimit: { ...rateLimit, resetsAt: 1_800_604_800 },
  }

  expect(findByClass(dismissed, 'ClaudeUsageWarning')).toHaveLength(0)
  expect(findByClass(nextWindow, 'ClaudeUsageWarning')).toHaveLength(1)
})

const usageLimitEntry: ClaudeEntry = {
  blocks: [],
  error: "You've hit your usage limit",
  errorDetail: "You've hit your usage limit",
  errorKind: 'usageLimit',
  id: 'run-1',
  output: '',
  prompt: 'Hello',
  rateLimit: { rateLimitType: 'five_hour', resetsAt: 0, status: 'rejected', utilization: -1 },
  status: 'failed',
}

test('renders the usage limit in the warning banner with View usage and an upgrade by plan', () => {
  const account = { authMethod: 'claude.ai', error: '', installed: true, loggedIn: true, subscriptionType: 'pro' }
  const pro: ClaudeViewState = { ...createInitialState(), account, entries: [usageLimitEntry] }
  const max: ClaudeViewState = { ...pro, account: { ...account, subscriptionType: 'max' } }

  const banner = findByClass(pro, 'ClaudeUsageLimit')
  expect(banner).toHaveLength(1)
  expect(banner[0]).toStrictEqual(expect.objectContaining({ className: 'ClaudeUsageWarning ClaudeUsageLimit', role: 'alert' }))
  expect(findByClass(pro, 'ClaudeUsageWarningAction').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'openUpgradePage',
    'showUsage',
  ])
  expect(getTexts(pro)).toStrictEqual(expect.arrayContaining(["You've hit your 5-hour limit", 'Upgrade to Max', 'View usage']))
  expect(findByClass(pro, 'ClaudeUsageWarningSeparator')).toHaveLength(2)
  expect(findByClass(max, 'ClaudeUsageWarningAction').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual(['showUsage'])
  expect(findByClass(max, 'ClaudeUsageWarningSeparator')).toHaveLength(1)
  expect(findByClass(max, 'ClaudeUsageWarningDismiss')[0]).toStrictEqual(expect.objectContaining({ name: 'dismissUsageWarning' }))
  // The inline message of the failed prompt stays.
  expect(findByClass(max, 'ClaudeErrorMessage')).toHaveLength(1)
})

test('hides the usage limit banner once it is dismissed', () => {
  const state: ClaudeViewState = { ...createInitialState(), dismissedUsageWarning: 'limit:run-1', entries: [usageLimitEntry] }
  expect(findByClass(state, 'ClaudeUsageWarning')).toHaveLength(0)
  const again: ClaudeViewState = { ...state, entries: [usageLimitEntry, { ...usageLimitEntry, id: 'run-2' }] }
  expect(findByClass(again, 'ClaudeUsageLimit')).toHaveLength(1)
})

test('shows no usage warning when the limit is allowed or unknown', () => {
  expect(findByClass(createInitialState(), 'ClaudeUsageWarning')).toHaveLength(0)
  const allowed: ClaudeViewState = {
    ...createInitialState(),
    rateLimit: {
      rateLimitType: 'five_hour',
      resetsAt: 0,
      status: 'allowed',
      utilization: 10,
    },
  }
  expect(findByClass(allowed, 'ClaudeUsageWarning')).toHaveLength(0)
})

test('renders a panel instead of the welcome text when Claude is not available', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    unavailable: 'Node rpc is not available on this platform',
  }

  expect(findByClass(state, 'ClaudeUnavailable-unavailable')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeUnavailable-unavailable')[0]).toStrictEqual(expect.objectContaining({ role: 'alert' }))
  expect(findByClass(state, 'ClaudeUnavailableIcon')[0]).toStrictEqual(expect.objectContaining({ ariaHidden: true }))
  expect(findByClass(state, 'ClaudeNotice')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeEmpty')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeUnavailableSteps')[0]).toStrictEqual(expect.objectContaining({ type: VirtualDomElements.Ul }))
  expect(findByClass(state, 'ClaudeUnavailableStepsItem')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeUnavailableAction')[0]).toStrictEqual(expect.objectContaining({ name: 'refreshAccount' }))
  expect(getTexts(state)).toContain('Claude Code is not available')
  expect(getTexts(state)).toContain('Retry')
  expect(getTexts(state)).toContain('Node rpc is not available on this platform')
  expect(getTexts(state)).toContain('Error code: CLAUDE_NODE_UNAVAILABLE')
})

test('keeps the messages of a chat and shows a compact notice above them when Claude is not available', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      {
        blocks: [],
        error: '',
        errorDetail: '',
        errorKind: '',
        id: 'run-1',
        output: '',
        prompt: 'Hello',
        rateLimit: null,
        status: 'completed',
      },
    ],
    unavailable: 'Node rpc is not available on this platform',
  }

  expect(findByClass(state, 'ClaudeUnavailable')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeNotice-unavailable')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeNoticeStepsItem')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeNoticeDetail')).toHaveLength(1)
  expect(getTexts(state)).toContain('Hello')
  expect(getTexts(state)).toContain('Error code: CLAUDE_NODE_UNAVAILABLE')
})

test('renders a remote panel when Claude cannot start on the remote host', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    cwd: 'remote-ssh://user@example.com/home/user/project',
    unavailable: 'Remote SSH process connection closed before opening',
  }

  expect(findByClass(state, 'ClaudeUnavailable-remoteUnavailable')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeUnavailable-unavailable')).toHaveLength(0)
  expect(getTexts(state)).toContain('Claude Code is not available on the remote host')
  expect(getTexts(state)).toContain('Remote SSH process connection closed before opening')
  expect(getTexts(state)).toContain('Error code: CLAUDE_REMOTE_UNAVAILABLE')
})

test('renders a panel for an unsupported virtual workspace', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    cwd: 'memfs:///workspace',
    unavailable: 'Claude Code does not support memfs:// workspaces',
  }

  expect(findByClass(state, 'ClaudeUnavailable-unsupportedWorkspace')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeUnavailableAction')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeUnavailableReason')).toHaveLength(0)
  expect(getTexts(state)).toContain('Open a local folder.')
  expect(getTexts(state)).toContain('Error code: CLAUDE_UNSUPPORTED_WORKSPACE')
})

test('says that Claude runs on the remote host in a remote workspace', () => {
  const remote: ClaudeViewState = {
    ...createInitialState(),
    cwd: 'remote-ssh://user@example.com/home/user/project',
  }
  const local: ClaudeViewState = {
    ...createInitialState(),
    cwd: '/home/user/project',
  }

  expect(getTexts(remote).join(' ')).toContain('It runs on the remote host through the claude CLI.')
  expect(getTexts(local).join(' ')).toContain('It runs locally through the claude CLI.')
})

test('renders the Modes button with the chosen mode', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    selectedPermissionMode: 'plan',
  }

  expect(findByClass(state, 'ClaudePermissionButton')[0]).toStrictEqual(expect.objectContaining({ name: 'togglePermissionMenu' }))
  expect(getTexts(state)).toContain('Plan')
  expect(findByClass(state, 'ClaudePermissionMenu')).toHaveLength(0)
})

const getComposerClassName = (selectedPermissionMode: string): unknown =>
  findByClass({ ...createInitialState(), selectedPermissionMode }, 'ClaudeComposer')[0].className

test('marks the composer with the current mode, so that its outline takes the color of the mode', () => {
  expect(getComposerClassName('manual')).toBe('ClaudeComposer ClaudeComposer-manual')
  expect(getComposerClassName('acceptEdits')).toBe('ClaudeComposer ClaudeComposer-acceptEdits')
  expect(getComposerClassName('plan')).toBe('ClaudeComposer ClaudeComposer-plan')
  expect(getComposerClassName('auto')).toBe('ClaudeComposer ClaudeComposer-auto')
  // Without a choice, the composer shows the default mode.
  expect(getComposerClassName('')).toBe('ClaudeComposer ClaudeComposer-auto')
})

test('renders the Modes menu with the highlighted and checked items', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    permissionMenu: { selectedIndex: 1, visible: true },
    selectedPermissionMode: 'plan',
  }

  expect(findByClass(state, 'ClaudePermissionMenu')).toStrictEqual([expect.objectContaining({ ariaLabel: 'Mode', role: 'menu' })])
  expect(findByClass(state, 'ClaudePermissionMenuTitle')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Mode', 'Shift', 'Tab', 'to switch', 'Manual', 'Accept edits', 'Plan', 'Auto']))
  expect(findByClass(state, 'ClaudePermissionMenuHint')).toStrictEqual([expect.objectContaining({ ariaLabel: 'Shift+Tab to switch' })])
  expect(findByClass(state, 'ClaudeKey')).toStrictEqual([
    expect.objectContaining({ type: VirtualDomElements.Kbd }),
    expect.objectContaining({ type: VirtualDomElements.Kbd }),
  ])
  expect(findByClass(state, 'ClaudePermissionItemSelected')).toStrictEqual([expect.objectContaining({ name: 'permission:acceptEdits' })])
  expect(findByClass(state, 'ClaudePermissionItemChecked')).toStrictEqual([expect.objectContaining({ name: 'permission:plan' })])
})

test('renders an icon for each mode, like the Claude Code extension', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    permissionMenu: { selectedIndex: 0, visible: true },
    selectedPermissionMode: 'auto',
  }
  const icons = findByClass(state, 'ClaudePermissionIcon').map((node: Readonly<Record<string, unknown>>) => node.className)

  // The Mode button shows the icon of the chosen mode, followed by the menu
  // items in the layer of the menus, which is the last child of the composer.
  expect(icons).toStrictEqual([
    'ClaudePermissionIcon ClaudePermissionIcon-auto',
    'ClaudePermissionIcon ClaudePermissionIcon-manual',
    'ClaudePermissionIcon ClaudePermissionIcon-acceptEdits',
    'ClaudePermissionIcon ClaudePermissionIcon-plan',
    'ClaudePermissionIcon ClaudePermissionIcon-auto',
  ])
  expect(findByClass(state, 'ClaudePermissionIcon')[0]).toStrictEqual(expect.objectContaining({ ariaHidden: true, childCount: 0 }))
})

test('places the Model and Mode buttons next to the send button', () => {
  const nodes = render(createInitialState())
  const footerIndex = nodes.findIndex((node) => node.className === 'ClaudeComposerFooter')
  const names: string[] = []
  let index = footerIndex + 1
  for (let child = 0; child < (nodes[footerIndex].childCount as number); child++) {
    names.push(String(nodes[index].className))
    let pending = nodes[index].childCount as number
    index++
    while (pending > 0) {
      pending += (nodes[index].childCount as number) - 1
      index++
    }
  }

  expect(names.slice(-4)).toStrictEqual([
    'ClaudeComposerFooterSpacer',
    'ClaudeModelButton',
    'ClaudePermissionButton ClaudePermissionButton-auto',
    'ClaudeIconButton ClaudeSendButton ClaudeSubmitButton',
  ])
})

test('renders the Model button with the chosen model and effort', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    selectedEffort: 'medium',
    selectedModel: 'opus',
  }

  expect(findByClass(state, 'ClaudeModelButton')).toStrictEqual([
    expect.objectContaining({ ariaHasPopup: 'menu', ariaLabel: 'Model: Opus Medium', name: 'toggleModelMenu' }),
  ])
  expect(getTexts(state)).toContain('Opus Medium')
  expect(findByClass(state, 'ClaudeModelMenu')).toHaveLength(0)
})

test('renders the Model button with the model that the CLI resolved the choice to', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    resolvedModels: { '': 'claude-opus-5-5' },
    selectedEffort: 'medium',
  }

  expect(findByClass(state, 'ClaudeModelButton')).toStrictEqual([expect.objectContaining({ ariaLabel: 'Model: Opus 5.5 Medium' })])
  expect(getTexts(state)).toContain('Opus 5.5 Medium')
})

test('renders the Model menu with the models, then the effort levels', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    modelMenu: { selectedIndex: 2, visible: true },
    selectedModel: 'sonnet',
  }

  const names = (className: string): unknown[] => findByClass(state, className).map((node: Readonly<Record<string, unknown>>) => node.name)
  expect(findByClass(state, 'ClaudeModelMenu')).toStrictEqual([expect.objectContaining({ ariaLabel: 'Model', role: 'menu' })])
  expect(names('ClaudeModelItem')).toStrictEqual([
    'modelChoice:model:default',
    'modelChoice:model:opus',
    'modelChoice:model:fable',
    'modelChoice:model:sonnet',
    'modelChoice:model:haiku',
  ])
  expect(names('ClaudeModelEffortStep')).toStrictEqual([
    'modelChoice:effort:default',
    'modelChoice:effort:low',
    'modelChoice:effort:medium',
    'modelChoice:effort:high',
    'modelChoice:effort:xhigh',
    'modelChoice:effort:max',
  ])
  expect(names('ClaudeModelItemChecked')).toStrictEqual(['modelChoice:model:sonnet'])
  expect(names('ClaudeModelEffortStepChecked')).toStrictEqual(['modelChoice:effort:default'])
  expect(names('ClaudeModelItemSelected')).toStrictEqual(['modelChoice:model:fable'])
  expect(names('ClaudeModelEffortStepSelected')).toStrictEqual([])
  expect(findByClass(state, 'ClaudeModelItemDescription')).toHaveLength(5)
  expect(getTexts(state)).toStrictEqual(
    expect.arrayContaining(['Model', 'Default (recommended)', 'Haiku', 'Fastest for quick answers', 'Effort', '(Default)']),
  )
  expect(findByClass(state, 'ClaudeModelEffortStep')).toStrictEqual(
    expect.arrayContaining([expect.objectContaining({ ariaLabel: 'Extra high', role: 'menuitemradio', title: 'Extra high' })]),
  )
})

test('renders the Ultracode switch below the effort levels, on when chosen', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    // The five models and six effort levels come before the Ultracode switch.
    modelMenu: { selectedIndex: 11, visible: true },
    selectedUltracode: true,
  }
  const names = (className: string): unknown[] => findByClass(state, className).map((node: Readonly<Record<string, unknown>>) => node.name)

  expect(findByClass(state, 'ClaudeModelUltracode')).toStrictEqual([
    expect.objectContaining({ ariaChecked: true, id: 'ClaudeModelItem-ultracode-on', name: 'modelChoice:ultracode:on', role: 'menuitemcheckbox' }),
  ])
  expect(names('ClaudeModelUltracodeSelected')).toStrictEqual(['modelChoice:ultracode:on'])
  // The switch is drawn inside the named menu item and has no name of its own.
  expect(names('ClaudeModelSwitchOn')).toStrictEqual([undefined])
  expect(getTexts(state)).toContain('Ultracode')
  expect(findByClass(state, 'ClaudeModelMenu')).toStrictEqual([expect.objectContaining({ ariaActivedescendant: 'ClaudeModelItem-ultracode-on' })])
  // The effort levels are not affected by the switch.
  expect(names('ClaudeModelEffortStepChecked')).toStrictEqual(['modelChoice:effort:default'])
  expect(names('ClaudeModelItemChecked')).toStrictEqual(['modelChoice:model:default'])
})

test('renders the Ultracode switch off by default', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    modelMenu: { selectedIndex: 0, visible: true },
  }

  expect(findByClass(state, 'ClaudeModelUltracode')).toStrictEqual([expect.objectContaining({ ariaChecked: false })])
  expect(findByClass(state, 'ClaudeModelSwitch')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeModelSwitchOn')).toStrictEqual([])
})

test('renders the effort levels as one compact row filled up to the chosen level', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    // The third effort step, Medium, after the five models.
    modelMenu: { selectedIndex: 7, visible: true },
    selectedEffort: 'medium',
  }
  const names = (className: string): unknown[] => findByClass(state, className).map((node: Readonly<Record<string, unknown>>) => node.name)

  expect(findByClass(state, 'ClaudeModelEffortSteps')).toStrictEqual([expect.objectContaining({ ariaLabel: 'Effort', role: 'group' })])
  expect(names('ClaudeModelEffortStepFilled')).toStrictEqual(['modelChoice:effort:default', 'modelChoice:effort:low', 'modelChoice:effort:medium'])
  expect(names('ClaudeModelEffortStepChecked')).toStrictEqual(['modelChoice:effort:medium'])
  expect(names('ClaudeModelEffortStepSelected')).toStrictEqual(['modelChoice:effort:medium'])
  expect(names('ClaudeModelItemSelected')).toStrictEqual([])
  expect(getTexts(state)).toContain('(Medium)')
  expect(findByClass(state, 'ClaudeModelMenu')).toStrictEqual([expect.objectContaining({ ariaActivedescendant: 'ClaudeModelItem-effort-medium' })])
})

test('describes the Mode button with the mode and how to change it', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    selectedPermissionMode: 'auto',
  }

  expect(findByClass(state, 'ClaudePermissionButton')).toStrictEqual([
    expect.objectContaining({
      ariaLabel: 'Mode: Auto. Runs what it judges lower-risk, blocks the rest, rarely asks. Click to change, or press Shift+Tab to switch.',
    }),
  ])
  // The description is the tooltip of the button, shown on hover and focus.
  expect(render(state)).toContainEqual(
    expect.objectContaining({
      'data-tooltip': 'Runs what it judges lower-risk, blocks the rest, rarely asks. Click to change, or press Shift+Tab to switch.',
    }),
  )
})

test('renders the add button, its menu and attached files', () => {
  const closed = createInitialState()
  expect(findByClass(closed, 'ClaudeAddButton')[0]).toStrictEqual(
    expect.objectContaining({
      ariaExpanded: false,
      ariaHasPopup: 'menu',
      name: 'toggleAddMenu',
    }),
  )
  expect(findByClass(closed, 'ClaudeAddMenu')).toHaveLength(0)
  expect(findByClass(closed, 'ClaudeAttachment')).toHaveLength(0)

  const open: ClaudeViewState = {
    ...closed,
    addMenu: { selectedIndex: 1, visible: true },
    attachments: ['src/main.ts', 'docs/My Notes.md'],
  }
  expect(findByClass(open, 'ClaudeAddMenu')[0]).toStrictEqual(
    expect.objectContaining({
      ariaActivedescendant: 'ClaudeAddMenuItem-mentionFile',
      role: 'menu',
    }),
  )
  expect(findByClass(open, 'ClaudeAddMenuItem')).toStrictEqual([
    expect.objectContaining({ name: 'addMenu:attachFile', role: 'menuitem' }),
    expect.objectContaining({ name: 'addMenu:mentionFile', role: 'menuitem' }),
  ])
  expect(findByClass(open, 'ClaudeAddMenuItemSelected')).toStrictEqual([expect.objectContaining({ name: 'addMenu:mentionFile' })])
  // Each item has a secondary text that says where the file comes from.
  expect(findByClass(open, 'ClaudeAddMenuItemDescription')).toHaveLength(2)
  expect(getTexts(open)).toStrictEqual(expect.arrayContaining(['Attach file', 'From your computer', 'Mention file', 'From this project']))
  expect(findByClass(open, 'ClaudeAddButton')[0]).toStrictEqual(expect.objectContaining({ ariaExpanded: true }))
  expect(findByClass(open, 'ClaudeAttachmentLabel')).toStrictEqual([
    expect.objectContaining({ title: 'src/main.ts' }),
    expect.objectContaining({ title: 'docs/My Notes.md' }),
  ])
  expect(findByClass(open, 'ClaudeAttachmentRemove')).toStrictEqual([
    expect.objectContaining({
      ariaLabel: 'Remove main.ts',
      name: 'removeAttachment:0',
    }),
    expect.objectContaining({
      ariaLabel: 'Remove My Notes.md',
      name: 'removeAttachment:1',
    }),
  ])
  expect(getTexts(open)).toStrictEqual(expect.arrayContaining(['Attach file', 'Mention file', 'main.ts']))
})

test('renders the opened add menu without a highlighted item', () => {
  const state: ClaudeViewState = { ...createInitialState(), addMenu: openedAddMenu }
  const menu = findByClass(state, 'ClaudeAddMenu')
  expect(menu).toHaveLength(1)
  expect(menu[0]).not.toHaveProperty('ariaActivedescendant')
  expect(findByClass(state, 'ClaudeAddMenuItem')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeAddMenuItemSelected')).toHaveLength(0)
})

test('highlights the add button while its file picker is open', () => {
  const state: ClaudeViewState = { ...createInitialState(), pickingFile: true }
  expect(findByClass(state, 'ClaudeAddButtonActive')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeAddMenu')).toHaveLength(0)
})

test('renders the files attached to a sent prompt', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      {
        attachments: ['src/main.ts'],
        blocks: [],
        error: '',
        errorDetail: '',
        errorKind: '',
        id: 'run-1',
        output: '',
        prompt: 'Explain',
        rateLimit: null,
        status: 'completed',
      },
      {
        blocks: [],
        error: '',
        errorDetail: '',
        errorKind: '',
        id: 'run-2',
        output: '',
        prompt: 'Saved before attachments',
        rateLimit: null,
        status: 'completed',
      },
    ],
  }
  expect(findByClass(state, 'ClaudeEntryAttachments')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeAttachmentRemove')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeAttachmentLabel')).toStrictEqual([expect.objectContaining({ title: 'src/main.ts' })])
})

test('renders the prompt cache indicator while the cache is warm', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = {
    ...createInitialState(),
    promptCacheExpiresAt: now + 41 * 60_000,
  }

  const indicator = render(state, now).find((node) => node.className === 'ClaudePromptCache')
  expect(indicator).toStrictEqual(
    expect.objectContaining({
      title: 'Prompt cache warm, about 41 min left.',
      type: VirtualDomElements.Span,
    }),
  )
  expect(render(state, now)).toContainEqual(expect.objectContaining({ text: '41m' }))
  expect(render(state, now + 41 * 60_000).some((node) => node.className === 'ClaudePromptCache')).toBe(false)
  expect(findByClass(createInitialState(), 'ClaudePromptCache')).toHaveLength(0)
})

test('renders bookmark, session history and new chat buttons in the header', () => {
  const state = createInitialState()

  expect(findByClass(state, 'ClaudeHeaderActions')[0]).toStrictEqual(expect.objectContaining({ childCount: 3, role: 'toolbar' }))
  expect(findByClass(state, 'ClaudeHeaderButton')).toStrictEqual([
    expect.objectContaining({
      ariaLabel: 'Bookmark chat',
      ariaPressed: false,
      name: 'toggleBookmark',
    }),
    expect.objectContaining({
      ariaExpanded: false,
      ariaLabel: 'Session history',
      name: 'toggleHistory',
    }),
    expect.objectContaining({ ariaLabel: 'New chat', name: 'newChat' }),
  ])
  expect(findByClass(state, 'ClaudeHistory')).toHaveLength(0)

  const bookmarked = { ...state, bookmarked: true, historyVisible: true }
  expect(findByClass(bookmarked, 'ClaudeBookmarkButton')[0]).toStrictEqual(
    expect.objectContaining({
      ariaLabel: 'Remove bookmark',
      ariaPressed: true,
      className: expect.stringContaining('ClaudeBookmarkButtonActive'),
    }),
  )
  expect(findByClass(bookmarked, 'ClaudeHistoryButton')[0]).toStrictEqual(
    expect.objectContaining({
      ariaExpanded: true,
      className: expect.stringContaining('ClaudeHeaderButtonActive'),
    }),
  )
})

test('renders an empty session history', () => {
  const state = { ...createInitialState(), historyVisible: true }

  expect(findByClass(state, 'ClaudeHistory')[0]).toStrictEqual(expect.objectContaining({ ariaLabel: 'Session history', role: 'menu' }))
  expect(findByClass(state, 'ClaudeHistoryEmpty')).toHaveLength(1)
  expect(getTexts(state)).toContain('No previous chats')
})

test('shows that saved sessions are being read', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    historyVisible: true,
    loadingSessions: true,
  }

  expect(getTexts(state)).toContain('Loading sessions…')
  expect(getTexts(state)).not.toContain('No previous chats')
})

test('renders saved sessions of the Claude CLI in the session history', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = {
    ...createInitialState(),
    historyVisible: true,
    savedSessions: [
      {
        bookmarked: false,
        entries: [],
        id: 'session:remote-1',
        sessionId: 'remote-1',
        title: 'Remote session',
        updatedAt: now - 5 * 60_000,
      },
    ],
  }

  const nodes = render(state, now)
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'ClaudeMenuItem ClaudeHistoryItem',
      name: 'history:session:remote-1',
    }),
  )
  // The open chat is the first row and the one that Enter resumes.
  expect(nodes).toContainEqual(
    expect.objectContaining({
      className: 'ClaudeMenuItem ClaudeHistoryItem ClaudeHistoryItemCurrent ClaudeMenuItemSelected ClaudeHistoryItemSelected',
      name: 'history:current',
    }),
  )
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Remote session', 'Recent']))
})

test('renders bookmarked and recent chats in the session history', () => {
  const now = 1_800_000_000_000
  const entry = (prompt: string): ClaudeViewState['entries'][number] => ({
    blocks: [],
    error: '',
    errorDetail: '',
    errorKind: '',
    id: `run-${prompt}`,
    output: '',
    prompt,
    rateLimit: null,
    status: 'completed',
  })
  const state: ClaudeViewState = {
    ...createInitialState(),
    chatUpdatedAt: now,
    entries: [entry('Open chat')],
    history: [
      {
        bookmarked: false,
        entries: [entry('Older chat')],
        id: 'chat-1',
        sessionId: 'session-1',
        updatedAt: now - 3 * 3_600_000,
      },
      {
        bookmarked: true,
        entries: [entry('Saved chat')],
        id: 'chat-2',
        sessionId: 'session-2',
        updatedAt: now - 2 * 86_400_000,
      },
    ],
    historyVisible: true,
  }

  const nodes = render(state, now)
  const items = nodes.filter((node) => typeof node.className === 'string' && node.className.split(' ').includes('ClaudeHistoryItem'))
  expect(items).toStrictEqual([
    expect.objectContaining({
      className: 'ClaudeMenuItem ClaudeHistoryItem ClaudeHistoryItemBookmarked ClaudeMenuItemSelected ClaudeHistoryItemSelected',
      name: 'history:chat-2',
      role: 'menuitem',
    }),
    expect.objectContaining({
      ariaCurrent: 'true',
      className: 'ClaudeMenuItem ClaudeHistoryItem ClaudeHistoryItemCurrent',
      name: 'history:current',
    }),
    expect.objectContaining({
      className: 'ClaudeMenuItem ClaudeHistoryItem',
      name: 'history:chat-1',
    }),
  ])
  const texts = nodes.map((node) => (node as { readonly text?: unknown }).text).filter((text): text is string => typeof text === 'string')
  expect(texts).toStrictEqual(expect.arrayContaining(['Bookmarks', 'Saved chat', '2d', 'Recent', 'Open chat', 'just now', 'Older chat', '3h']))
})

const historyChat = (id: string, prompt: string, updatedAt: number): ClaudeViewState['history'][number] => ({
  bookmarked: false,
  entries: [
    {
      blocks: [],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: `run-${id}`,
      output: '',
      prompt,
      rateLimit: null,
      status: 'completed',
    },
  ],
  id,
  sessionId: `session-${id}`,
  updatedAt,
})

const searchableHistory = (now: number): ClaudeViewState['history'] => [
  historyChat('login', 'Fix flaky login', now - 60_000),
  historyChat('outline', 'README outline', now - 2 * 60_000),
  historyChat('sum', 'Sum an array', now - 3 * 60_000),
]

test('renders a search field above the session history', () => {
  const state: ClaudeViewState = { ...createInitialState(), historyFilter: 'fla', historyVisible: true }

  expect(findByClass(state, 'ClaudeHistorySearch')).toStrictEqual([
    expect.objectContaining({
      ariaLabel: 'Search sessions',
      name: 'historyFilter',
      placeholder: 'Search sessions…',
      value: 'fla',
    }),
  ])
})

test('filters the session history by title, ignoring case and surrounding spaces', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = { ...createInitialState(), history: searchableHistory(now), historyFilter: '  FLAKY ', historyVisible: true }

  expect(findByClass(state, 'ClaudeHistoryItem')).toHaveLength(1)
  // The matched part is emphasized in its own span, the rest is plain text.
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Fix ', 'flaky', ' login']))
  expect(getTexts(state)).not.toContain('README outline')
  expect(getTexts(state)).not.toContain('No sessions found')
})

test('emphasizes the matched part of each title only', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = { ...createInitialState(), history: searchableHistory(now), historyFilter: 'login', historyVisible: true }

  expect(findByClass(state, 'ClaudeHistoryItemMatch')).toStrictEqual([
    expect.objectContaining({ childCount: 1, className: 'ClaudeHistoryItemMatch' }),
  ])
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Fix flaky ', 'login']))
  expect(getTexts(state)).not.toContain('Fix flaky login')
})

test('keeps a title without a filter as one plain span', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = { ...createInitialState(), history: searchableHistory(now), historyVisible: true }

  expect(findByClass(state, 'ClaudeHistoryItemMatch')).toHaveLength(0)
  expect(getTexts(state)).toContain('Fix flaky login')
})

test('says when no session title matches the filter', () => {
  const now = 1_800_000_000_000
  const state: ClaudeViewState = { ...createInitialState(), history: searchableHistory(now), historyFilter: 'zzz', historyVisible: true }

  expect(findByClass(state, 'ClaudeHistoryItem')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeHistoryEmpty')).toHaveLength(1)
  expect(getTexts(state)).toContain('No sessions found')
  expect(getTexts(state)).not.toContain('No previous chats')
})

test('keeps the empty text of an empty session history when no filter is typed', () => {
  const state: ClaudeViewState = { ...createInitialState(), historyFilter: '  ', historyVisible: true }

  expect(getTexts(state)).toContain('No previous chats')
  expect(getTexts(state)).not.toContain('No sessions found')
})

test('highlights the session that Enter resumes, clamped to the sessions shown', () => {
  const now = 1_800_000_000_000
  const highlighted = (state: Readonly<ClaudeViewState>): readonly string[] =>
    findByClass(state, 'ClaudeHistoryItemSelected').map((node: Readonly<Record<string, unknown>>) => String(node.name))

  const first: ClaudeViewState = { ...createInitialState(), history: searchableHistory(now), historyVisible: true }
  expect(highlighted(first)).toStrictEqual(['history:current'])

  const second: ClaudeViewState = { ...first, historySelectedIndex: 1 }
  expect(highlighted(second)).toStrictEqual(['history:login'])

  const pastEnd: ClaudeViewState = { ...first, historySelectedIndex: 99 }
  expect(highlighted(pastEnd)).toStrictEqual(['history:sum'])
})

const createTurn = (id: string, prompt: string): ClaudeEntry => ({
  blocks: [{ text: `Reply to ${prompt}`, type: 'text' }],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt,
  rateLimit: null,
  status: 'completed',
})

test('renders each prompt as the first child of its own turn so it can stay sticky', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First'), createTurn('turn-2', 'Second')],
  }

  const nodes = render(state)
  const entryIndexes = nodes
    .map((node, index) => (typeof node.className === 'string' && node.className.split(' ').includes('ClaudeEntry') ? index : -1))
    .filter((index) => index !== -1)
  expect(entryIndexes).toHaveLength(2)
  for (const [turn, index] of entryIndexes.entries()) {
    const prompt = turn === 0 ? 'First' : 'Second'
    // The row holds the message actions button left of the prompt box.
    expect(nodes[index + 1]).toStrictEqual(
      expect.objectContaining({
        childCount: 2,
        className: 'ClaudeUserMessageRow',
      }),
    )
    expect(nodes[index + 2]).toStrictEqual(expect.objectContaining({ className: 'ClaudeMessageActionsButton' }))
    expect(nodes[index + 3]).toStrictEqual(
      expect.objectContaining({
        childCount: 1,
        className: 'ClaudeUserMessage',
      }),
    )
    expect(nodes[index + 4]).toStrictEqual(expect.objectContaining({ className: 'ClaudeUserMessageText' }))
    expect(nodes[index + 5]).toStrictEqual(expect.objectContaining({ text: prompt }))
  }
})

test('renders the date between wavy lines before the first prompt of each day', () => {
  const dec10 = new Date(2026, 11, 10, 16, 28).getTime()
  const dec10Later = new Date(2026, 11, 10, 18, 0).getTime()
  const dec11 = new Date(2026, 11, 11, 9, 0).getTime()
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      { ...createTurn('turn-1', 'First'), createdAt: dec10 },
      { ...createTurn('turn-2', 'Second'), createdAt: dec10Later },
      { ...createTurn('turn-3', 'Third'), createdAt: dec11 },
    ],
  }

  const nodes = render(state)
  const hasClass = (index: number, className: string): boolean => {
    const value = nodes[index]?.className
    return typeof value === 'string' && value.split(' ').includes(className)
  }
  const separatorIndexes = nodes.map((_, index) => (hasClass(index, 'ClaudeDateSeparator') ? index : -1)).filter((index) => index !== -1)
  expect(separatorIndexes).toHaveLength(2)
  for (const [i, time] of [dec10, dec11].entries()) {
    const index = separatorIndexes[i]
    const label = formatDateLabel(time)
    expect(nodes[index]).toStrictEqual(
      expect.objectContaining({
        ariaLabel: label,
        childCount: 3,
        role: 'separator',
      }),
    )
    expect(hasClass(index + 1, 'ClaudeDateSeparatorLine')).toBe(true)
    expect(hasClass(index + 2, 'ClaudeDateSeparatorLabel')).toBe(true)
    expect(nodes[index + 3]).toStrictEqual(expect.objectContaining({ text: label }))
    expect(hasClass(index + 4, 'ClaudeDateSeparatorLine')).toBe(true)
    // The separator is a sibling of the turn, outside its sticky prompt.
    expect(hasClass(index + 5, 'ClaudeEntry')).toBe(true)
  }
  // The prompt text follows the row, its button and the prompt box.
  expect(nodes[separatorIndexes[0] + 10]).toStrictEqual(expect.objectContaining({ text: 'First' }))
  expect(nodes[separatorIndexes[1] + 10]).toStrictEqual(expect.objectContaining({ text: 'Third' }))
  const transcript = findByClass(state, 'ClaudeTranscript')[0]
  // Two separators, three turns and the end of the transcript.
  expect(transcript).toStrictEqual(expect.objectContaining({ childCount: 6 }))
})

test('renders no date for an empty chat or prompts saved without a time', () => {
  expect(findByClass(createInitialState(), 'ClaudeDateSeparator')).toHaveLength(0)
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First')],
  }
  expect(findByClass(state, 'ClaudeDateSeparator')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeEntry')).toHaveLength(1)
})

test('renders a message actions button on each prompt', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First'), createTurn('turn-2', 'Second')],
  }

  expect(findByClass(state, 'ClaudeMessageActionsButton')).toStrictEqual([
    expect.objectContaining({
      ariaExpanded: false,
      ariaHasPopup: 'menu',
      ariaLabel: 'Fork or rewind',
      name: 'messageActions:turn-1',
      title: 'Fork or rewind',
    }),
    expect.objectContaining({ name: 'messageActions:turn-2' }),
  ])
  expect(findByClass(state, 'ClaudeMessageActionsMenu')).toHaveLength(0)
})

const createTurnWithIds = (id: string, prompt: string): ClaudeEntry => ({
  ...createTurn(id, prompt),
  messageId: `${id}-reply`,
  promptId: `${id}-prompt`,
  sessionId: 'session-1',
})

test('renders the message actions menu of a prompt', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurnWithIds('turn-1', 'First'), createTurnWithIds('turn-2', 'Second')],
    messageMenu: { entryId: 'turn-2', selectedIndex: 1 },
  }

  expect(findByClass(state, 'ClaudeMessageActionsMenu')).toStrictEqual([
    expect.objectContaining({
      ariaActivedescendant: 'ClaudeMessageActionsItem-rewind',
      ariaLabel: 'Fork or rewind',
      role: 'menu',
    }),
  ])
  expect(findByClass(state, 'ClaudeMessageActionsButtonActive')).toStrictEqual([
    expect.objectContaining({
      ariaExpanded: true,
      name: 'messageActions:turn-2',
    }),
  ])
  expect(findByClass(state, 'ClaudeMessageActionsItem')).toStrictEqual([
    expect.objectContaining({
      ariaDisabled: false,
      name: 'messageAction:fork:turn-2',
      role: 'menuitem',
    }),
    expect.objectContaining({
      ariaDisabled: false,
      className: 'ClaudeMenuItem ClaudeMessageActionsItem ClaudeMenuItemSelected ClaudeMessageActionsItemSelected',
      name: 'messageAction:rewind:turn-2',
    }),
    expect.objectContaining({
      ariaDisabled: false,
      name: 'messageAction:forkAndRewind:turn-2',
    }),
  ])
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Fork session from here', 'Rewind code to here', 'Fork session and rewind code']))
})

test('separates forking from rewinding in the message actions menu', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurnWithIds('turn-1', 'First'), createTurnWithIds('turn-2', 'Second')],
    messageMenu: { entryId: 'turn-2', selectedIndex: -1 },
  }

  const menu = findByClass(state, 'ClaudeMessageActionsMenu')[0] as Readonly<{ childCount: number }>
  expect(menu.childCount).toBe(4)
  expect(findByClass(state, 'ClaudeMessageActionsSeparator')).toStrictEqual([expect.objectContaining({ role: 'separator' })])
  expect(findByClass(state, 'ClaudeMessageActionsItem').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'messageAction:fork:turn-2',
    'messageAction:rewind:turn-2',
    'messageAction:forkAndRewind:turn-2',
  ])
})

test('highlights no message action when the menu opens', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurnWithIds('turn-1', 'First'), createTurnWithIds('turn-2', 'Second')],
    messageMenu: { entryId: 'turn-2', selectedIndex: -1 },
  }

  expect(findByClass(state, 'ClaudeMessageActionsItemSelected')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeMessageActionsMenu')).toStrictEqual([expect.objectContaining({ ariaActivedescendant: '' })])
})

test('disables message actions without the ids from the Claude CLI or while running', () => {
  const saved: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First'), createTurn('turn-2', 'Second')],
    messageMenu: { entryId: 'turn-2', selectedIndex: 0 },
  }
  expect(findByClass(saved, 'ClaudeMessageActionsItemDisabled').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'messageAction:fork:turn-2',
    'messageAction:rewind:turn-2',
    'messageAction:forkAndRewind:turn-2',
  ])

  const running: ClaudeViewState = {
    ...createInitialState(),
    activeRunId: 'turn-2',
    entries: [createTurnWithIds('turn-1', 'First'), createTurnWithIds('turn-2', 'Second')],
    messageMenu: { entryId: 'turn-1', selectedIndex: 0 },
  }
  expect(findByClass(running, 'ClaudeMessageActionsItemDisabled')).toHaveLength(3)
})

test('renders the / menu with its sections while the prompt is a slash', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: '/' }

  expect(findByClass(state, 'ClaudeSlashMenu')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(
    expect.arrayContaining([
      'Context',
      'Attach file',
      'Mention file from this project',
      'Session',
      'Rewind',
      'Clear session',
      'Model',
      'Switch model',
      'Modes',
      'Account',
      'Support',
    ]),
  )
  expect(findByClass(state, 'ClaudeSlashItemSelected')).toHaveLength(1)
})

test('separates the sections of the / menu with a line, like in the Claude Code VS Code extension', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: '/' }
  const nodes = render(state)
  const classNames = nodes.map((node) => node.className)
  const menuIndex = classNames.indexOf('ClaudeMenu ClaudeSlashMenu')
  const headersAfterSeparators = classNames.filter((_className, index) => index > 0 && classNames[index - 1] === 'ClaudeSlashSeparator')

  expect(findByClass(state, 'ClaudeSlashSection')).toHaveLength(7)
  expect(findByClass(state, 'ClaudeSlashSeparator')).toStrictEqual(Array.from({ length: 6 }, () => expect.objectContaining({ role: 'separator' })))
  // The first section has no line above it, and every line is followed by the
  // header of the next section.
  expect(classNames[menuIndex + 1]).toBe('ClaudeSlashSection')
  expect(headersAfterSeparators).toHaveLength(6)
  expect(new Set(headersAfterSeparators)).toStrictEqual(new Set(['ClaudeSlashSection']))
})

test('shows a flat list without section headers while a query is typed', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: '/rewind' }

  expect(findByClass(state, 'ClaudeSlashSection')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeSlashSeparator')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Rewind', 'Code and conversation']))
  expect(getTexts(state)).not.toContain('Context')
})

test('shows the sections of the / menu for a bare slash', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: '/' }

  // Without commands of the CLI, the Slash commands section is not shown.
  expect(findByClass(state, 'ClaudeSlashSection')).toHaveLength(7)
  expect(findByClass(state, 'ClaudeSlashSeparator')).toHaveLength(6)
})

test('renders the / menu only for a prompt that matches a command', () => {
  expect(findByClass({ ...createInitialState(), prompt: 'Explain /tmp' }, 'ClaudeSlashMenu')).toHaveLength(0)
  expect(
    findByClass(
      {
        ...createInitialState(),
        prompt: '/',
        slashMenu: { dismissedPrompt: '/', openedByButton: false, selectedIndex: 0 },
      },
      'ClaudeSlashMenu',
    ),
  ).toHaveLength(0)
})

test('renders no date lines when claude.showMessageTimestamps is off', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      {
        ...createTurn('turn-1', 'First'),
        createdAt: new Date(2026, 11, 10, 9, 0).getTime(),
      },
    ],
  }
  expect(findByClass(state, 'ClaudeDateSeparator')).toHaveLength(1)

  const hidden: ClaudeViewState = {
    ...state,
    settings: { ...state.settings, showMessageTimestamps: false },
  }
  expect(findByClass(hidden, 'ClaudeDateSeparator')).toHaveLength(0)
  expect(findByClass(hidden, 'ClaudeEntry')).toHaveLength(1)
})

test('unpins prompts when claude.pinPrompt is off', () => {
  const state = createInitialState()
  expect(findByClass(state, 'ClaudeTranscriptUnpinned')).toHaveLength(0)

  const unpinned: ClaudeViewState = {
    ...state,
    settings: { ...state.settings, pinPrompt: false },
  }
  expect(findByClass(unpinned, 'ClaudeTranscript')).toHaveLength(1)
  expect(findByClass(unpinned, 'ClaudeTranscriptUnpinned')).toHaveLength(1)
})

test('hides the login notice when claude.disableLoginPrompt is on', () => {
  const account = {
    authMethod: '',
    error: '',
    installed: true,
    loggedIn: false,
    subscriptionType: '',
  }
  const state: ClaudeViewState = { ...createInitialState(), account }
  expect(getTexts(state)).toContain('Not logged in')

  const hidden: ClaudeViewState = {
    ...state,
    settings: { ...state.settings, disableLoginPrompt: true },
  }
  expect(getTexts(hidden)).not.toContain('Not logged in')
})

const renderMultiEdit = (status: 'done' | 'error', input: string): ClaudeViewState => ({
  ...createInitialState(),
  entries: [
    {
      blocks: [
        {
          id: 'tool-1',
          input,
          name: 'MultiEdit',
          result: status === 'error' ? 'String to replace not found' : 'Applied 2 edits',
          status,
          type: 'tool',
        },
      ],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: '',
      prompt: 'Edit',
      rateLimit: null,
      status: 'completed',
    },
  ],
})

test('renders a successful MultiEdit call as one diff card with a hunk per edit', () => {
  const input = JSON.stringify({
    edits: [
      { new_string: 'const b = 2', old_string: 'const b = 1' },
      { new_string: 'x\ny', old_string: 'a' },
    ],
    file_path: '/src/a.ts',
  })
  const state = renderMultiEdit('done', input)

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeEditAdded')).toHaveLength(3)
  expect(findByClass(state, 'ClaudeEditRemoved')).toHaveLength(2)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['+3 −2', '/src/a.ts', 'const b = 2']))
  expect(getTexts(state)).not.toContain('Applied 2 edits')
})

test('renders a failed MultiEdit call with its error and no diff', () => {
  const state = renderMultiEdit('error', JSON.stringify({ edits: [{ new_string: 'b', old_string: 'a' }] }))

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(0)
  expect(getTexts(state)).toContain('String to replace not found')
})

test('renders a MultiEdit call with empty edits without a diff body', () => {
  const state = renderMultiEdit('done', JSON.stringify({ edits: [], file_path: '/src/a.ts' }))

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDiffCount')).toHaveLength(0)
})

const renderEdit = (
  status: 'done' | 'error' | 'running',
  input: string,
  result = 'The file /src/a.ts has been updated successfully.',
): ClaudeViewState => ({
  ...createInitialState(),
  entries: [
    {
      blocks: [{ id: 'tool-1', input, name: 'Edit', result, status, type: 'tool' }],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: '',
      prompt: 'Edit',
      rateLimit: null,
      status: status === 'running' ? 'running' : 'completed',
    },
  ],
})

test('renders a successful Edit call as a diff card instead of its result text', () => {
  const state = renderEdit('done', JSON.stringify({ file_path: '/src/a.ts', new_string: 'const a = 2', old_string: 'const a = 1' }))

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeEditRemoved')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeEditAdded')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeToolFileLink')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffNote')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Edit', '/src/a.ts', '+1 −1', 'const a = 1', 'const a = 2']))
  expect(getTexts(state)).not.toContain('The file /src/a.ts has been updated successfully.')
})

test('renders an Edit call with replace_all with a note', () => {
  const state = renderEdit('done', JSON.stringify({ file_path: '/src/a.ts', new_string: 'b', old_string: 'a', replace_all: true }))

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffNote')).toHaveLength(1)
  expect(getTexts(state)).toContain('Replaced all occurrences')
})

test('renders a failed Edit call with its error and no diff', () => {
  const state = renderEdit(
    'error',
    JSON.stringify({ file_path: '/src/a.ts', new_string: 'b', old_string: 'a' }),
    'String to replace not found in file.',
  )

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDotFailure')).toHaveLength(1)
  expect(getTexts(state)).toContain('String to replace not found in file.')
})

test('renders an Edit call whose input is still streaming with its file and no diff', () => {
  const state = renderEdit('running', '{"file_path":"/src/a.ts","old_string":"const a', '')

  expect(findByClass(state, 'ClaudeToolCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeToolSummary')).toHaveLength(1)
  expect(getTexts(state)).toContain('/src/a.ts')
})

test('renders an Edit call with a running tool and complete input as a diff', () => {
  const state = renderEdit('running', JSON.stringify({ file_path: '/src/a.ts', new_string: 'b', old_string: 'a' }), '')

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeDiffHunk')).toHaveLength(1)
})

test('renders an Edit call with malformed input as a plain tool card', () => {
  const state = renderEdit('done', JSON.stringify({ file_path: '/src/a.ts' }), 'Done.')

  expect(findByClass(state, 'ClaudeDiffCall')).toHaveLength(0)
  expect(getTexts(state)).toContain('Done.')
})

const renderTodoWrite = (
  input: string,
  status: 'done' | 'error' | 'running' = 'done',
  result = 'Todos have been modified successfully',
): ClaudeViewState => ({
  ...createInitialState(),
  entries: [
    {
      blocks: [{ id: 'tool-1', input, name: 'TodoWrite', result, status, type: 'tool' }],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: '',
      prompt: 'Plan',
      rateLimit: null,
      status: status === 'running' ? 'running' : 'completed',
    },
  ],
})

const todoInput = JSON.stringify({
  todos: [
    { activeForm: 'Reading math.js', content: 'Read math.js', status: 'completed' },
    { activeForm: 'Adding multiply', content: 'Add multiply', status: 'in_progress' },
    { activeForm: 'Adding a test', content: 'Add a test', status: 'pending' },
  ],
})

test('renders a TodoWrite call as a checklist with a counter', () => {
  const state = renderTodoWrite(todoInput)

  expect(findByClass(state, 'ClaudeTodoCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeTodoItem')).toHaveLength(3)
  expect(findByClass(state, 'ClaudeTodoItemCompleted')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeTodoItemInProgress')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeTodoItemPending')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeTodoCheckbox').map((node: Readonly<Record<string, unknown>>) => node.ariaChecked)).toStrictEqual([
    true,
    false,
    false,
  ])
  expect(findByClass(state, 'ClaudeTodoList')[0]).toStrictEqual(expect.objectContaining({ type: VirtualDomElements.Ul }))
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Update todos', '1 of 3 done', 'Read math.js', 'Add multiply', 'Add a test']))
  expect(getTexts(state)).not.toContain('TodoWrite')
  expect(getTexts(state)).not.toContain('Todos have been modified successfully')
})

test('renders a TodoWrite call without completed todos without a counter', () => {
  const state = renderTodoWrite(JSON.stringify({ todos: [{ content: 'Read math.js', status: 'in_progress' }] }))

  expect(findByClass(state, 'ClaudeTodoItem')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeTodoCount')).toHaveLength(0)
})

test('renders a TodoWrite call with empty todos as No todos', () => {
  const state = renderTodoWrite(JSON.stringify({ todos: [] }))

  expect(findByClass(state, 'ClaudeTodoCall')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeTodoList')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeTodoCount')).toHaveLength(0)
  expect(getTexts(state)).toContain('No todos')
})

test('renders a TodoWrite call without todos as a generic tool card', () => {
  const state = renderTodoWrite(JSON.stringify({ items: 'a' }))

  expect(findByClass(state, 'ClaudeTodoCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeToolCall')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Update todos', '1 line']))
  expect(getTexts(state)).not.toContain('Todos have been modified successfully')

  const expanded = { ...state, expandedTools: ['tool-1'] }
  expect(getTexts(expanded)).toStrictEqual(expect.arrayContaining(['Update todos', 'Todos have been modified successfully']))
})

test('renders a TodoWrite call with streaming input as a generic tool card', () => {
  const state = renderTodoWrite('{"todos": [{"content"', 'running', '')

  expect(findByClass(state, 'ClaudeTodoCall')).toHaveLength(0)
  expect(getTexts(state)).toContain('Update todos')
})

test('renders a failed TodoWrite call with its error', () => {
  const state = renderTodoWrite(todoInput, 'error', 'Invalid todos')

  expect(findByClass(state, 'ClaudeTodoCall')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeDotFailure')).toHaveLength(1)
  expect(getTexts(state)).toContain('Invalid todos')
})

test('disables the send button while the prompt is empty or only whitespace', () => {
  for (const prompt of ['', ' '.repeat(3), '\n\t']) {
    const state: ClaudeViewState = { ...createInitialState(), prompt }
    expect(findByClass(state, 'ClaudeSendButton')[0]).toStrictEqual(expect.objectContaining({ ariaDisabled: true, disabled: true, name: 'submit' }))
  }
})

test('enables the send button once the prompt has text', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: ' a ' }
  const [send] = findByClass(state, 'ClaudeSendButton')

  expect(send.disabled).toBeUndefined()
  // An explicit false clears aria-disabled, which the renderer would otherwise keep as "true".
  expect(send).toStrictEqual(expect.objectContaining({ ariaDisabled: false }))
})

test('shows a spinner, the verb and the elapsed time while a turn runs', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    activeRunId: 'turn-1',
    entries: [{ ...createTurn('turn-1', 'Slow'), createdAt: Date.now() - 65_000, status: 'running' }],
    settings: { ...createInitialState().settings, spinnerVerbs: ['Testing'] },
  }

  expect(findByClass(state, 'ClaudeRunStatusRow')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeRunSpinner')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeRunStatus')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeRunElapsed')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Testing…', '1m 5s']))
  expect(getTexts(state)).not.toContain('Running…')
})

const pendingQuestion = {
  questions: [{ header: '', multiSelect: false, options: [{ description: '', label: 'Yes' }], question: 'Continue?' }],
  requestId: 'request-1',
  toolUseId: 'tool-1',
}

const createWaitingState = (submitting = false): ClaudeViewState => {
  const state = createInitialState()
  return {
    ...state,
    activeRunId: 'turn-1',
    entries: [
      {
        ...createTurn('turn-1', 'Ask'),
        blocks: [
          { id: 'tool-1', input: '{}', name: 'AskUserQuestion', result: '', status: 'running', type: 'tool' },
          { id: 'tool-2', input: '{}', name: 'Read', result: '', status: 'running', type: 'tool' },
        ],
        createdAt: Date.now() - 65_000,
        status: 'running',
      },
    ],
    question: { ...createQuestionForm('turn-1', pendingQuestion), submitting },
  }
}

test('shows a pending ring and no spinner or timer while a turn waits for the user', () => {
  const state = createWaitingState()
  const tools = findByClass(state, 'ClaudeToolCall')

  expect(tools).toHaveLength(2)
  expect(String(tools[0].className).split(' ')).toContain('ClaudeDotPending')
  expect(String(tools[0].className).split(' ')).not.toContain('ClaudeDotProgress')
  // Another running tool of the turn keeps its blinking dot.
  expect(String(tools[1].className).split(' ')).toContain('ClaudeDotProgress')
  expect(findByClass(state, 'ClaudeRunStatusRow')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeRunSpinner')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeRunElapsed')).toHaveLength(0)
})

test('shows the spinner again while the answer is being sent', () => {
  const state = createWaitingState(true)
  const tools = findByClass(state, 'ClaudeToolCall')

  expect(String(tools[0].className).split(' ')).toContain('ClaudeDotProgress')
  expect(findByClass(state, 'ClaudeDotPending')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeRunStatusRow')).toHaveLength(1)
})

test('shows a pending ring on an Edit that waits for its permission', () => {
  const base = createWaitingState()
  const input = JSON.stringify({ file_path: '/test/math.js', new_string: 'b', old_string: 'a' })
  const state: ClaudeViewState = {
    ...base,
    entries: [{ ...base.entries[0], blocks: [{ id: 'tool-3', input, name: 'Edit', result: '', status: 'running', type: 'tool' }] }],
    permission: createPermissionCard('turn-1', {
      description: '',
      filePath: '/test/math.js',
      input: { file_path: '/test/math.js', new_string: 'b', old_string: 'a' },
      requestId: 'request-2',
      suggestions: [],
      toolName: 'Edit',
      toolUseId: 'tool-3',
    }),
    question: null,
  }

  expect(findByClass(state, 'ClaudeDotPending')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeRunStatusRow')).toHaveLength(0)
})

test('shows no label after a successful turn and keeps the labels of stopped and failed turns', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First'), { ...createTurn('turn-2', 'Second'), status: 'failed' }],
  }

  expect(findByClass(state, 'ClaudeRunStatus')).toHaveLength(2)
  expect(findByClass(state, 'ClaudeRunStatusRow')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeRunSpinner')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeRunElapsed')).toHaveLength(0)
  expect(getTexts(state)).toContain('Failed')
  expect(getTexts(state)).not.toContain('Done')
})

// A local time, so the test passes in every time zone.
const decTenFifteenThirtyEight = new Date(2026, 11, 10, 15, 38).getTime()

test('renders the time of a prompt and of its answer when claude.showMessageTimestamps is on', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [{ ...createTurn('turn-1', 'First'), createdAt: decTenFifteenThirtyEight }],
  }
  // The time is in the response footer, under the answer, not under the prompt.
  expect(findByClass(state, 'ClaudeMessageTimePrompt')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeMessageTimeAnswer')).toHaveLength(1)

  const hidden: ClaudeViewState = {
    ...state,
    settings: { ...state.settings, showMessageTimestamps: false },
  }
  expect(findByClass(hidden, 'ClaudeMessageTime')).toHaveLength(0)
})

test('renders no time for an entry without a valid time', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First'), { ...createTurn('turn-2', 'Second'), createdAt: NaN }],
  }
  expect(findByClass(state, 'ClaudeMessageTime')).toHaveLength(0)
  expect(getTexts(state).some((text) => text.includes('Invalid'))).toBe(false)
})

test('renders no time while the answer is still running, the footer appears once it finished', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [{ ...createTurn('turn-1', 'First'), createdAt: decTenFifteenThirtyEight, status: 'running' }],
  }
  expect(findByClass(state, 'ClaudeMessageTime')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeResponseFooter')).toHaveLength(0)
})

test('renders plain answer text without the timeline bullet class', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First')],
  }
  const texts = findByClass(state, 'ClaudeAssistantText')
  expect(texts.length).toBeGreaterThan(0)
  for (const text of texts) {
    expect(text.className).toBe('ClaudeAssistantText')
  }
  expect(findByClass(state, 'ClaudeTimelineItem')).toHaveLength(0)
})

test('renders a copy button under a finished answer, also when it failed or was stopped', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [
      createTurn('turn-1', 'First'),
      { ...createTurn('turn-2', 'Second'), status: 'failed' },
      { ...createTurn('turn-3', 'Third'), status: 'stopped' },
    ],
  }
  const buttons = findByClass(state, 'ClaudeCopyResponseButton')
  expect(buttons.map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'copyResponse:turn-1',
    'copyResponse:turn-2',
    'copyResponse:turn-3',
  ])
  expect(buttons[0]).toStrictEqual(
    expect.objectContaining({ ariaLabel: 'Copy response', onClick: 'handleClick', title: 'Copy response', type: VirtualDomElements.Button }),
  )
  expect(findByClass(state, 'ClaudeResponseActions')[0]).toStrictEqual(expect.objectContaining({ role: 'toolbar' }))
})

test('renders no copy button while the answer is running', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [createTurn('turn-1', 'First'), { ...createTurn('turn-2', 'Second'), status: 'running' }],
  }
  expect(findByClass(state, 'ClaudeCopyResponseButton').map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'copyResponse:turn-1',
  ])
})

test('renders no copy button for an answer without text', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [{ ...createTurn('turn-1', 'First'), blocks: [], createdAt: NaN, status: 'failed' }],
  }
  expect(findByClass(state, 'ClaudeCopyResponseButton')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeResponseFooter')).toHaveLength(0)
})

test('renders the copy button and the time of the answer in one row', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [{ ...createTurn('turn-1', 'First'), createdAt: decTenFifteenThirtyEight }],
  }
  const nodes = render(state)
  const footerIndex = nodes.findIndex((node) => node.className === 'ClaudeResponseFooter')
  expect(nodes[footerIndex]).toStrictEqual(expect.objectContaining({ childCount: 2 }))
  expect(nodes[footerIndex + 1]).toStrictEqual(expect.objectContaining({ className: 'ClaudeResponseActions' }))
  expect(
    nodes.slice(footerIndex).find((node) => typeof node.className === 'string' && node.className.includes('ClaudeMessageTimeAnswer')),
  ).toBeDefined()
})

const getTextAfterClass = (state: Readonly<ClaudeViewState>, className: string): unknown => {
  const nodes = render(state, 0)
  const index = nodes.findIndex((node) => node.className === className)
  return index === -1 ? undefined : (nodes[index + 1] as { readonly text?: unknown }).text
}

const createChangedLinesState = (input: Readonly<Record<string, unknown>>): ClaudeViewState => ({
  ...createInitialState(),
  entries: [
    {
      blocks: [{ id: 'tool-1', input: JSON.stringify(input), name: 'Edit', result: 'ok', status: 'done', type: 'tool' }],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: '',
      prompt: 'Edit',
      rateLimit: null,
      status: 'completed',
    } as unknown as ClaudeEntry,
  ],
})

test('shows the changed lines before the header buttons when the chat has edits', () => {
  const state = createChangedLinesState({ file_path: '/src/a.ts', new_string: 'b\nc', old_string: 'a' })
  const [pill] = findByClass(state, 'ClaudeChangedLines')

  expect(pill).toStrictEqual(expect.objectContaining({ ariaLabel: expect.stringContaining('Review changes: 1 file, 2 lines added') }))
  expect(getTextAfterClass(state, 'ClaudeChangedLinesAdded')).toBe('+2')
  expect(getTextAfterClass(state, 'ClaudeChangedLinesRemoved')).toBe('-1')
  expect(findByClass(state, 'ClaudeHeaderActions')[0]).toStrictEqual(expect.objectContaining({ childCount: 4 }))
})

test('hides the changed lines without edits', () => {
  expect(findByClass(createInitialState(), 'ClaudeChangedLines')).toHaveLength(0)
  expect(findByClass(createChangedLinesState({ file_path: '/src/a.ts', new_string: 'a', old_string: 'a' }), 'ClaudeChangedLines')).toHaveLength(0)
})

test('renders the archived sessions as a folded group that expands on click', () => {
  const now = Date.now()
  const history = [historyChat('recent', 'Recent chat', now - 2 * 60_000), historyChat('old', 'Old chat', now - 40 * 86_400_000)]
  const folded = { ...createInitialState(), history, historyVisible: true }

  expect(findByClass(folded, 'ClaudeHistorySectionToggle')).toStrictEqual([
    expect.objectContaining({
      ariaExpanded: false,
      ariaLabel: 'Archived sessions · 1',
      name: 'toggleArchivedSessions',
      onClick: 'handleClick',
    }),
  ])
  expect(getTexts(folded)).toContain('Archived sessions · 1')
  expect(getTexts(folded)).not.toContain('Old chat')
  expect(findByClass(folded, 'ClaudeHistoryItem').map((item: Readonly<Record<string, unknown>>) => item.name)).toStrictEqual([
    'history:current',
    'history:recent',
  ])

  const expanded = { ...folded, archivedSessionsExpanded: true }
  expect(findByClass(expanded, 'ClaudeHistorySectionToggle')[0]).toStrictEqual(expect.objectContaining({ ariaExpanded: true }))
  expect(getTexts(expanded)).toContain('Old chat')
  expect(findByClass(expanded, 'ClaudeHistoryItem').map((item: Readonly<Record<string, unknown>>) => item.name)).toStrictEqual([
    'history:current',
    'history:recent',
    'history:old',
  ])

  const archivingOff = { ...folded, settings: { ...folded.settings, archiveInactiveSessions: false } }
  expect(findByClass(archivingOff, 'ClaudeHistorySectionToggle')).toHaveLength(0)
  expect(findByClass(archivingOff, 'ClaudeHistoryItem')).toHaveLength(3)
})

// The class names of the direct children of the node at index, see render.
const getChildClassNames = (nodes: readonly Readonly<Record<string, unknown>>[], parentIndex: number): string[] => {
  const names: string[] = []
  let index = parentIndex + 1
  for (let child = 0; child < (nodes[parentIndex].childCount as number); child++) {
    names.push(String(nodes[index].className))
    let pending = nodes[index].childCount as number
    index++
    while (pending > 0) {
      pending += (nodes[index].childCount as number) - 1
      index++
    }
  }
  return names
}

const getComposerChildren = (state: Readonly<ClaudeViewState>): string[] => {
  const nodes = render(state)
  const composerIndex = nodes.findIndex((node) => String(node.className).startsWith('ClaudeComposer '))
  return getChildClassNames(nodes, composerIndex)
}

test('renders no layer of the menus while no menu is open', () => {
  expect(findByClass(createInitialState(), 'ClaudeComposerPopup')).toHaveLength(0)
  expect(getComposerChildren(createInitialState())).toStrictEqual(['ClaudeSlot', 'ClaudeInputBox', 'ClaudeComposerFooter'])
})

// The open menus hide the tooltips of the composer buttons, see
// ClaudeComposerFooterTooltipsHidden. The @ picker is no such menu.
const footerWithHiddenTooltips = 'ClaudeComposerFooter ClaudeComposerFooterTooltipsHidden'

test.each([
  ['/ menu', { prompt: '/' }, 'ClaudeMenu ClaudeSlashMenu', footerWithHiddenTooltips],
  ['@ picker', { mentionFiles: ['src/a.ts'], prompt: '@' }, 'ClaudeMenu ClaudeMentionMenu', 'ClaudeComposerFooter'],
  ['+ menu', { addMenu: { selectedIndex: 0, visible: true } }, 'ClaudeMenu ClaudeAddMenu', footerWithHiddenTooltips],
  ['Mode menu', { permissionMenu: { selectedIndex: 0, visible: true } }, 'ClaudeMenu ClaudePermissionMenu', footerWithHiddenTooltips],
  ['Model menu', { modelMenu: { selectedIndex: 0, visible: true } }, 'ClaudeMenu ClaudeModelMenu', footerWithHiddenTooltips],
] as const)(
  'renders the %s in the layer of the menus after the footer, so that the prompt keeps its position',
  (_label, change, menuClass, footerClass) => {
    const state: ClaudeViewState = { ...createInitialState(), ...(change as Partial<ClaudeViewState>) }
    const nodes = render(state)
    const popupIndex = nodes.findIndex((node) => node.className === 'ClaudeComposerPopup')

    // The prompt and the footer keep their positions in the composer, after the
    // slot of its attachments; the layer follows them.
    expect(getComposerChildren(state)).toStrictEqual(['ClaudeSlot', 'ClaudeInputBox', footerClass, 'ClaudeComposerPopup'])
    expect(getChildClassNames(nodes, popupIndex)).toStrictEqual([menuClass])
  },
)

type ToolFixtureStatus = 'done' | 'error' | 'running'

const renderTool = (name: string, input: string, status: ToolFixtureStatus, result = ''): ClaudeViewState => ({
  ...createInitialState(),
  entries: [
    {
      blocks: [{ id: 'tool-1', input, name, result, status, type: 'tool' }],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: 'run-1',
      output: '',
      prompt: name,
      rateLimit: null,
      status: status === 'running' ? 'running' : 'completed',
    },
  ],
})

test('renders a successful WebFetch call with its full URL as a link and says that it was fetched, without the summary', () => {
  const state = renderTool(
    'WebFetch',
    JSON.stringify({ prompt: 'Summarize', url: 'https://example.com/docs/getting-started' }),
    'done',
    'The page describes the getting started guide.',
  )

  expect(findByClass(state, 'ClaudeToolFileLink')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeToolFetched')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeToolResult')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Web fetch', 'https://example.com/docs/getting-started', 'Fetched']))
  expect(getTexts(state)).not.toContain('The page describes the getting started guide.')
})

test('renders a failed WebFetch call with the Failed badge and its error text', () => {
  const state = renderTool('WebFetch', JSON.stringify({ url: 'https://example.com/missing' }), 'error', 'Request failed with status 404')

  expect(findByClass(state, 'ClaudeToolBadge')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeToolFetched')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Failed', 'https://example.com/missing', 'Request failed with status 404']))
})

test('renders a WebFetch call that is still running with its URL and without Fetched', () => {
  const state = renderTool('WebFetch', JSON.stringify({ url: 'https://example.com/' }), 'running')

  expect(findByClass(state, 'ClaudeToolFileLink')).toHaveLength(1)
  expect(findByClass(state, 'ClaudeToolFetched')).toHaveLength(0)
})

test('renders a WebFetch URL that is not a web link as text', () => {
  const state = renderTool('WebFetch', JSON.stringify({ url: 'javascript:alert(1)' }), 'done')

  expect(findByClass(state, 'ClaudeToolFileLink')).toHaveLength(0)
  expect(getTexts(state)).toContain('javascript:alert(1)')
})

test('renders a successful WebSearch call with its query and one link per result, without the raw result text', () => {
  const result =
    'Web search results for query: "lvce editor"\n\nLinks: [{"title":"Lvce","url":"https://lvce.example/"},{"title":"Docs","url":"https://lvce.example/docs"},{"title":"Blog","url":"https://lvce.example/blog"}]'
  const state = renderTool('WebSearch', JSON.stringify({ query: 'lvce editor' }), 'done', result)

  expect(findByClass(state, 'ClaudeWebSearchLink')).toHaveLength(3)
  expect(findByClass(state, 'ClaudeWebSearchEmpty')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeToolResult')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Web search', 'lvce editor', 'Lvce', 'Docs', 'Blog']))
  expect(getTexts(state).some((text) => text.includes('Links:') || text.includes('Web search results for query'))).toBe(false)
})

test('renders a successful WebSearch call without results as No results', () => {
  const state = renderTool('WebSearch', JSON.stringify({ query: 'nothing' }), 'done', 'Web search results for query: "nothing"\n\nNo links found.')

  expect(findByClass(state, 'ClaudeWebSearchLink')).toHaveLength(0)
  expect(findByClass(state, 'ClaudeWebSearchEmpty')).toHaveLength(1)
  expect(getTexts(state)).toContain('No results')
})

test('keeps the error text of a failed WebSearch call', () => {
  const state = renderTool('WebSearch', JSON.stringify({ query: 'broken' }), 'error', 'Search is unavailable')

  expect(findByClass(state, 'ClaudeWebSearchResult')).toHaveLength(0)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Failed', 'Search is unavailable']))
})

const footnoteTurn = (id: string): ClaudeEntry => ({
  ...createTurn(id, 'Why?'),
  blocks: [{ text: ['Because[^1].', '', '[^1]: The reason.'].join('\n'), type: 'text' }],
})

test('gives the footnotes of each answer their own ids, so that two [^1] notes do not clash', () => {
  const state: ClaudeViewState = {
    ...createInitialState(),
    entries: [footnoteTurn('turn-1'), footnoteTurn('turn-2')],
  }

  const references = findByClass(state, 'ClaudeFootnoteLink')
  expect(references.map((node: Readonly<Record<string, unknown>>) => [node.id, node.name])).toStrictEqual([
    ['ClaudeFootnote-turn-1-0-ref-1', 'footnote:ClaudeFootnote-turn-1-0-note-1'],
    ['ClaudeFootnote-turn-2-0-ref-1', 'footnote:ClaudeFootnote-turn-2-0-note-1'],
  ])
  const backLinks = findByClass(state, 'ClaudeFootnoteBackLink')
  expect(backLinks.map((node: Readonly<Record<string, unknown>>) => node.name)).toStrictEqual([
    'footnote:ClaudeFootnote-turn-1-0-ref-1',
    'footnote:ClaudeFootnote-turn-2-0-ref-1',
  ])
})

test('draws the accepted @ mentions of the prompt as tokens in a layer after the prompt field', () => {
  const state: ClaudeViewState = { ...createInitialState(), prompt: 'Explain @math.js now', promptMentions: [{ end: 16, start: 8 }] }
  const nodes = render(state)
  const boxIndex = nodes.findIndex((node) => node.className === 'ClaudeInputBox')
  const layerIndex = nodes.findIndex((node) => node.className === 'ClaudeInputMentions')

  // The prompt field stays the first child of its box, so that it keeps its
  // position and focus when the layer comes and goes.
  expect(getChildClassNames(nodes, boxIndex)).toStrictEqual(['ClaudeInput', 'ClaudeInputMentions'])
  expect(nodes[layerIndex]).toStrictEqual(expect.objectContaining({ ariaHidden: true, childCount: 3 }))
  expect(findByClass(state, 'ClaudeMentionToken')).toHaveLength(1)
  expect(getTexts(state)).toStrictEqual(expect.arrayContaining(['Explain ', '@math.js', ' now']))
})

test('renders no layer of mention tokens without a valid mention', () => {
  expect(findByClass(createInitialState(), 'ClaudeInputMentions')).toHaveLength(0)
  // A stale range that no longer covers a mention is not drawn.
  const stale: ClaudeViewState = { ...createInitialState(), prompt: 'Explain', promptMentions: [{ end: 16, start: 8 }] }
  expect(findByClass(stale, 'ClaudeInputMentions')).toHaveLength(0)
})
