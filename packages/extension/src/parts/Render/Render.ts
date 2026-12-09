/* eslint-disable unicorn/max-nested-calls */
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type {
  CodexThread,
  CodexTurn,
  ThreadItem,
} from '../CodexTypes/CodexTypes.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { renderComposer } from '../RenderComposer/RenderComposer.ts'
import {
  renderRecentChats,
  renderRecentChatsButton,
} from '../RenderRecentChats/RenderRecentChats.ts'
import { getDisplayStatus, isActive } from '../Status/Status.ts'
import {
  button,
  div,
  element,
  flatten,
  heading,
  input,
  paragraph,
  span,
  textArea,
  textNode,
  type TreeNode,
} from '../VirtualDom/VirtualDom.ts'

const upperCaseLetterRegex = /([A-Z])/g

export type { CodexViewState } from '../ViewState/ViewState.ts'

export const collapsedSessionCount = 6

const getTitle = (thread: Readonly<CodexThread>): string =>
  thread.name || thread.preview || 'Untitled session'

const formatTime = (value: number): string => {
  if (!value) {
    return ''
  }
  return new Date(value * 1000).toLocaleString()
}

const renderStatus = (thread: Readonly<CodexThread>): TreeNode => {
  const status = getDisplayStatus(thread.status)
  return element(
    VirtualDomElements.Span,
    `CodexStatus CodexStatus${status.className}`,
    [textNode(status.label)],
    {
      ariaLabel: status.label,
      name: `status:${thread.id}`,
      role: 'status',
      title: status.label,
    },
  )
}

const renderSession = (
  thread: Readonly<CodexThread>,
  stopping: boolean,
): TreeNode =>
  div('CodexSession', [
    element(
      VirtualDomElements.Button,
      'CodexSessionOpen',
      [
        div('CodexSessionTop', [
          heading(3, 'CodexSessionTitle', getTitle(thread)),
          renderStatus(thread),
        ]),
        paragraph('CodexSessionCwd', thread.cwd),
        span('CodexSessionTime', formatTime(thread.updatedAt)),
      ],
      {
        name: `session:${thread.id}`,
        onClick: 'handleClick',
        title: `${getTitle(thread)} — ${thread.cwd}`,
      },
    ),
    ...(isActive(thread.status)
      ? [
          button(
            `stop:${thread.id}`,
            stopping ? 'Stopping…' : 'Stop',
            'CodexButton CodexButtonDanger CodexSessionStop',
          ),
        ]
      : []),
  ])

const renderHeader = (title: string, actions: readonly TreeNode[]): TreeNode =>
  element(VirtualDomElements.Header, 'CodexHeader', [
    heading(2, 'CodexTitle', title),
    div('CodexHeaderActions', actions),
  ])

const iconButton = (
  name: string,
  label: string,
  iconClassName: string,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    `CodexIconButton ${iconClassName}`,
    [span('CodexVisuallyHidden', label)],
    { ariaLabel: label, name, onClick: 'handleClick', title: label },
  )

/**
The detail header is a single line: a back icon, the title truncated with an
ellipsis (the full title and working directory are in the tooltip), and the
status and stop controls.
*/
const renderDetailHeader = (
  state: Readonly<CodexViewState>,
  thread: Readonly<CodexThread>,
): TreeNode => {
  const title = getTitle(thread)
  return element(VirtualDomElements.Header, 'CodexHeader CodexDetailHeader', [
    iconButton('back', 'Back', 'CodexBackButton'),
    element(
      VirtualDomElements.H2,
      'CodexTitle CodexDetailTitle',
      [textNode(title)],
      { title: `${title} — ${thread.cwd}` },
    ),
    div('CodexHeaderActions', [
      renderRecentChatsButton(state),
      renderStatus(thread),
      ...(isActive(thread.status)
        ? [
            button(
              `stop:${thread.id}`,
              state.stoppingThreadId ? 'Stopping…' : 'Stop',
              'CodexButton CodexButtonDanger CodexDetailStop',
            ),
          ]
        : []),
    ]),
  ])
}

const getTurnStatusLabel = (status: string): string =>
  status === 'inProgress' ? 'In progress' : status

const renderLoading = (): TreeNode =>
  div(
    'CodexLoading',
    [
      div('CodexSpinner', []),
      paragraph('CodexLoadingLabel', 'Loading sessions…'),
    ],
    { ariaLabel: 'Loading Codex sessions', role: 'status' },
  )

const renderViewAll = (state: Readonly<CodexViewState>): TreeNode[] => {
  const count = state.sessions.length
  if (count <= collapsedSessionCount) {
    return []
  }
  return [
    element(
      VirtualDomElements.Button,
      'CodexViewAll',
      [textNode(state.showAllSessions ? 'Show less' : `View all (${count})`)],
      {
        name: state.showAllSessions ? 'showFewerSessions' : 'viewAllSessions',
        onClick: 'handleClick',
      },
    ),
  ]
}

const getVisibleSessions = (
  state: Readonly<CodexViewState>,
): readonly CodexThread[] =>
  state.showAllSessions
    ? state.sessions
    : state.sessions.slice(0, collapsedSessionCount)

