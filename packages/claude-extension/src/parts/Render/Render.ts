import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type {
  AccountStatus,
  ClaudeEntry,
  RateLimitInfo,
  RunStatus,
} from '../ClaudeTypes/ClaudeTypes.ts'
import {
  getAccountLabel,
  getAccountNotice,
  getEntryErrorMessage,
  getRateLimitNotice,
  getUnavailableNotice,
  type Notice,
} from '../Notices/Notices.ts'
import {
  div,
  element,
  flatten,
  paragraph,
  span,
  textNode,
  type TreeNode,
} from '../VirtualDom/VirtualDom.ts'

export interface ClaudeViewState {
  account: AccountStatus | null
  activeRunId: string
  cwd: string
  entries: readonly ClaudeEntry[]
  error: string
  prompt: string
  rateLimit: RateLimitInfo | null
  sessionId: string
  starting: boolean
  stopping: boolean
  // Why the Claude CLI cannot be used at all, such as a missing node process.
  unavailable: string
}

const statusLabels: Readonly<Record<RunStatus, string>> = {
  completed: 'Done',
  failed: 'Failed',
  running: 'Running…',
  stopped: 'Stopped',
}

export const isBusy = (state: Readonly<ClaudeViewState>): boolean =>
  state.starting || Boolean(state.activeRunId)

const button = (name: string, label: string, className: string): TreeNode =>
  element(VirtualDomElements.Button, className, [textNode(label)], {
    name,
    onClick: 'handleClick',
    title: label,
  })

const renderAccount = (account: Readonly<AccountStatus> | null): TreeNode[] => {
  const label = account ? getAccountLabel(account) : ''
  return label ? [span('ClaudeAccount', label)] : []
}

const renderHeader = (state: Readonly<ClaudeViewState>): TreeNode =>
  element(VirtualDomElements.Header, 'ClaudeHeader', [
    element(VirtualDomElements.H2, 'ClaudeTitle', [textNode('Claude Code')]),
    ...renderAccount(state.account),
    button('newChat', 'New chat', 'ClaudeButton ClaudeButtonSecondary'),
  ])

const renderNotice = (notice: Readonly<Notice>): TreeNode =>
  div(
    `ClaudeNotice ClaudeNotice${notice.kind} ClaudeNotice-${notice.id}`,
    [
      element(VirtualDomElements.Strong, 'ClaudeNoticeTitle', [
        textNode(notice.title),
      ]),
      paragraph('ClaudeNoticeMessage', notice.message),
      ...(notice.action
        ? [
            button(
              notice.action.name,
              notice.action.label,
              'ClaudeButton ClaudeButtonSecondary ClaudeNoticeAction',
            ),
          ]
        : []),
    ],
    { role: 'alert' },
  )

const renderNotices = (state: Readonly<ClaudeViewState>): TreeNode[] =>
  [
    getUnavailableNotice(state.unavailable),
    getAccountNotice(state.account),
    getRateLimitNotice(state.rateLimit),
  ]
    .filter((notice): notice is Notice => Boolean(notice))
    .map(renderNotice)

const renderEmpty = (): TreeNode =>
  div('ClaudeEmpty', [
    element(VirtualDomElements.H3, 'ClaudeEmptyTitle', [
      textNode('Ask Claude Code'),
    ]),
    paragraph(
      'ClaudeEmptyText',
      'Claude runs locally through the claude CLI in this workspace.',
    ),
  ])

const renderEntryError = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
): TreeNode[] => {
  if (!entry.error) {
    return []
  }
  return [
    paragraph('ClaudeErrorMessage', getEntryErrorMessage(entry, account)),
    ...(entry.errorDetail
      ? [paragraph('ClaudeErrorDetail', entry.errorDetail)]
      : []),
  ]
}

const getEntryClassName = (entry: Readonly<ClaudeEntry>): string => {
  const className = `ClaudeEntry ClaudeEntry${entry.status}`
  return entry.errorKind
    ? `${className} ClaudeEntryError-${entry.errorKind}`
    : className
}

const renderEntry = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
): TreeNode =>
  div(getEntryClassName(entry), [
    paragraph('ClaudeUserMessage', entry.prompt),
    element(
      VirtualDomElements.Pre,
      'ClaudeOutput',
      entry.output ? [textNode(entry.output)] : [],
    ),
    span(
      `ClaudeRunStatus ClaudeRunStatus${entry.status}`,
      statusLabels[entry.status],
    ),
    ...renderEntryError(entry, account),
  ])

const renderTranscript = (state: Readonly<ClaudeViewState>): TreeNode =>
  div(
    'ClaudeTranscript',
    state.entries.length > 0
      ? state.entries.map((entry) => renderEntry(entry, state.account))
      : [renderEmpty()],
  )

const renderComposer = (state: Readonly<ClaudeViewState>): TreeNode => {
  const busy = isBusy(state)
  const stopLabel = state.stopping ? 'Stopping…' : 'Stop'
  return div('ClaudeComposer', [
    element(VirtualDomElements.TextArea, 'ClaudeInput', [], {
      ariaLabel: 'Prompt for Claude',
      name: 'prompt',
      onInput: 'handleInput',
      placeholder: 'Ask Claude to do something…',
      value: state.prompt,
    }),
    ...(state.error ? [paragraph('ClaudeErrorMessage', state.error)] : []),
    div('ClaudeComposerFooter', [
      busy
        ? button(
            'stop',
            stopLabel,
            'ClaudeButton ClaudeButtonDanger ClaudeStopButton',
          )
        : button('submit', 'Send', 'ClaudeButton ClaudeSubmitButton'),
    ]),
  ])
}

export const render = (
  state: Readonly<ClaudeViewState>,
): ReturnType<typeof flatten> =>
  flatten(
    div('ClaudeRoot', [
      renderHeader(state),
      ...renderNotices(state),
      renderTranscript(state),
      renderComposer(state),
    ]),
  )
