// cspell:ignore menuitemradio
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type {
  AccountStatus,
  ClaudeEntry,
  OutputBlock,
  RateLimitInfo,
  RunStatus,
  ToolBlock,
} from '../ClaudeTypes/ClaudeTypes.ts'
import {
  addMenuItems,
  addMenuTitle,
  getAddMenuSelectedIndex,
  getFileName,
  type AddMenuItem,
  type AddMenuState,
} from '../Attachments/Attachments.ts'
import {
  getChatHistorySections,
  type ChatHistoryItem,
  type ChatHistorySection,
  type ClaudeChat,
} from '../ChatHistory/ChatHistory.ts'
import { getDateSeparatorLabels } from '../DateSeparator/DateSeparator.ts'
import { renderMarkdown } from '../Markdown/Markdown.ts'
import {
  getAccountLabel,
  getAccountNotice,
  getEntryErrorMessage,
  getUnavailableNotice,
  getUsageWarning,
  type Notice,
} from '../Notices/Notices.ts'
import {
  getCurrentPermissionModeId,
  getPermissionLabel,
  getPermissionMenuItems,
  getPermissionMenuSelectedIndex,
  permissionMenuTitle,
  type PermissionMenuItem,
  type PermissionMenuState,
} from '../PermissionModes/PermissionModes.ts'
import { getPromptCacheStatus } from '../PromptCache/PromptCache.ts'
import {
  getToolResultPreview,
  getToolSummary,
} from '../ToolSummary/ToolSummary.ts'
import {
  div,
  element,
  flatten,
  paragraph,
  span,
  textNode,
  type TreeNode,
} from '../VirtualDom/VirtualDom.ts'
import { getWorkspaceKind } from '../Workspace/Workspace.ts'