const renderList = (state: Readonly<CodexViewState>): TreeNode => {
  const content =
    state.sessions.length > 0
      ? div('CodexSessionList', [
          ...getVisibleSessions(state).map((thread) =>
            renderSession(thread, state.stoppingThreadId === thread.id),
          ),
          ...renderViewAll(state),
        ])
      : div('CodexEmpty', [
          heading(3, 'CodexEmptyTitle', 'No Codex sessions yet'),
          paragraph(
            'CodexEmptyText',
            'Start a session to ask Codex to work in this workspace.',
          ),
        ])
  return div('CodexRoot', [
    renderHeader('Chats', [
      renderRecentChatsButton(state),
      iconButton('refresh', 'Refresh sessions', 'CodexRefreshButton'),
      iconButton('newSession', 'New session', 'CodexNewSessionButton'),
    ]),
    ...(state.error
      ? [div('CodexError', [paragraph('CodexErrorMessage', state.error)])]
      : []),
    state.loading && state.sessions.length === 0 ? renderLoading() : content,
    ...(!state.loading || state.sessions.length > 0
      ? [renderComposer(state)]
      : []),
    ...renderRecentChats(state),
  ])
}

const renderNewSession = (state: Readonly<CodexViewState>): TreeNode =>
  div('CodexRoot', [
    renderHeader('New Codex session', [
      button('cancelNewSession', 'Cancel', 'CodexButton CodexButtonSecondary'),
    ]),
    div('CodexComposer', [
      element(VirtualDomElements.Label, 'CodexLabel', [
        textNode('Workspace'),
        input('cwd', state.cwd, 'Absolute workspace path'),
      ]),
      element(VirtualDomElements.Label, 'CodexLabel', [
        textNode('What should Codex do?'),
        textArea('prompt', state.prompt, 'Describe a task for Codex'),
      ]),
      ...(state.error ? [paragraph('CodexErrorMessage', state.error)] : []),
      button(
        'startSession',
        state.starting ? 'Starting…' : 'Start session',
        'CodexButton CodexButtonPrimary CodexStartButton',
      ),
    ]),
  ])

const getItemText = (item: Readonly<ThreadItem>): string => {
  const record: Readonly<Record<string, unknown>> = item
  if (item.type === 'userMessage' && Array.isArray(record.content)) {
    return record.content
      .filter(
        (entry): entry is { readonly text: string; readonly type: 'text' } =>
          Boolean(
            entry &&
            typeof entry === 'object' &&
            'type' in entry &&
            entry.type === 'text' &&
            'text' in entry &&
            typeof entry.text === 'string',
          ),
      )
      .map((entry) => entry.text)
      .join('\n')
  }
  if (
    (item.type === 'agentMessage' || item.type === 'plan') &&
    typeof record.text === 'string'
  ) {
    return record.text
  }
  if (item.type === 'commandExecution' && typeof record.command === 'string') {
    return record.command
  }
  return item.type.replaceAll(upperCaseLetterRegex, ' $1').trim()
}

const getItemLabel = (item: Readonly<ThreadItem>): string => {
  switch (item.type) {
    case 'agentMessage':
      return 'Codex'
    case 'commandExecution':
      return 'Command'
    case 'plan':
      return 'Plan'
    case 'userMessage':
      return 'You'
    default:
      return 'Activity'
  }
}

const renderItem = (item: Readonly<ThreadItem>): TreeNode =>
  div(`CodexTranscriptItem CodexTranscriptItem${item.type}`, [
    span('CodexTranscriptLabel', getItemLabel(item)),
    paragraph('CodexTranscriptText', getItemText(item)),
  ])

/**
Completed turns are shown as plain transcript items; only turns that are still
running or did not complete get a small status line.
*/
const renderTurn = (turn: Readonly<CodexTurn>): TreeNode =>
  div('CodexTurn', [
    ...(turn.status === 'completed'
      ? []
      : [
          div('CodexTurnHeader', [
            span('CodexTurnStatus', getTurnStatusLabel(turn.status)),
            span('CodexTurnTime', formatTime(turn.startedAt || 0)),
          ]),
        ]),
    ...turn.items.map(renderItem),
    ...(turn.error?.message
      ? [paragraph('CodexErrorMessage', turn.error.message)]
      : []),
  ])

const renderDetail = (state: Readonly<CodexViewState>): TreeNode => {
  const thread = state.selectedSession
  if (!thread) {
    return renderList(state)
  }
  return div('CodexRoot', [
    renderDetailHeader(state, thread),
    div('CodexDetailMeta CodexVisuallyHidden', [
      paragraph('CodexDetailCwd', thread.cwd),
      span('CodexDetailId', thread.id),
    ]),
    ...(state.error ? [paragraph('CodexErrorMessage', state.error)] : []),
    div(
      'CodexTranscript',
      thread.turns.length > 0
        ? thread.turns.map(renderTurn)
        : [paragraph('CodexEmptyText', 'This session has no turns yet.')],
    ),
    renderComposer(state),
    ...renderRecentChats(state),
  ])
}

export const render = (
  state: Readonly<CodexViewState>,
): ReturnType<typeof flatten> => {
  if (state.mode === 'new') {
    return flatten(renderNewSession(state))
  }
  if (state.mode === 'detail') {
    return flatten(renderDetail(state))
  }
  return flatten(renderList(state))
}