export interface ClaudeViewState {
  account: AccountStatus | null
  activeRunId: string
  addMenu: AddMenuState
  // Workspace relative paths attached to the next prompt.
  attachments: readonly string[]
  // Whether the open chat is bookmarked.
  bookmarked: boolean
  // The id of the open chat in the session history, or an empty string for a
  // chat that was not opened from there.
  chatId: string
  // When the latest prompt of the open chat was sent, or 0.
  chatUpdatedAt: number
  cwd: string
  // The usage warning key the user closed; see getUsageWarning.
  dismissedUsageWarning: string
  entries: readonly ClaudeEntry[]
  error: string
  // Previous chats, without the open chat.
  history: readonly ClaudeChat[]
  historyVisible: boolean
  permissionMenu: PermissionMenuState
  // Whether the file picker of the + button is open.
  pickingFile: boolean
  prompt: string
  // When the prompt cache expires in milliseconds, or 0 when it is cold.
  promptCacheExpiresAt: number
  // The last reported prompt cache lifetime in seconds, or 0 when unknown.
  promptCacheTtlSeconds: number
  rateLimit: RateLimitInfo | null
  // The mode chosen in the Modes picker, or an empty string for the CLI default.
  selectedPermissionMode: string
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

const iconButton = (name: string, label: string, className: string): TreeNode =>
  element(
    VirtualDomElements.Button,
    className,
    [span('ClaudeVisuallyHidden', label)],
    { ariaLabel: label, name, onClick: 'handleClick', title: label },
  )

const renderAccount = (account: Readonly<AccountStatus> | null): TreeNode[] => {
  const label = account ? getAccountLabel(account) : ''
  return label ? [span('ClaudeAccount', label)] : []
}

const headerButton = (
  name: string,
  label: string,
  className: string,
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode =>
  element(
    VirtualDomElements.Button,
    `ClaudeHeaderButton ${className}`,
    [span('ClaudeVisuallyHidden', label)],
    {
      ariaLabel: label,
      name,
      onClick: 'handleClick',
      title: label,
      ...properties,
    },
  )

/**
The buttons of the Claude Code VS Code extension header: bookmark, session
history and new chat.
*/
const renderHeaderActions = (state: Readonly<ClaudeViewState>): TreeNode =>
  div(
    'ClaudeHeaderActions',
    [
      headerButton(
        'toggleBookmark',
        state.bookmarked ? 'Remove bookmark' : 'Bookmark chat',
        state.bookmarked
          ? 'ClaudeBookmarkButton ClaudeBookmarkButtonActive'
          : 'ClaudeBookmarkButton',
        { ariaPressed: state.bookmarked },
      ),
      headerButton(
        'toggleHistory',
        'Session history',
        state.historyVisible
          ? 'ClaudeHistoryButton ClaudeHeaderButtonActive'
          : 'ClaudeHistoryButton',
        { ariaExpanded: state.historyVisible, ariaHasPopup: 'menu' },
      ),
      headerButton('newChat', 'New chat', 'ClaudeNewChatButton'),
    ],
    { ariaLabel: 'Chat actions', role: 'toolbar' },
  )

const renderHeader = (state: Readonly<ClaudeViewState>): TreeNode =>
  element(VirtualDomElements.Header, 'ClaudeHeader', [
    element(VirtualDomElements.H2, 'ClaudeTitle', [textNode('Claude Code')]),
    ...renderAccount(state.account),
    renderHeaderActions(state),
  ])

const renderHistoryItem = (item: Readonly<ChatHistoryItem>): TreeNode => {
  const label = item.current ? `${item.title} (current)` : item.title
  return element(
    VirtualDomElements.Button,
    [
      'ClaudeHistoryItem',
      ...(item.current ? ['ClaudeHistoryItemCurrent'] : []),
      ...(item.bookmarked ? ['ClaudeHistoryItemBookmarked'] : []),
    ].join(' '),
    [
      span('ClaudeHistoryItemTitle', item.title),
      ...(item.time ? [span('ClaudeHistoryItemTime', item.time)] : []),
    ],
    {
      ...(item.current && { ariaCurrent: 'true' }),
      name: `history:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitem',
      title: label,
    },
  )
}

const renderHistorySection = (
  section: Readonly<ChatHistorySection>,
): TreeNode =>
  div('ClaudeHistorySection', [
    span('ClaudeHistorySectionTitle', section.title),
    ...section.items.map(renderHistoryItem),
  ])

export const getCurrentChat = (
  state: Readonly<ClaudeViewState>,
): ClaudeChat => ({
  bookmarked: state.bookmarked,
  entries: state.entries,
  id: state.chatId,
  sessionId: state.sessionId,
  updatedAt: state.chatUpdatedAt,
})

/**
The session history menu below the header, like the past conversations of
the Claude Code VS Code extension.
*/
const renderHistory = (
  state: Readonly<ClaudeViewState>,
  now: number,
): TreeNode[] => {
  if (!state.historyVisible) {
    return []
  }
  const sections = getChatHistorySections(
    state.history,
    getCurrentChat(state),
    now,
  )
  return [
    div(
      'ClaudeHistory',
      [
        div('ClaudeHistoryHeader', [
          span('ClaudeHistoryTitle', 'Session history'),
        ]),
        ...(sections.length > 0
          ? sections.map(renderHistorySection)
          : [paragraph('ClaudeHistoryEmpty', 'No previous chats')]),
      ],
      { ariaLabel: 'Session history', role: 'menu' },
    ),
  ]
}

const renderNotice = (notice: Readonly<Notice>): TreeNode =>
  div(
    `ClaudeNotice ClaudeNotice${notice.kind} ClaudeNotice-${notice.id}`,
    [
      element(VirtualDomElements.Strong, 'ClaudeNoticeTitle', [
        textNode(notice.title),
      ]),
      paragraph('ClaudeNoticeMessage', notice.message),
      ...(notice.code
        ? [paragraph('ClaudeNoticeCode', `Error code: ${notice.code}`)]
        : []),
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
    getUnavailableNotice(state.unavailable, state.cwd),
    getAccountNotice(state.account),
  ]
    .filter((notice): notice is Notice => Boolean(notice))
    .map(renderNotice)

const getEmptyText = (cwd: string): string =>
  getWorkspaceKind(cwd) === 'remote'
    ? 'Ask Claude to explain, fix or write code in this workspace. It runs on the remote host through the claude CLI.'
    : 'Ask Claude to explain, fix or write code in this workspace. It runs locally through the claude CLI.'

const renderEmpty = (cwd: string): TreeNode =>
  div('ClaudeEmpty', [
    element(VirtualDomElements.H3, 'ClaudeEmptyTitle', [
      textNode('Claude Code'),
    ]),
    paragraph('ClaudeEmptyText', getEmptyText(cwd)),
  ])

const toolDotClasses: Readonly<Record<ToolBlock['status'], string>> = {
  done: 'ClaudeDotSuccess',
  error: 'ClaudeDotFailure',
  running: 'ClaudeDotProgress',
}

const renderToolCall = (
  block: Readonly<ToolBlock>,
  entryStatus: RunStatus,
): TreeNode => {
  // A tool that never reported a result ended with its run.
  const status =
    entryStatus !== 'running' && block.status === 'running'
      ? 'done'
      : block.status
  const summary = getToolSummary(block.input)
  const result = block.result ? getToolResultPreview(block.result) : ''
  const toolName = element(VirtualDomElements.Strong, 'ClaudeToolName', [
    textNode(block.name),
  ])
  return div(
    `ClaudeTimelineItem ClaudeToolCall ClaudeToolCall${status} ${toolDotClasses[status]}`,
    [
      div('ClaudeToolHeader', [
        toolName,
        ...(summary ? [span('ClaudeToolSummary', summary)] : []),
      ]),
      ...(result
        ? [
            element(VirtualDomElements.Pre, 'ClaudeToolResult', [
              textNode(result),
            ]),
          ]
        : []),
    ],
  )
}

const renderBlock = (
  block: Readonly<OutputBlock>,
  isLast: boolean,
  entryStatus: RunStatus,
): TreeNode => {
  if (block.type === 'tool') {
    return renderToolCall(block, entryStatus)
  }
  const dot = isLast && entryStatus === 'running' ? ' ClaudeDotProgress' : ''
  return div(
    `ClaudeTimelineItem ClaudeAssistantText${dot}`,
    renderMarkdown(block.text),
  )
}

const renderTimeline = (entry: Readonly<ClaudeEntry>): TreeNode[] => {
  if (entry.blocks.length === 0) {
    return []
  }
  return [
    div(
      'ClaudeTimeline',
      entry.blocks.map((block, index) =>
        renderBlock(block, index === entry.blocks.length - 1, entry.status),
      ),
    ),
  ]
}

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

const renderAttachmentLabel = (path: string): TreeNode =>
  element(
    VirtualDomElements.Span,
    'ClaudeAttachmentLabel',
    [textNode(getFileName(path))],
    { title: path },
  )

const renderEntryAttachments = (attachments: readonly string[]): TreeNode[] =>
  attachments.length > 0
    ? [
        div(
          'ClaudeAttachments ClaudeEntryAttachments',
          attachments.map((path) =>
            div('ClaudeAttachment', [renderAttachmentLabel(path)]),
          ),
        ),
      ]
    : []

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
    ...renderEntryAttachments(entry.attachments || []),
    ...renderTimeline(entry),
    span(
      `ClaudeRunStatus ClaudeRunStatus${entry.status}`,
      statusLabels[entry.status],
    ),
    ...renderEntryError(entry, account),
  ])

const renderUsageWarning = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  const warning = getUsageWarning(state.rateLimit)
  if (!warning || warning.key === state.dismissedUsageWarning) {
    return []
  }
  const reset = warning.resetTime ? ` · resets ${warning.resetTime}` : ''
  return [
    div('ClaudeUsageWarning', [
      span('ClaudeUsageWarningText', `${warning.message}${reset}`),
      button('openUpgradePage', 'Get more usage', 'ClaudeUsageWarningAction'),
      button('openUsagePage', 'View usage', 'ClaudeUsageWarningAction'),
      iconButton(
        'dismissUsageWarning',
        'Dismiss usage warning',
        'ClaudeIconButton ClaudeUsageWarningDismiss',
      ),
    ]),
  ]
}

/**
The date between two wavy lines, like in the Claude Code VS Code extension.
*/
const renderDateSeparator = (label: string): TreeNode =>
  div(
    'ClaudeDateSeparator',
    [
      div('ClaudeDateSeparatorLine', []),
      span('ClaudeDateSeparatorLabel', label),
      div('ClaudeDateSeparatorLine', []),
    ],
    { ariaLabel: label, role: 'separator' },
  )

const renderEntries = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  const dateLabels = getDateSeparatorLabels(state.entries)
  return state.entries.flatMap((entry, index) => {
    const label = dateLabels[index]
    const rendered = renderEntry(entry, state.account)
    return label ? [renderDateSeparator(label), rendered] : [rendered]
  })
}

const renderTranscript = (state: Readonly<ClaudeViewState>): TreeNode =>
  div(
    'ClaudeTranscript',
    state.entries.length > 0 ? renderEntries(state) : [renderEmpty(state.cwd)],
  )

const isSeparator = (character: string | undefined): boolean =>
  character === '/' || character === '\\'

const getFolderName = (cwd: string): string => {
  let end = cwd.length
  while (end > 0 && isSeparator(cwd[end - 1])) {
    end--
  }
  const trimmed = cwd.slice(0, end)
  const start = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'))
  return trimmed.slice(start + 1)
}

const renderContextPill = (folder: string, cwd: string): TreeNode => {
  const label = textNode(folder)
  return element(VirtualDomElements.Span, 'ClaudeContextPill', [label], {
    title: cwd,
  })
}

/**
Like the clock in the Claude Code VS Code extension: how long a follow-up
prompt can reuse the cached conversation.
*/
const renderPromptCache = (
  state: Readonly<ClaudeViewState>,
  now: number,
): TreeNode[] => {
  const status = getPromptCacheStatus(state.promptCacheExpiresAt, now)
  if (!status) {
    return []
  }
  return [
    element(
      VirtualDomElements.Span,
      'ClaudePromptCache',
      [textNode(status.label)],
      { title: status.title },
    ),
  ]
}

const getPermissionItemId = (id: string): string => `ClaudePermissionItem-${id}`

const renderPermissionItem = (
  item: Readonly<PermissionMenuItem>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    [
      'ClaudePermissionItem',
      ...(selected ? ['ClaudePermissionItemSelected'] : []),
      ...(item.checked ? ['ClaudePermissionItemChecked'] : []),
    ].join(' '),
    [
      div('ClaudePermissionText', [
        span('ClaudePermissionItemLabel', item.label),
        span('ClaudePermissionItemDescription', item.description),
      ]),
      ...(item.checked ? [span('ClaudePermissionCheck', '✓')] : []),
    ],
    {
      ariaChecked: item.checked,
      id: getPermissionItemId(item.id),
      name: `permission:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitemradio',
      tabIndex: -1,
      title: `${item.label} — ${item.description}`,
    },
  )

/**
The Modes menu of the Claude Code VS Code extension. Arrow keys move the
highlight and Enter chooses it.
*/
const renderPermissionMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!state.permissionMenu.visible) {
    return []
  }
  const selectedIndex = getPermissionMenuSelectedIndex(
    state.permissionMenu.selectedIndex,
  )
  const items = getPermissionMenuItems(state.selectedPermissionMode)
  return [
    div(
      'ClaudePermissionMenu',
      [
        div('ClaudePermissionMenuHeader', [
          span('ClaudePermissionMenuTitle', permissionMenuTitle),
          span('ClaudePermissionMenuHint', '⇧+tab to switch'),
        ]),
        ...items.map((item, index) =>
          renderPermissionItem(item, index === selectedIndex),
        ),
      ],
      {
        ariaActivedescendant: getPermissionItemId(
          items[selectedIndex]?.id || 'manual',
        ),
        ariaLabel: permissionMenuTitle,
        role: 'menu',
        tabIndex: 0,
      },
    ),
  ]
}

const renderPermissionButton = (state: Readonly<ClaudeViewState>): TreeNode => {
  const label = getPermissionLabel(state.selectedPermissionMode)
  const className = [
    'ClaudePermissionButton',
    `ClaudePermissionButton-${getCurrentPermissionModeId(state.selectedPermissionMode)}`,
    ...(state.permissionMenu.visible ? ['ClaudePermissionButtonActive'] : []),
  ].join(' ')
  return element(VirtualDomElements.Button, className, [textNode(label)], {
    ariaExpanded: state.permissionMenu.visible,
    ariaHasPopup: 'menu',
    ariaLabel: `Mode: ${label}`,
    name: 'togglePermissionMenu',
    onClick: 'handleClick',
    title: 'Choose how Claude edits and runs actions',
  })
}

const getAddMenuItemId = (id: string): string => `ClaudeAddMenuItem-${id}`

const renderAddMenuItem = (
  item: Readonly<AddMenuItem>,
  selected: boolean,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected
      ? 'ClaudeAddMenuItem ClaudeAddMenuItemSelected'
      : 'ClaudeAddMenuItem',
    [
      span(`ClaudeAddMenuIcon ClaudeAddMenuIcon-${item.id}`, ''),
      span('ClaudeAddMenuItemLabel', item.label),
    ],
    {
      id: getAddMenuItemId(item.id),
      name: `addMenu:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitem',
      tabIndex: -1,
      title: item.label,
    },
  )

/**
The menu of the + button. Arrow keys move the highlight and Enter chooses it.
*/
const renderAddMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!state.addMenu.visible) {
    return []
  }
  const selectedIndex = getAddMenuSelectedIndex(state.addMenu.selectedIndex)
  return [
    div(
      'ClaudeAddMenu',
      addMenuItems.map((item, index) =>
        renderAddMenuItem(item, index === selectedIndex),
      ),
      {
        ariaActivedescendant: getAddMenuItemId(
          addMenuItems[selectedIndex]?.id || 'attachFile',
        ),
        ariaLabel: addMenuTitle,
        role: 'menu',
        tabIndex: 0,
      },
    ),
  ]
}

const renderAddButton = (state: Readonly<ClaudeViewState>): TreeNode =>
  element(
    VirtualDomElements.Button,
    state.addMenu.visible || state.pickingFile
      ? 'ClaudeAddButton ClaudeAddButtonActive'
      : 'ClaudeAddButton',
    [span('ClaudeVisuallyHidden', addMenuTitle)],
    {
      ariaExpanded: state.addMenu.visible,
      ariaHasPopup: 'menu',
      ariaLabel: addMenuTitle,
      name: 'toggleAddMenu',
      onClick: 'handleClick',
      title: 'Attach or mention files',
    },
  )

const renderComposerAttachments = (
  attachments: readonly string[],
): TreeNode[] =>
  attachments.length > 0
    ? [
        div(
          'ClaudeAttachments ClaudeComposerAttachments',
          attachments.map((path, index) =>
            div('ClaudeAttachment', [
              renderAttachmentLabel(path),
              iconButton(
                `removeAttachment:${index}`,
                `Remove ${getFileName(path)}`,
                'ClaudeAttachmentRemove',
              ),
            ]),
          ),
        ),
      ]
    : []

const renderComposer = (
  state: Readonly<ClaudeViewState>,
  now: number,
): TreeNode => {
  const busy = isBusy(state)
  const stopLabel = state.stopping ? 'Stopping…' : 'Stop'
  const folder = getFolderName(state.cwd)
  return div(busy ? 'ClaudeComposer ClaudeComposerBusy' : 'ClaudeComposer', [
    ...renderComposerAttachments(state.attachments),
    element(VirtualDomElements.TextArea, 'ClaudeInput', [], {
      ariaLabel: 'Prompt for Claude',
      name: 'prompt',
      onInput: 'handleInput',
      placeholder: 'Ask Claude to do something…',
      value: state.prompt,
    }),
    ...(state.error ? [paragraph('ClaudeErrorMessage', state.error)] : []),
    ...renderAddMenu(state),
    ...renderPermissionMenu(state),
    div('ClaudeComposerFooter', [
      renderAddButton(state),
      ...(folder ? [renderContextPill(folder, state.cwd)] : []),
      ...renderPromptCache(state, now),
      renderPermissionButton(state),
      div('ClaudeComposerFooterSpacer', []),
      busy
        ? iconButton('stop', stopLabel, 'ClaudeIconButton ClaudeStopButton')
        : iconButton(
            'submit',
            'Send',
            'ClaudeIconButton ClaudeSendButton ClaudeSubmitButton',
          ),
    ]),
  ])
}

export const render = (
  state: Readonly<ClaudeViewState>,
  now: number = Date.now(),
): ReturnType<typeof flatten> =>
  flatten(
    div('ClaudeRoot', [
      renderHeader(state),
      ...renderHistory(state, now),
      ...renderNotices(state),
      renderTranscript(state),
      ...renderUsageWarning(state),
      renderComposer(state, now),
    ]),
  )
