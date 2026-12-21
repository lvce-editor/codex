// cspell:ignore menuitemradio multiedit ultracode

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import type { ClaudeSettings } from '../ClaudeSettings/ClaudeSettings.ts'
import type {
  AccountStatus,
  ClaudeEntry,
  CliCommand,
  OutputBlock,
  PlanRow,
  RateLimitInfo,
  RunStatus,
  SignInState,
  ToolBlock,
} from '../ClaudeTypes/ClaudeTypes.ts'
import type { ContextDialogState } from '../ContextDialog/ContextDialog.ts'
import type { ExportDialogState } from '../ExportDialog/ExportDialog.ts'
import type { FeedbackDialogState } from '../FeedbackDialog/FeedbackDialog.ts'
import type { NotebookEdit } from '../GetNotebookEdit/GetNotebookEdit.ts'
import type { TranscriptEdgeFade } from '../GetTranscriptEdgeFade/GetTranscriptEdgeFade.ts'
import type { TimelineNode } from '../GroupBlocks/GroupBlocks.ts'
import type { HooksDialogState } from '../HooksDialog/HooksDialog.ts'
import type { CodeBlockCopyName } from '../Markdown/Markdown.ts'
import type { McpDialogState } from '../McpDialog/McpDialog.ts'
import type { MentionMenuState } from '../MentionMenu/MentionMenu.ts'
import type { ForkSource, MessageMenuState } from '../MessageActions/MessageActions.ts'
import type { Notice } from '../Notices/Notices.ts'
import type { OutputStyleMenuState } from '../OutputStyles/OutputStyles.ts'
import type { PermissionCardState } from '../PermissionCard/PermissionCard.ts'
import type { PlanCardState } from '../PlanCard/PlanCard.ts'
import type { PromptMention } from '../PromptMentions/PromptMentions.ts'
import type { PromptNavigation } from '../PromptNavigation/PromptNavigation.ts'
import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import type { QueuedPrompt } from '../QueuedPrompts/QueuedPrompts.ts'
import type { SideQuestion } from '../SideQuestion/SideQuestion.ts'
import type { SlashMenuState } from '../SlashCommands/SlashCommands.ts'
import type { StatusPanelState } from '../StatusPanel/StatusPanel.ts'
import type { UsagePanelState } from '../UsagePanel/UsagePanel.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { addMenuItems, addMenuTitle, type AddMenuState } from '../Attachments/Attachments.ts'
import { button } from '../Button/Button.ts'
import { modelMenuTitle, type ModelMenuState, type ResolvedModels } from '../ClaudeModels/ClaudeModels.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { flatten } from '../Flatten/Flatten.ts'
import { getFootnoteIdPrefix } from '../FootnoteIds/FootnoteIds.ts'
import { formatDuration } from '../FormatDuration/FormatDuration.ts'
import { formatEntryTime } from '../FormatEntryTime/FormatEntryTime.ts'
import { getAccountNotice } from '../GetAccountNotice/GetAccountNotice.ts'
import { getActiveContextFile } from '../GetActiveContextFile/GetActiveContextFile.ts'
import { getAddMenuItemId } from '../GetAddMenuItemId/GetAddMenuItemId.ts'
import { getAddMenuSelectedIndex } from '../GetAddMenuSelectedIndex/GetAddMenuSelectedIndex.ts'
import { getAnswerElementId } from '../GetAnswerElementId/GetAnswerElementId.ts'
import { getBackgroundAgentCount } from '../GetBackgroundAgentCount/GetBackgroundAgentCount.ts'
import { getBashCommand } from '../GetBashCommand/GetBashCommand.ts'
import { getBashCopyText } from '../GetBashCopyText/GetBashCopyText.ts'
import { getChangedLines, getChangedLinesTitle, type ChangedLines } from '../GetChangedLines/GetChangedLines.ts'
import { getFullChatTitle } from '../GetChatTitle/GetChatTitle.ts'
import { getCodeBlockCopyName } from '../GetCodeBlockCopyName/GetCodeBlockCopyName.ts'
import { getCompactKey } from '../GetCompactKey/GetCompactKey.ts'
import { getContentLines } from '../GetContentLines/GetContentLines.ts'
import { getCurrentPermissionModeId } from '../GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'
import { getDateSeparatorLabels } from '../GetDateSeparatorLabels/GetDateSeparatorLabels.ts'
import { getEditDiff } from '../GetEditDiff/GetEditDiff.ts'
import { getEntryClassName } from '../GetEntryClassName/GetEntryClassName.ts'
import { getFolderName } from '../GetFolderName/GetFolderName.ts'
import { defaultHeaderTitle, getHeaderTitle } from '../GetHeaderTitle/GetHeaderTitle.ts'
import { getHistoryItemIds } from '../GetHistoryItemIds/GetHistoryItemIds.ts'
import { historyFilterName } from '../GetHistoryKeyContext/GetHistoryKeyContext.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getModelButtonLabel } from '../GetModelButtonLabel/GetModelButtonLabel.ts'
import { getModelItemId, getModelItemKey } from '../GetModelItemKey/GetModelItemKey.ts'
import { getModelMenuItems } from '../GetModelMenuItems/GetModelMenuItems.ts'
import { getMultiEditDiff, type DiffLine, type MultiEditDiff } from '../GetMultiEditDiff/GetMultiEditDiff.ts'
import { getNotebookEdit } from '../GetNotebookEdit/GetNotebookEdit.ts'
import { getNotebookEditSummary } from '../GetNotebookEditSummary/GetNotebookEditSummary.ts'
import { getOpenAgentTranscriptName } from '../GetOpenAgentTranscriptName/GetOpenAgentTranscriptName.ts'
import { getPartialInputString } from '../GetPartialInputString/GetPartialInputString.ts'
import { getPendingToolIds } from '../GetPendingToolIds/GetPendingToolIds.ts'
import { getPermissionButtonTitle } from '../GetPermissionButtonTitle/GetPermissionButtonTitle.ts'
import { getPermissionItemId } from '../GetPermissionItemId/GetPermissionItemId.ts'
import { getPermissionLabel } from '../GetPermissionLabel/GetPermissionLabel.ts'
import { getPermissionMenuItems } from '../GetPermissionMenuItems/GetPermissionMenuItems.ts'
import { getPermissionMenuSelectedIndex } from '../GetPermissionMenuSelectedIndex/GetPermissionMenuSelectedIndex.ts'
import { getPinnedTodoList } from '../GetPinnedTodoList/GetPinnedTodoList.ts'
import { exitPlanModeToolName } from '../GetPlanRows/GetPlanRows.ts'
import { getPromptCacheStatus } from '../GetPromptCacheStatus/GetPromptCacheStatus.ts'
import { getReadResultSummary } from '../GetReadResultSummary/GetReadResultSummary.ts'
import { getRecentSessions } from '../GetRecentSessions/GetRecentSessions.ts'
import { getRunElapsedLabel } from '../GetRunElapsedLabel/GetRunElapsedLabel.ts'
import { getSpinnerVerb } from '../GetSpinnerVerb/GetSpinnerVerb.ts'
import { getThinkingKey } from '../GetThinkingKey/GetThinkingKey.ts'
import { getTodoList, todoWriteToolName } from '../GetTodoList/GetTodoList.ts'
import { getToolBadge, type ToolBadgeKind } from '../GetToolBadge/GetToolBadge.ts'
import { getToolDisplayName } from '../GetToolDisplayName/GetToolDisplayName.ts'
import { getToolFileTarget } from '../GetToolFileTarget/GetToolFileTarget.ts'
import { getToolPathSummary } from '../GetToolPathSummary/GetToolPathSummary.ts'
import { getToolResultSummary } from '../GetToolResultSummary/GetToolResultSummary.ts'
import { getToolResultTable } from '../GetToolResultTable/GetToolResultTable.ts'
import { getToolSummary } from '../GetToolSummary/GetToolSummary.ts'
import { getTranscriptWidthStyle } from '../GetTranscriptWidthStyle/GetTranscriptWidthStyle.ts'
import { getUnavailableNotice } from '../GetUnavailableNotice/GetUnavailableNotice.ts'
import { getUsageBanner } from '../GetUsageBanner/GetUsageBanner.ts'
import { getVisibleHistorySections } from '../GetVisibleHistorySections/GetVisibleHistorySections.ts'
import { getWebFetchUrl } from '../GetWebFetchUrl/GetWebFetchUrl.ts'
import { getWebSearchLinks } from '../GetWebSearchLinks/GetWebSearchLinks.ts'
import { getWriteContent } from '../GetWriteContent/GetWriteContent.ts'
import { groupBlocks } from '../GroupBlocks/GroupBlocks.ts'
import { hasEntryErrorRow } from '../HasEntryErrorRow/HasEntryErrorRow.ts'
import { headerButton } from '../HeaderButton/HeaderButton.ts'
import { getVisibleBlocks } from '../HiddenTools/HiddenTools.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { composerIconButton, composerTooltip, iconButton } from '../IconButton/IconButton.ts'
import { isComposerTooltipShown } from '../IsComposerTooltipShown/IsComposerTooltipShown.ts'
import { isCurrentPrompt } from '../IsCurrentPrompt/IsCurrentPrompt.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'
import { isPlanFilePath } from '../IsPlanFilePath/IsPlanFilePath.ts'
import { isPromptBlank } from '../IsPromptBlank/IsPromptBlank.ts'
import { isSafeLinkUrl } from '../IsSafeLinkUrl/IsSafeLinkUrl.ts'
import { mergeThinkingBlocks } from '../MergeThinkingBlocks/MergeThinkingBlocks.ts'
import { moveHistorySelection } from '../MoveHistorySelection/MoveHistorySelection.ts'
import { moveModelMenuSelection } from '../MoveModelMenuSelection/MoveModelMenuSelection.ts'
import { numberEditHunk } from '../NumberEditHunk/NumberEditHunk.ts'
import { getFirstShownEntry, showOlderMessagesLabel, showOlderMessagesName } from '../OlderMessages/OlderMessages.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { permissionMenuTitle, type PermissionMenuState } from '../PermissionModes/PermissionModes.ts'
import { renderAccount } from '../RenderAccount/RenderAccount.ts'
import { renderActiveFileChip } from '../RenderActiveFileChip/RenderActiveFileChip.ts'
import { renderAddMenuItem } from '../RenderAddMenuItem/RenderAddMenuItem.ts'
import { renderAgentsPill } from '../RenderAgentsPill/RenderAgentsPill.ts'
import { renderBashBlock } from '../RenderBashBlock/RenderBashBlock.ts'
import { renderBashCopyButton } from '../RenderBashCopyButton/RenderBashCopyButton.ts'
import { renderCompactBoundary } from '../RenderCompactBoundary/RenderCompactBoundary.ts'
import { renderComposerAttachments } from '../RenderComposerAttachments/RenderComposerAttachments.ts'
import { renderContextPill } from '../RenderContextPill/RenderContextPill.ts'
import { renderContextUsageIndicator } from '../RenderContextUsageIndicator/RenderContextUsageIndicator.ts'
import { renderDateSeparator } from '../RenderDateSeparator/RenderDateSeparator.ts'
import { renderDialogs } from '../RenderDialogs/RenderDialogs.ts'
import { renderEffortControl } from '../RenderEffortControl/RenderEffortControl.ts'
import { renderEmpty } from '../RenderEmpty/RenderEmpty.ts'
import { renderEntryAttachments } from '../RenderEntryAttachments/RenderEntryAttachments.ts'
import { renderEntryError } from '../RenderEntryError/RenderEntryError.ts'
import { renderHistorySection } from '../RenderHistorySection/RenderHistorySection.ts'
import { renderMarkdown } from '../RenderMarkdown/RenderMarkdown.ts'
import { renderMentionMenu } from '../RenderMentionMenu/RenderMentionMenu.ts'
import { renderMenuBackdrop } from '../RenderMenuBackdrop/RenderMenuBackdrop.ts'
import { renderModelItem } from '../RenderModelItem/RenderModelItem.ts'
import { renderNotice } from '../RenderNotice/RenderNotice.ts'
import { renderOutputStyleMenu } from '../RenderOutputStyleMenu/RenderOutputStyleMenu.ts'
import { renderPermission } from '../RenderPermission/RenderPermission.ts'
import { renderPermissionIcon } from '../RenderPermissionIcon/RenderPermissionIcon.ts'
import { renderPermissionItem } from '../RenderPermissionItem/RenderPermissionItem.ts'
import { renderPermissionMenuHint } from '../RenderPermissionMenuHint/RenderPermissionMenuHint.ts'
import { renderPinnedTodoList } from '../RenderPinnedTodoList/RenderPinnedTodoList.ts'
import { planLabel, renderPlan } from '../RenderPlan/RenderPlan.ts'
import { renderPromptMentions } from '../RenderPromptMentions/RenderPromptMentions.ts'
import { renderQuestion } from '../RenderQuestion/RenderQuestion.ts'
import { renderResponseBookmarks } from '../RenderResponseBookmarks/RenderResponseBookmarks.ts'
import { renderResponseFooter } from '../RenderResponseFooter/RenderResponseFooter.ts'
import { renderSideQuestion } from '../RenderSideQuestion/RenderSideQuestion.ts'
import { renderSlashButton } from '../RenderSlashButton/RenderSlashButton.ts'
import { renderSlashMenu } from '../RenderSlashMenu/RenderSlashMenu.ts'
import { renderSlot } from '../RenderSlot/RenderSlot.ts'
import { renderThinkingBlock } from '../RenderThinkingBlock/RenderThinkingBlock.ts'
import { renderTodoCard } from '../RenderTodoCard/RenderTodoCard.ts'
import { renderToolResult, renderToolResultTable, getToggleToolResultName, getToolResultKey } from '../RenderToolResult/RenderToolResult.ts'
import { renderUltracodeItem } from '../RenderUltracodeItem/RenderUltracodeItem.ts'
import { renderUnavailable } from '../RenderUnavailable/RenderUnavailable.ts'
import { renderUsageBanner } from '../RenderUsageBanner/RenderUsageBanner.ts'
import { renderUserMessage } from '../RenderUserMessage/RenderUserMessage.ts'
import { renderWritePreview } from '../RenderWritePreview/RenderWritePreview.ts'
import { shouldShowJumpToLatest, shouldShowJumpToLatestDot } from '../ShouldShowJumpToLatest/ShouldShowJumpToLatest.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'
import { truncate } from '../Truncate/Truncate.ts'
import { withPlanRows } from '../WithPlanRows/WithPlanRows.ts'

export interface ClaudeViewState {
  account: AccountStatus | null
  // The workspace relative path of the file in the active editor, or an empty
  // string when no workspace file is open. It is sent with the next prompt,
  // see getActiveContextFile.
  activeFile: string
  // Whether the user dismissed the chip of the active file. A different
  // active file shows its chip again.
  activeFileDismissed: boolean
  activeRunId: string
  // The first and last line of the first selection in the active editor,
  // counted from one, or zero for both when nothing is selected. Their range
  // is sent with the active file, see getActiveContextFile.
  activeSelectionEnd: number
  activeSelectionStart: number
  addMenu: AddMenuState
  // Whether the Archived sessions group of the session history is unfolded.
  archivedSessionsExpanded: boolean
  // Workspace relative paths attached to the next prompt.
  attachments: readonly string[]
  // Whether the open chat is bookmarked.
  bookmarked: boolean
  // The ids of the answers of the open chat in its Bookmarks list.
  bookmarkedResponses: readonly string[]
  // The id of the open chat in the session history, or an empty string for a
  // chat that was not opened from there.
  chatId: string
  // When the latest prompt of the open chat was sent, or 0.
  chatUpdatedAt: number
  // The commands, skills and custom commands of the Claude CLI for the / menu.
  // They are read when the menu opens.
  cliCommands: readonly CliCommand[]
  // The output style that the Claude CLI reported, such as "default", or an empty string before it reports one.
  cliOutputStyle: string
  // The name of the composer button that has the focus, or an empty string.
  // Its tooltip is shown, see isComposerTooltipShown.
  composerButtonFocus: string
  // Whether the prompt has the focus. The keys of the / menu only work then.
  composerFocused: boolean
  // Whether Escape hid the tooltip of the focused composer button. Focusing
  // another button shows tooltips again.
  composerTooltipDismissed: boolean
  // The Context usage dialog of the /context command.
  contextDialog: ContextDialogState
  cwd: string
  // Ids of the entries whose CLI crash banner the user closed. The partial
  // answer of the entry stays.
  dismissedErrors: readonly string[]
  // The usage warning or limit banner key the user closed; see getUsageBanner.
  dismissedUsageWarning: string
  entries: readonly ClaudeEntry[]
  error: string
  // Ids of the Agent tool calls whose subagent activity is shown. They are
  // collapsed by default.
  expandedTools: readonly string[]
  // Ids of the long prompts whose toggle shows all of the prompt. The others
  // are clamped; see isLongPrompt.
  expandedUserMessages: readonly string[]
  // The Feedback dialog of the /feedback and /bug commands.
  exportDialog: ExportDialogState
  feedbackDialog: FeedbackDialogState
  // The index of the first entry that the transcript shows; older entries are
  // behind the Show older messages button, see OlderMessages.
  firstShownEntry: number
  // Where the next prompt continues after a fork; see ForkSource. Unused once
  // the chat has a session of its own.
  forkSource: ForkSource | null
  // Previous chats, without the open chat.
  history: readonly ClaudeChat[]
  // The text that narrows the session history to the sessions whose titles
  // contain it.
  historyFilter: string
  // The index of the highlighted session among the sessions shown. Enter
  // resumes it.
  historySelectedIndex: number
  historyVisible: boolean
  // The Hooks dialog of the /hooks command.
  hooksDialog: HooksDialogState
  // A message about a finished action, such as rewinding code.
  info: string
  // Whether the saved sessions of the Claude CLI are being read.
  loadingSessions: boolean
  // The MCP servers dialog of the /mcp command.
  mcpDialog: McpDialogState
  // The workspace files for the @ mention picker, read when an @ is typed.
  // Undefined until they are read.
  mentionFiles: readonly string[] | undefined
  mentionMenu: MentionMenuState
  messageMenu: MessageMenuState
  // The Model menu, which lists the models, the effort levels and Ultracode.
  modelMenu: ModelMenuState
  // The Output style menu of the / menu.
  outputStyleMenu: OutputStyleMenuState
  // The output styles that the Claude CLI reported, such as "Explanatory".
  outputStyles: readonly string[]
  // The tool call that Claude waits for the permission of, such as an Edit.
  permission: PermissionCardState | null
  permissionMenu: PermissionMenuState
  // Whether the file picker of the + button is open.
  pickingFile: boolean
  // Whether the pinned todos above the composer are collapsed to their header.
  // The choice is kept across turns; see getPinnedTodoList.
  pinnedTodosCollapsed: boolean
  // The plan of the ExitPlanMode tool that Claude waits for the approval of,
  // or null.
  plan: PlanCardState | null
  prompt: string
  // When the prompt cache expires in milliseconds, or 0 when it is cold.
  promptCacheExpiresAt: number
  // The last reported prompt cache lifetime in seconds, or 0 when unknown.
  promptCacheTtlSeconds: number
  // The tooltip of the prompt field while a prompt of the history is shown.
  promptHistoryTitle: string
  // The accepted @ mentions of the prompt, drawn as tokens; see PromptMentions.
  promptMentions: readonly PromptMention[]
  // The prompt that Go to Previous Prompt or Go to Next Prompt moved to, or
  // null while the transcript was not moved to a prompt.
  promptNavigation: PromptNavigation | null
  // Counts the times that the view replaced the text of the prompt field, for
  // example to add an @ mention. Lvce Editor keeps the text of a focused field
  // when a render changes only its value, so the field also gets a new
  // data-prompt-revision attribute.
  promptRevision: number
  // Questions of the AskUserQuestion tool that Claude waits for, with the
  // answers being chosen, or null.
  question: QuestionFormState | null
  // Prompts submitted while Claude works, in the order they are sent. They
  // are sent when the active run ends, see QueuedPrompts.
  queuedPrompts: readonly QueuedPrompt[]
  rateLimit: RateLimitInfo | null
  // The models that the CLI reported for the model choices, see
  // ResolvedModels. The Model button shows the model of the chosen one.
  resolvedModels: ResolvedModels
  // Whether the Bookmarks list of the bookmarked answers is shown, see the
  // Bookmarks action of the / menu.
  responseBookmarksVisible: boolean
  // Whether code is being rewound to a prompt.
  rewinding: boolean
  // Saved sessions of the Claude CLI in the workspace folder, without entries.
  // They are read where the CLI runs, which is the remote host for remote
  // workspaces.
  savedSessions: readonly ClaudeChat[]
  // The effort level of new prompts, or an empty string for the CLI default.
  selectedEffort: string
  // Whether new prompts turn on fast mode, the Toggle fast mode action of the
  // / menu.
  selectedFastMode: boolean
  // The model of new prompts, or an empty string for the CLI default.
  selectedModel: string
  // The output style that the prompts use, when the user chose one, such as "Explanatory", or an empty string.
  selectedOutputStyle: string
  // The mode chosen in the Modes picker, or an empty string for the CLI default.
  selectedPermissionMode: string
  // Whether new prompts use extended thinking, the Thinking switch of the / menu.
  // On by default, like in the Claude Code VS Code extension.
  selectedThinking: boolean
  // Whether new prompts turn on Ultracode, the switch of the Model menu.
  selectedUltracode: boolean
  sessionId: string
  // The claude.* settings, read again before they are used.
  settings: ClaudeSettings
  // The card of a /btw side question below the composer, see SideQuestion.
  sideQuestion: SideQuestion | null
  // The sign-in of the not logged in notice.
  signIn: SignInState
  slashMenu: SlashMenuState
  starting: boolean
  // The Status panel of the /status command.
  statusPanel: StatusPanelState
  stopping: boolean
  // The title that the Claude CLI gave the session of the open chat, such as
  // its generated title or the name given with /rename. Empty until the CLI
  // names the session; the header shows the first prompt meanwhile.
  title: string
  // Which edges of the transcript have more content beyond them. The edges
  // fade out then, like in the Claude Code VS Code extension.
  transcriptEdgeFade: TranscriptEdgeFade
  // Whether output of the running turn arrived while the transcript was
  // scrolled up. The jump button shows a dot then, see getTranscriptNewOutput.
  transcriptNewOutput: boolean
  // Whether the transcript is scrolled up from its last line. The transcript
  // follows new output only while this is false.
  transcriptScrolledUp: boolean
  // Why the Claude CLI cannot be used at all, such as a missing node process.
  unavailable: string
  // The Account & Usage panel of the /usage command.
  usagePanel: UsagePanelState
}

// A successful turn shows no label. Its status element stays, empty, so the
// transcript keeps the same structure as the turn runs. A running turn shows
// a spinner verb instead, see renderRunStatus.
export const statusLabels: Readonly<Record<RunStatus, string>> = {
  completed: '',
  failed: 'Failed',
  running: '',
  stopped: 'Stopped',
}

export const isBusy = (state: Readonly<ClaudeViewState>): boolean => state.starting || Boolean(state.activeRunId)

/**
Message actions cannot run while Claude works or code is being rewound.
*/
export const isMessageActionBusy = (state: Readonly<ClaudeViewState>): boolean => isBusy(state) || state.rewinding

/**
The changed lines of the chat, like the counter of the Claude Code VS Code
extension header: the added lines, and the removed lines in a second value
when there are any. Hidden when the edits changed no lines.
*/
const renderChangedLines = (entries: readonly ClaudeEntry[]): TreeNode[] => {
  const changes: ChangedLines = getChangedLines(entries)
  if (changes.added === 0 && changes.removed === 0) {
    return []
  }
  const title = getChangedLinesTitle(changes)
  return [
    div(
      'ClaudeChangedLines',
      [
        span('ClaudeChangedLinesAdded', `+${changes.added}`),
        ...(changes.removed > 0 ? [span('ClaudeChangedLinesRemoved', `-${changes.removed}`)] : []),
      ],
      { ariaLabel: title, title },
    ),
  ]
}

/**
The buttons of the Claude Code VS Code extension header: the changed lines of
the chat, bookmark, session history and new chat.
*/
export const renderHeaderActions = (state: Readonly<ClaudeViewState>): TreeNode =>
  div(
    'ClaudeHeaderActions',
    [
      ...renderChangedLines(state.entries),
      headerButton(
        'toggleBookmark',
        state.bookmarked ? 'Remove bookmark' : 'Bookmark chat',
        state.bookmarked ? 'ClaudeBookmarkButton ClaudeBookmarkButtonActive' : 'ClaudeBookmarkButton',
        { ariaPressed: state.bookmarked },
      ),
      headerButton(
        'toggleHistory',
        'Session history',
        state.historyVisible ? 'ClaudeHistoryButton ClaudeHeaderButtonActive' : 'ClaudeHistoryButton',
        { ariaExpanded: state.historyVisible, ariaHasPopup: 'menu' },
      ),
      headerButton('newChat', 'New chat', 'ClaudeNewChatButton'),
    ],
    { ariaLabel: 'Chat actions', role: 'toolbar' },
  )

/**
The header shows the title of the open chat, like the Claude Code VS Code
extension below its tab. A long title is shortened, with the whole title as
its tooltip.
*/
export const renderHeader = (state: Readonly<ClaudeViewState>): TreeNode => {
  const title = getHeaderTitle(state.entries, state.title)
  const fullTitle = getFullChatTitle(state.entries, state.title) || defaultHeaderTitle
  return element(VirtualDomElements.Header, 'ClaudeHeader', [
    element(VirtualDomElements.H2, 'ClaudeTitle', [textNode(title)], { title: fullTitle }),
    ...renderAccount(state.account),
    renderHeaderActions(state),
  ])
}

export const getCurrentChat = (state: Readonly<ClaudeViewState>): ClaudeChat => ({
  bookmarked: state.bookmarked,
  bookmarkedResponses: state.bookmarkedResponses,
  entries: state.entries,
  ...(state.forkSource && { forkSource: state.forkSource }),
  id: state.chatId,
  sessionId: state.sessionId,
  ...(state.title && { title: state.title }),
  updatedAt: state.chatUpdatedAt,
})

// A filter that matches nothing says so, but an empty history keeps its text.
const getHistoryEmptyText = (state: Readonly<ClaudeViewState>): string => {
  if (state.historyFilter.trim()) {
    return 'No sessions found'
  }
  return state.loadingSessions ? 'Loading sessions…' : 'No previous chats'
}

/**
The session history menu below the header, like the past conversations of
the Claude Code VS Code extension.
*/
export const renderHistory = (state: Readonly<ClaudeViewState>, now: number): TreeNode[] => {
  if (!state.historyVisible) {
    return []
  }
  const sections = getVisibleHistorySections(
    state.history,
    getCurrentChat(state),
    now,
    state.savedSessions,
    state.historyFilter,
    state.settings.archiveInactiveSessions,
    state.archivedSessionsExpanded,
  )
  const itemIds = getHistoryItemIds(sections)
  const selectedId = itemIds[moveHistorySelection(state.historySelectedIndex, 0, itemIds.length)] || ''
  const emptyText = getHistoryEmptyText(state)
  // The open chat is always listed, so without a filter the empty text shows
  // beneath it while no other chat is listed.
  const hasOtherChats = sections.some((section) => section.items.some((item) => !item.current))
  const showEmptyText = sections.length === 0 || (!state.historyFilter.trim() && !hasOtherChats)
  return [
    div(
      'ClaudeMenu ClaudeHistory',
      [
        div('ClaudeHistoryHeader', [span('ClaudeHistoryTitle', 'Session history')]),
        element(VirtualDomElements.Input, 'ClaudeHistorySearch', [], {
          ariaLabel: 'Search sessions',
          name: historyFilterName,
          onFocus: 'handleFocus',
          onInput: 'handleInput',
          placeholder: 'Search sessions…',
          value: state.historyFilter,
        }),
        ...sections.map((section) => renderHistorySection(section, selectedId)),
        ...(showEmptyText ? [paragraph('ClaudeHistoryEmpty', emptyText)] : []),
      ],
      { ariaLabel: 'Session history', role: 'menu' },
    ),
  ]
}

/**
Whether the transcript shows the unavailable notice in place of the welcome
text. A chat with messages keeps them and shows the notice above instead.
*/
export const showsUnavailablePanel = (state: Readonly<ClaudeViewState>): boolean => Boolean(state.unavailable) && state.entries.length === 0

export const renderNotices = (state: Readonly<ClaudeViewState>): TreeNode[] =>
  [
    showsUnavailablePanel(state) ? undefined : getUnavailableNotice(state.unavailable, state.cwd),
    getAccountNotice(state.account, { disableLoginPrompt: state.settings.disableLoginPrompt, signIn: state.signIn }),
  ]
    .filter((notice): notice is Notice => Boolean(notice))
    .map(renderNotice)

export const toolDotClasses: Readonly<Record<ToolBlock['status'], string>> = {
  cancelled: 'ClaudeDotCancelled',
  done: 'ClaudeDotSuccess',
  error: 'ClaudeDotFailure',
  running: 'ClaudeDotProgress',
}

// The dot of a tool call that waits for the user, such as an AskUserQuestion
// call or an Edit that waits for its permission: a ring without a blink, like
// the pending rows of the Claude Code VS Code extension.
export const pendingDotClass = 'ClaudeDotPending'

const getToolDotClass = (block: Readonly<ToolBlock>, status: ToolBlock['status'], pendingToolIds: readonly string[]): string =>
  status === 'running' && pendingToolIds.includes(block.id) ? pendingDotClass : toolDotClasses[status]

export const toolBadgeClasses: Readonly<Record<ToolBadgeKind, string>> = {
  cancelled: 'ClaudeToolBadge ClaudeToolBadgeCancelled',
  denied: 'ClaudeToolBadge ClaudeToolBadgeDenied',
  exitCode: 'ClaudeToolBadge ClaudeToolBadgeExitCode',
  failed: 'ClaudeToolBadge ClaudeToolBadgeFailed',
}

// A tool that never reported a result was cancelled when its run ended.
export const getToolStatus = (block: Readonly<ToolBlock>, entryStatus: RunStatus): ToolBlock['status'] =>
  entryStatus !== 'running' && block.status === 'running' ? 'cancelled' : block.status

// The badge next to the tool name, such as Failed, Denied or Exit code 2.
const renderToolBadge = (block: Readonly<ToolBlock>, status: ToolBlock['status']): TreeNode[] => {
  const badge = getToolBadge(block, status)
  return badge ? [span(toolBadgeClasses[badge.kind], badge.label)] : []
}

export const multiEditToolName = 'MultiEdit'

export const readToolName = 'Read'

export const webFetchToolName = 'WebFetch'

export const webSearchToolName = 'WebSearch'

// The URL of a WebFetch or a WebSearch result link. Only web links are
// clickable; any other URL is shown as text.
const renderWebLink = (url: string, className: string): TreeNode => {
  if (!isSafeLinkUrl(url)) {
    return span(className, url)
  }
  return element(VirtualDomElements.Button, `${className} ClaudeToolFileLink`, [textNode(url)], {
    ariaLabel: `Open ${url}`,
    name: `link:${url}`,
    onClick: 'handleClick',
    title: url,
  })
}

// The links of a WebSearch result, or a note when it has none. The raw result
// text is not shown.
const renderWebSearchResult = (result: string): TreeNode => {
  const links = getWebSearchLinks(result)
  if (links.length === 0) {
    return div('ClaudeWebSearchResult', [span('ClaudeWebSearchEmpty', 'No results')])
  }
  return div(
    'ClaudeWebSearchResult',
    links.map((link) =>
      element(VirtualDomElements.Button, 'ClaudeWebSearchLink ClaudeToolFileLink', [textNode(link.title)], {
        ariaLabel: `Open ${link.title}`,
        name: `link:${link.url}`,
        onClick: 'handleClick',
        title: link.url,
      }),
    ),
  )
}

export const getToolFileLinkName = (id: string): string => `openToolFile:${id}`

/**
The summary of a tool card. For a Read, Edit, MultiEdit or Write card it is a
link that opens the file, like the file name of the Claude Code VS Code
extension.
*/
const renderToolSummary = (block: Readonly<ToolBlock>, summary: string): TreeNode[] => {
  if (!summary) {
    return []
  }
  if (!getToolFileTarget(block.name, block.input)) {
    return [span('ClaudeToolSummary', summary)]
  }
  const label = `Open ${summary}`
  return [
    element(VirtualDomElements.Button, 'ClaudeToolSummary ClaudeToolFileLink', [textNode(summary)], {
      ariaLabel: label,
      name: getToolFileLinkName(block.id),
      onClick: 'handleClick',
      title: label,
    }),
  ]
}

const numberedDiffLineClasses: Readonly<Record<DiffLine['type'], string>> = {
  added: 'ClaudeEditNumberedAdded',
  context: 'ClaudeEditNumberedContext',
  removed: 'ClaudeEditNumberedRemoved',
}

const numberedDiffLineSigns: Readonly<Record<DiffLine['type'], string>> = { added: '+', context: ' ', removed: '-' }

/**
A changed or unchanged line of an edit. A line whose number in the file is
known shows the number, the sign and the text in columns.
*/
const renderDiffLine = (line: Readonly<DiffLine>): TreeNode => {
  if (line.lineNumber === undefined) {
    return div(`ClaudeEditLine ClaudeEdit${line.type === 'added' ? 'Added' : 'Removed'}`, [textNode(line.text)])
  }
  return div(`ClaudeEditNumbered ${numberedDiffLineClasses[line.type]}`, [
    span('ClaudeEditNumber', String(line.lineNumber)),
    span('ClaudeEditSign', numberedDiffLineSigns[line.type]),
    span('ClaudeEditText', line.text),
  ])
}

interface DiffCardContent {
  readonly added: number
  readonly hunks: MultiEditDiff['hunks']
  // A line below the header, such as that an Edit replaced all occurrences.
  readonly note?: string
  readonly removed: number
}

/**
A successful Edit or MultiEdit call as one card: the file, the total count of
added and removed lines, and one hunk per edit. A failed call keeps its error
text.
*/
const renderDiffCard = (
  block: Readonly<ToolBlock>,
  status: ToolBlock['status'],
  summary: string,
  diff: DiffCardContent,
  pendingToolIds: readonly string[],
): TreeNode => {
  const toolName = element(VirtualDomElements.Strong, 'ClaudeToolName', [textNode(getToolDisplayName(block.name))])
  return div(`ClaudeTimelineItem ClaudeToolCall ClaudeToolCall${status} ${getToolDotClass(block, status, pendingToolIds)} ClaudeDiffCall`, [
    div('ClaudeToolHeader', [
      toolName,
      ...renderToolBadge(block, status),
      ...renderToolSummary(block, summary),
      ...(diff.hunks.length > 0 ? [span('ClaudeDiffCount', `+${diff.added} −${diff.removed}`)] : []),
    ]),
    ...(diff.note ? [div('ClaudeDiffNote', [textNode(diff.note)])] : []),
    ...diff.hunks.map((hunk) => div('ClaudeDiffHunk', hunk.lines.map(renderDiffLine))),
  ])
}

export const editToolName = 'Edit'

export const replaceAllNote = 'Replaced all occurrences'

/**
An Edit call. While its input is still streaming, the card shows the file
once its path has arrived; the diff follows when the input is complete.
*/
const renderEditCard = (
  block: Readonly<ToolBlock>,
  status: ToolBlock['status'],
  summary: string,
  cwd: string,
  pendingToolIds: readonly string[],
): TreeNode | undefined => {
  const diff = getEditDiff(block.input)
  if (diff) {
    const position = block.editPosition
    const hunks = position ? diff.hunks.map((hunk) => numberEditHunk(hunk, position)) : diff.hunks
    return renderDiffCard(block, status, summary, { ...diff, hunks, note: diff.replaceAll ? replaceAllNote : '' }, pendingToolIds)
  }
  if (status !== 'running') {
    return undefined
  }
  const toolName = element(VirtualDomElements.Strong, 'ClaudeToolName', [textNode(getToolDisplayName(block.name))])
  const streamingSummary = summary || truncate(getToolPathSummary(getPartialInputString(block.input, 'file_path'), cwd))
  return div(`ClaudeTimelineItem ClaudeToolCall ClaudeToolCall${status} ${getToolDotClass(block, status, pendingToolIds)}`, [
    div('ClaudeToolHeader', [toolName, ...renderToolSummary(block, streamingSummary)]),
  ])
}

export const getToggleToolName = (id: string): string => `toggleTool:${id}`

// The tool names of MCP servers start with this prefix, such as mcp__github__create_issue.
const mcpToolNamePrefix = 'mcp__'

const renderToolResultOf = (block: Readonly<ToolBlock>, expandedTools: readonly string[]): TreeNode[] => {
  if (!block.result) {
    return []
  }
  // A successful MCP tool that returns a flat JSON object shows its properties
  // as a table. Other results, and failed ones, keep their text.
  const rows = block.name.startsWith(mcpToolNamePrefix) && block.status !== 'error' ? getToolResultTable(block.result) : undefined
  if (rows) {
    return [renderToolResultTable(rows)]
  }
  return renderToolResult(block.result, getToggleToolResultName(block.id), expandedTools.includes(getToolResultKey(block.id)))
}

// A WebFetch call shows its full URL as a link. A successful one says that it
// was fetched and does not show the summary of the model, which is its result.
// A failed one keeps its error text. Without a URL, the generic card is shown.
const renderWebFetchCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  status: ToolBlock['status'],
  expandedTools: readonly string[],
): TreeNode | undefined => {
  const url = getWebFetchUrl(block.input)
  if (!url) {
    return undefined
  }
  return div(className, [
    div('ClaudeToolHeader', [
      toolName,
      ...renderToolBadge(block, status),
      renderWebLink(url, 'ClaudeToolSummary'),
      ...(status === 'done' ? [span('ClaudeToolFetched', 'Fetched')] : []),
    ]),
    ...(status === 'error' ? renderToolResultOf(block, expandedTools) : []),
  ])
}

// A successful WebSearch shows its query and the links of its result, not the
// raw result text. Other WebSearch states show the generic card.
const renderWebSearchCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  summary: string,
  status: ToolBlock['status'],
): TreeNode | undefined => {
  if (status !== 'done') {
    return undefined
  }
  return div(className, [div('ClaudeToolHeader', [toolName, ...renderToolSummary(block, summary)]), renderWebSearchResult(block.result)])
}

const notebookEditToolName = 'NotebookEdit'

const notebookCellRemovedLabel = 'Removed'

const formatLineCount = (count: number): string => (count === 1 ? '1 line' : `${count} lines`)

// Where an inserted cell went, such as "Inserted code cell after cell-1".
const getNotebookInsertNote = (edit: Readonly<NotebookEdit>): string => {
  const cell = edit.cellType ? `${edit.cellType} cell` : 'cell'
  return edit.cellId ? `Inserted ${cell} after ${truncate(edit.cellId)}` : `Inserted ${cell} at the start`
}

/**
A NotebookEdit call like the Claude Code VS Code extension shows it: "Edit
notebook cell demo.ipynb:cell-1" with the new source of the cell and its line
numbers. An inserted cell says where it went. A deleted cell shows that it was
removed, without source.
*/
const renderNotebookEditCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  status: ToolBlock['status'],
  cwd: string,
  edit: Readonly<NotebookEdit>,
  expanded: boolean,
): TreeNode => {
  const summary = [span('ClaudeToolSummary', getNotebookEditSummary(edit, cwd))]
  const badge = renderToolBadge(block, status)
  if (edit.mode === 'delete') {
    const removed = span('ClaudeNotebookCellRemoved', notebookCellRemovedLabel)
    return div(`${className} ClaudeNotebookEditCall ClaudeNotebookEditDelete`, [div('ClaudeToolHeader', [toolName, ...badge, ...summary, removed])])
  }
  const lines = getContentLines(edit.source)
  const lineCount = span('ClaudeToolLineCount', formatLineCount(lines.length))
  const note = edit.mode === 'insert' ? [div('ClaudeDiffNote', [textNode(getNotebookInsertNote(edit))])] : []
  return div(`${className} ClaudeNotebookEditCall`, [
    div('ClaudeToolHeader', [toolName, ...badge, ...summary, lineCount]),
    ...note,
    renderWritePreview(lines, getToggleToolName(block.id), expanded, 'Empty cell'),
  ])
}

// A failed NotebookEdit shows its error instead of the cell that it could not
// change, and input that is still streaming shows the generic card.
const renderNotebookCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  status: ToolBlock['status'],
  expandedTools: readonly string[],
  cwd: string,
): TreeNode | undefined => {
  const edit = status === 'error' ? undefined : getNotebookEdit(block.input)
  if (!edit) {
    return undefined
  }
  return renderNotebookEditCard(block, className, toolName, status, cwd, edit, expandedTools.includes(block.id))
}

// The card of a tool that has its own renderer, or undefined to show the
// generic card.
const renderToolSpecificCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  summary: string,
  status: ToolBlock['status'],
  expandedTools: readonly string[],
  cwd: string,
): TreeNode | undefined => {
  switch (block.name) {
    case notebookEditToolName: {
      return renderNotebookCard(block, className, toolName, status, expandedTools, cwd)
    }
    case webFetchToolName: {
      return renderWebFetchCard(block, className, toolName, status, expandedTools)
    }
    case webSearchToolName: {
      return renderWebSearchCard(block, className, toolName, summary, status)
    }
    default: {
      return undefined
    }
  }
}

export const planWriteSummary = 'plan'

const renderChevron = (expanded: boolean): TreeNode =>
  element(VirtualDomElements.Span, expanded ? 'ClaudeAgentChevron ClaudeAgentChevronExpanded' : 'ClaudeAgentChevron', [])

const renderPlanWriteToggle = (block: Readonly<ToolBlock>, lineCount: number, expanded: boolean): TreeNode => {
  const label = `${expanded ? 'Hide' : 'Show'} the plan`
  const count = span('ClaudeToolLinesAdded', `+${lineCount}`)
  return element(VirtualDomElements.Button, 'ClaudePlanWriteToggle', [count, renderChevron(expanded)], {
    ariaExpanded: expanded,
    ariaLabel: label,
    name: getToggleToolName(block.id),
    onClick: 'handleClick',
    title: label,
  })
}

// A link that opens the file of a tool call, such as the plan file.
const renderOpenLink = (name: string, className: string, text: string, label: string, title: string): TreeNode =>
  element(VirtualDomElements.Button, className, [textNode(text)], {
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title,
  })

/**
A Write call with the written content as added lines. A Write of the plan file
in plan mode is collapsed like the Claude Code VS Code extension shows it:
"Write plan +7" with a chevron that expands the content, since the plan follows
in the "Claude's plan" row of the ExitPlanMode call. The word plan opens the
plan file.
*/
const renderWriteCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  status: ToolBlock['status'],
  summary: string,
  lines: readonly string[],
  expanded: boolean,
): TreeNode => {
  const path = getToolFileTarget(block.name, block.input)?.path ?? ''
  if (!isPlanFilePath(path)) {
    return div(`${className} ClaudeWriteCall`, [
      div('ClaudeToolHeader', [
        toolName,
        ...renderToolBadge(block, status),
        ...renderToolSummary(block, summary),
        span('ClaudeToolLinesAdded', `+${lines.length}`),
      ]),
      renderWritePreview(lines, getToggleToolName(block.id), expanded),
    ])
  }
  const link = renderOpenLink(getToolFileLinkName(block.id), 'ClaudeToolSummary ClaudeToolFileLink', planWriteSummary, 'Open the plan', path)
  const header = div('ClaudeToolHeader', [toolName, ...renderToolBadge(block, status), link, renderPlanWriteToggle(block, lines.length, expanded)])
  const preview = expanded ? [renderWritePreview(lines, getToggleToolName(block.id), true)] : []
  return div(`${className} ClaudeWriteCall ClaudePlanWriteCall`, [header, ...preview])
}

// The title of a "Claude's plan" row. With a plan file, it opens the file.
const renderPlanRowTitle = (id: string, row: Readonly<PlanRow> | undefined): TreeNode[] => {
  if (!row?.title) {
    return []
  }
  if (!row.path) {
    return [span('ClaudeToolSummary ClaudePlanRowTitle', row.title)]
  }
  return [
    renderOpenLink(getToolFileLinkName(id), 'ClaudeToolSummary ClaudeToolFileLink ClaudePlanRowTitle', row.title, `Open ${planLabel}`, row.path),
  ]
}

/**
The ExitPlanMode call as a "Claude's plan" row with the title of the plan, like
the Claude Code VS Code extension. A click on the title opens the plan file.
The result, such as that the user approved the plan or wants to keep planning,
follows below.
*/
const renderPlanRow = (
  block: Readonly<ToolBlock>,
  status: ToolBlock['status'],
  expandedTools: readonly string[],
  pendingToolIds: readonly string[],
): TreeNode => {
  const name = element(VirtualDomElements.Strong, 'ClaudeToolName', [textNode(planLabel)])
  const header = div('ClaudeToolHeader', [name, ...renderToolBadge(block, status), ...renderPlanRowTitle(block.id, block.planRow)])
  return div(`ClaudeTimelineItem ClaudeToolCall ClaudeToolCall${status} ${getToolDotClass(block, status, pendingToolIds)} ClaudePlanRow`, [
    header,
    ...renderToolResultOf(block, expandedTools),
  ])
}

/**
The body of a tool call below its header. A Bash call shows its command in the
IN row of a box and the given output in its OUT row; other tools show the
output alone.
*/
const renderToolBody = (block: Readonly<ToolBlock>, className: string, header: TreeNode, output: readonly TreeNode[]): TreeNode => {
  const command = getBashCommand(block.name, block.input)
  if (command) {
    return div(`${className} ClaudeBashCall`, [header, renderBashBlock(command, output)])
  }
  return div(className, [header, ...output])
}

// A Bash call has a button that copies its whole command.
const renderCopyButtonOf = (block: Readonly<ToolBlock>): TreeNode[] =>
  getBashCopyText(block.name, block.input) ? [renderBashCopyButton(block.id)] : []

/**
A successful tool call with output as one row, like the Claude Code VS Code
extension: its name, description and the number of output lines. Clicking the
row, or pressing Enter on it, shows the output. The command of a Bash call is
the input of the call, not its output, so the IN row of its box stays visible
and only the OUT row follows the row. The Copy command button of a Bash call is
next to the row, not inside it.
*/
const renderToolRow = (
  block: Readonly<ToolBlock>,
  className: string,
  status: ToolBlock['status'],
  summary: string,
  resultSummary: string,
  expandedTools: readonly string[],
): TreeNode => {
  const expanded = expandedTools.includes(block.id)
  const subject = summary ? `${block.name} ${summary}` : block.name
  const toggleLabel = `${expanded ? 'Hide' : 'Show'} the output of ${subject}`
  const toolName = element(VirtualDomElements.Strong, 'ClaudeToolName', [textNode(getToolDisplayName(block.name))])
  const row = element(
    VirtualDomElements.Button,
    'ClaudeToolRow',
    [
      toolName,
      ...renderToolBadge(block, status),
      ...renderToolSummary(block, summary),
      element(VirtualDomElements.Span, 'ClaudeAgentHeaderSpacer', []),
      span('ClaudeToolLineCount', resultSummary),
      renderChevron(expanded),
    ],
    {
      ariaExpanded: expanded,
      ariaLabel: toggleLabel,
      name: getToggleToolName(block.id),
      onClick: 'handleClick',
      title: toggleLabel,
    },
  )
  const output = expanded ? renderToolResultOf(block, expandedTools) : []
  return renderToolBody(block, className, div('ClaudeToolHeader', [row, ...renderCopyButtonOf(block)]), output)
}

// A tool call without its own card. A successful call with output is a
// collapsed row. A failed call keeps its error output visible, and a call
// without output has nothing to expand.
const renderGenericToolCard = (
  block: Readonly<ToolBlock>,
  className: string,
  toolName: TreeNode,
  summary: string,
  status: ToolBlock['status'],
  expandedTools: readonly string[],
): TreeNode => {
  const resultSummary = getToolResultSummary(block.result)
  if (status !== 'error' && resultSummary && !getToolFileTarget(block.name, block.input)) {
    return renderToolRow(block, className, status, summary, resultSummary, expandedTools)
  }
  const header = div('ClaudeToolHeader', [
    toolName,
    ...renderToolBadge(block, status),
    ...renderToolSummary(block, summary),
    ...renderCopyButtonOf(block),
  ])
  return renderToolBody(block, className, header, renderToolResultOf(block, expandedTools))
}

export const renderToolCall = (
  block: Readonly<ToolBlock>,
  entryStatus: RunStatus,
  expandedTools: readonly string[] = [],
  cwd = '',
  pendingToolIds: readonly string[] = [],
): TreeNode => {
  const status = getToolStatus(block, entryStatus)
  const summary = getToolSummary(block.name, block.input, cwd)
  if (status !== 'error' && block.name === multiEditToolName) {
    return renderDiffCard(block, status, summary, getMultiEditDiff(block.input), pendingToolIds)
  }
  // A failed Edit keeps its error text, like a denied one.
  const editCard = status !== 'error' && block.name === editToolName ? renderEditCard(block, status, summary, cwd, pendingToolIds) : undefined
  if (editCard) {
    return editCard
  }
  const className = `ClaudeTimelineItem ClaudeToolCall ClaudeToolCall${status} ${getToolDotClass(block, status, pendingToolIds)}`
  // A failed TodoWrite keeps its error text, and malformed todos show the
  // generic card.
  const todoList = status !== 'error' && block.name === todoWriteToolName ? getTodoList(block.input) : undefined
  if (todoList) {
    return renderTodoCard(className, todoList)
  }
  const toolName = element(VirtualDomElements.Strong, 'ClaudeToolName', [textNode(getToolDisplayName(block.name))])
  // A failed Write shows its error instead of the content it could not write.
  const writeContent = status === 'error' ? undefined : getWriteContent(block)
  if (writeContent !== undefined) {
    return renderWriteCard(block, className, toolName, status, summary, getContentLines(writeContent), expandedTools.includes(block.id))
  }
  // A successful Read shows how many lines it read, not the file content. A
  // failed Read keeps its error text below.
  if (block.name === readToolName && block.status === 'done') {
    const lineCount = getReadResultSummary(block.input, block.result)
    return div(className, [
      div('ClaudeToolHeader', [
        toolName,
        ...renderToolBadge(block, status),
        ...renderToolSummary(block, summary),
        span('ClaudeToolLineCount', lineCount),
      ]),
    ])
  }
  const toolCard = renderToolSpecificCard(block, className, toolName, summary, status, expandedTools, cwd)
  if (toolCard) {
    return toolCard
  }
  return renderGenericToolCard(block, className, toolName, summary, status, expandedTools)
}

/**
Tools that run a subagent. Older versions of the Claude CLI call it Task.
*/
export const agentToolNames: readonly string[] = ['Agent', 'Task']

export const isAgentCard = (node: Readonly<TimelineNode>): boolean =>
  node.block.type === 'tool' && (agentToolNames.includes(node.block.name) || node.children.length > 0)

/**
An Agent tool call like the Claude Code VS Code extension shows it: one row
with its description and how long the subagent worked. It is collapsed by
default; expanded, it shows the text and tool calls of the subagent and its
result.
*/
export const renderAgentCard = (
  block: Readonly<ToolBlock>,
  children: readonly TimelineNode[],
  entryStatus: RunStatus,
  expandedTools: readonly string[],
  highlighter: CodeHighlighter = noHighlighter,
  copyNames: BlockCopyNames = noCopyNames,
  thinkingKeys: ThinkingKeys = noThinkingKeys,
  cwd = '',
  pendingToolIds: readonly string[] = [],
  footnoteIds: BlockFootnoteIds = noFootnoteIds,
): TreeNode => {
  const status = getToolStatus(block, entryStatus)
  const expanded = expandedTools.includes(block.id)
  const summary = getToolSummary(block.name, block.input, cwd)
  const duration = block.durationMs === undefined ? '' : formatDuration(block.durationMs)
  const subject = summary ? `${block.name} ${summary}` : block.name
  const label = getToolDisplayName(block.name)
  const toggleLabel = `${expanded ? 'Hide' : 'Show'} the activity of ${subject}`
  const header = element(
    VirtualDomElements.Button,
    'ClaudeToolHeader ClaudeAgentHeader',
    [
      element(VirtualDomElements.Strong, 'ClaudeToolName', [textNode(label)]),
      ...renderToolBadge(block, status),
      ...(summary ? [span('ClaudeToolSummary', summary)] : []),
      element(VirtualDomElements.Span, 'ClaudeAgentHeaderSpacer', []),
      ...(duration ? [span('ClaudeAgentDuration', duration)] : []),
      element(VirtualDomElements.Span, expanded ? 'ClaudeAgentChevron ClaudeAgentChevronExpanded' : 'ClaudeAgentChevron', []),
    ],
    {
      ariaExpanded: expanded,
      ariaLabel: toggleLabel,
      name: getToggleToolName(block.id),
      onClick: 'handleClick',
      title: toggleLabel,
    },
  )
  const details = expanded
    ? [
        ...(children.length > 0
          ? [
              div(
                'ClaudeAgentChildren',
                children.map((child) =>
                  renderTimelineNode(child, entryStatus, expandedTools, highlighter, copyNames, thinkingKeys, cwd, pendingToolIds, footnoteIds),
                ),
              ),
            ]
          : []),
        ...renderToolResultOf(block, expandedTools),
      ]
    : []
  // The transcript button sits beside the header, not inside it, because the
  // header is itself a button that toggles the activity.
  const transcriptButton = iconButton(getOpenAgentTranscriptName(block.id), 'Open transcript', 'ClaudeIconButton ClaudeAgentTranscriptButton')
  return div(
    [
      'ClaudeTimelineItem ClaudeToolCall ClaudeAgentCall',
      `ClaudeToolCall${status}`,
      getToolDotClass(block, status, pendingToolIds),
      ...(expanded ? ['ClaudeAgentCallExpanded'] : []),
    ].join(' '),
    [div('ClaudeAgentHeaderRow', [header, transcriptButton]), ...details],
  )
}

// The copy button names of the code blocks of a text block of the response.
type BlockCopyNames = (block: Readonly<OutputBlock>) => CodeBlockCopyName | undefined

const noCopyNames: BlockCopyNames = () => undefined

// The start of the element ids of the footnotes of a text block of the
// response, see getFootnoteIdPrefix. Empty when its footnotes are not linked.
type BlockFootnoteIds = (block: Readonly<OutputBlock>) => string

const noFootnoteIds: BlockFootnoteIds = () => ''

// The key that the expanded state of a thinking row or of the summary of a
// compaction is saved under.
type ThinkingKeys = (block: Readonly<OutputBlock>) => string

const noThinkingKeys: ThinkingKeys = () => ''

export const renderBlock = (
  block: Readonly<OutputBlock>,
  entryStatus: RunStatus,
  expandedTools: readonly string[] = [],
  highlighter: CodeHighlighter = noHighlighter,
  copyNames: BlockCopyNames = noCopyNames,
  thinkingKeys: ThinkingKeys = noThinkingKeys,
  cwd = '',
  pendingToolIds: readonly string[] = [],
  footnoteIds: BlockFootnoteIds = noFootnoteIds,
): TreeNode => {
  if (block.type === 'tool' && block.name === exitPlanModeToolName) {
    return renderPlanRow(block, getToolStatus(block, entryStatus), expandedTools, pendingToolIds)
  }
  if (block.type === 'tool') {
    return renderToolCall(block, entryStatus, expandedTools, cwd, pendingToolIds)
  }
  if (block.type === 'thinking') {
    const key = thinkingKeys(block)
    return renderThinkingBlock(block, getToggleToolName(key), expandedTools.includes(key), entryStatus)
  }
  if (block.type === 'compact') {
    const key = thinkingKeys(block)
    return renderCompactBoundary(block, getToggleToolName(key), expandedTools.includes(key))
  }
  // Plain text has no bullet, unlike a tool call (see ClaudeTimelineItem).
  return div('ClaudeAssistantText', renderMarkdown(block.text, highlighter, copyNames(block), footnoteIds(block)))
}

export const renderTimelineNode = (
  node: Readonly<TimelineNode>,
  entryStatus: RunStatus,
  expandedTools: readonly string[],
  highlighter: CodeHighlighter = noHighlighter,
  copyNames: BlockCopyNames = noCopyNames,
  thinkingKeys: ThinkingKeys = noThinkingKeys,
  cwd = '',
  pendingToolIds: readonly string[] = [],
  footnoteIds: BlockFootnoteIds = noFootnoteIds,
): TreeNode => {
  if (node.block.type === 'tool' && isAgentCard(node)) {
    return renderAgentCard(
      node.block,
      node.children,
      entryStatus,
      expandedTools,
      highlighter,
      copyNames,
      thinkingKeys,
      cwd,
      pendingToolIds,
      footnoteIds,
    )
  }
  return renderBlock(node.block, entryStatus, expandedTools, highlighter, copyNames, thinkingKeys, cwd, pendingToolIds, footnoteIds)
}

export const renderTimeline = (
  entry: Readonly<ClaudeEntry>,
  expandedTools: readonly string[] = [],
  highlighter: CodeHighlighter = noHighlighter,
  cwd = '',
  id = '',
  pendingToolIds: readonly string[] = [],
): TreeNode[] => {
  // A turn with only internal tool calls shows no empty timeline.
  const visibleBlocks = getVisibleBlocks(entry.blocks)
  if (visibleBlocks.length === 0) {
    return []
  }
  const rows = mergeThinkingBlocks(visibleBlocks)
  const blocks = rows.map((row) => row.block)
  // A code block is copied by its entry, its block and its index in the block,
  // so that the copy button finds the same code again.
  const copyNames: BlockCopyNames = (block) => {
    const blockIndex = entry.blocks.indexOf(block)
    return (codeIndex) => getCodeBlockCopyName(entry.id, blockIndex, codeIndex)
  }
  // The footnotes of a text block are keyed the same way, so that the ids of
  // two answers with a [^1] each differ.
  const footnoteIds: BlockFootnoteIds = (block) => getFootnoteIdPrefix(entry.id, entry.blocks.indexOf(block))
  // A merged thinking row keeps the position of its first block.
  const thinkingIndexes = new Map<OutputBlock, number>(rows.map((row) => [row.block, entry.blocks.indexOf(visibleBlocks[row.index])]))
  // A thinking row is keyed like the copy buttons, by its turn and position,
  // and so is a compaction.
  const thinkingKeys: ThinkingKeys = (block) =>
    block.type === 'compact'
      ? getCompactKey(entry.id, entry.blocks.indexOf(block))
      : getThinkingKey(entry.id, thinkingIndexes.get(block) ?? entry.blocks.indexOf(block))
  const nodes = groupBlocks(blocks)
  return [
    div(
      'ClaudeTimeline',
      nodes.map((node) =>
        renderTimelineNode(node, entry.status, expandedTools, highlighter, copyNames, thinkingKeys, cwd, pendingToolIds, footnoteIds),
      ),
      // Focus Last Message focuses the answer, see getLastMessageSelector.
      id ? { id, tabIndex: -1 } : {},
    ),
  ]
}

/**
A running turn shows one row with an animated glyph, a spinner verb such as
"Pondering…" and the elapsed time. The row follows the timeline, so it stays
below a running tool call. A turn with an error row shows no separate Failed
label, like the Claude Code VS Code extension: the red error row says that it
failed. While the turn waits for the user, such as for an answer to a question
or for a permission, the pending tool row says so and no timer runs.
*/
const renderRunStatus = (
  entry: Readonly<ClaudeEntry>,
  now: number,
  spinnerVerbs: readonly string[],
  pendingToolIds: readonly string[] = [],
): TreeNode[] => {
  if (hasEntryErrorRow(entry)) {
    return []
  }
  if (entry.status !== 'running') {
    return [span(`ClaudeRunStatus ClaudeRunStatus${entry.status}`, statusLabels[entry.status])]
  }
  if (pendingToolIds.length > 0) {
    return []
  }
  const verb = getSpinnerVerb(spinnerVerbs, entry.createdAt, now)
  const label = span('ClaudeRunStatus ClaudeRunStatusRunning', `${verb}…`)
  const elapsed = getRunElapsedLabel(entry.createdAt, now)
  return [div('ClaudeRunStatusRow', [span('ClaudeRunSpinner', ''), label, ...(elapsed ? [span('ClaudeRunElapsed', elapsed)] : [])])]
}

export const renderEntry = (
  state: Readonly<ClaudeViewState>,
  index: number,
  now: number = Date.now(),
  highlighter: CodeHighlighter = noHighlighter,
): TreeNode => {
  const entry = getItemAt(state.entries, index)
  if (!entry) {
    return div('ClaudeEntry', [])
  }
  // The time of the turn, which is when its prompt was sent. It is shown in the
  // response footer, under the answer, like in the Claude Code VS Code
  // extension. Like the date line, it is shown only when
  // claude.showMessageTimestamps is on, and entries without a valid time show none.
  const time = state.settings.showMessageTimestamps ? formatEntryTime(entry.createdAt) : ''
  const pendingToolIds = getPendingToolIds(entry.id, [state.question, state.permission, state.plan])
  return div(getEntryClassName(entry), [
    renderUserMessage(
      state.entries,
      index,
      state.messageMenu,
      isMessageActionBusy(state),
      state.expandedUserMessages,
      isCurrentPrompt(state.promptNavigation, entry.id),
    ),
    ...renderEntryAttachments(entry.attachments || []),
    ...renderTimeline(entry, state.expandedTools, highlighter, state.cwd, getAnswerElementId(index), pendingToolIds),
    ...renderRunStatus(entry, now, state.settings.spinnerVerbs, pendingToolIds),
    // The error is part of the answer, so the footer with its time follows it.
    ...renderEntryError(entry, state.account, isBusy(state), state.dismissedErrors),
    ...renderResponseFooter(entry, time, state.bookmarkedResponses.includes(entry.id)),
  ])
}

export const renderUsageWarning = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  const banner = getUsageBanner(state.entries, state.rateLimit, state.account)
  if (!banner || banner.key === state.dismissedUsageWarning) {
    return []
  }
  return [renderUsageBanner(banner)]
}

/**
Like the Claude Code VS Code extension, the button above the latest turns of a
long chat shows older turns.
*/
export const renderShowOlderMessages = (): TreeNode =>
  div('ClaudeShowOlderMessagesRow', [button(showOlderMessagesName, showOlderMessagesLabel, 'ClaudeShowOlderMessages')])

/**
The shown turns, from firstShownEntry on. The first shown turn has its date
line, like the turns below a Show older messages button in the Claude Code VS
Code extension.
*/
export const renderEntries = (
  state: Readonly<ClaudeViewState>,
  now: number = Date.now(),
  highlighter: CodeHighlighter = noHighlighter,
): TreeNode[] => {
  const start = getFirstShownEntry(state.entries.length, state.firstShownEntry)
  const shown = state.entries.slice(start)
  const dateLabels = state.settings.showMessageTimestamps ? getDateSeparatorLabels(shown) : []
  // The "Claude's plan" rows are found once for all turns, since a plan can come
  // from an earlier turn.
  const entries = withPlanRows(state.entries, state.plan?.pending)
  const shownState = entries === state.entries ? state : { ...state, entries }
  const rendered = shown.flatMap((_entry, offset) => {
    const label = dateLabels[offset]
    const entry = renderEntry(shownState, start + offset, now, highlighter)
    return label ? [renderDateSeparator(label), entry] : [entry]
  })
  return start > 0 ? [renderShowOlderMessages(), ...rendered] : rendered
}

/**
The prompts that wait for the active run to end. They are shown after the
turns, like the Queued messages of the Claude Code VS Code extension. A queue
left after a stop says when it runs.
*/
export const renderQueuedPrompts = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (state.queuedPrompts.length === 0) {
    return []
  }
  const items = state.queuedPrompts.map((item, index) =>
    div('ClaudeQueuedMessage', [
      span('ClaudeQueuedLabel', 'Queued'),
      paragraph('ClaudeQueuedText', item.prompt),
      iconButton(`removeQueued:${index}`, 'Remove queued message', 'ClaudeIconButton ClaudeQueuedRemove'),
    ]),
  )
  if (isBusy(state)) {
    return items
  }
  return [...items, paragraph('ClaudeQueuedHint', 'Queued messages run after your next prompt.')]
}

/**
The last line of the transcript, and the only element that the browser can
keep in place when the content above it changes (scroll anchoring, see
claude.css). While the transcript is at its last line, it stays there when an
answer grows or the side bar gets narrower, also without a render.
*/
export const renderTranscriptEnd = (): TreeNode => div('ClaudeTranscriptEnd', [])

export const renderTranscriptContent = (
  state: Readonly<ClaudeViewState>,
  now: number = Date.now(),
  highlighter: CodeHighlighter = noHighlighter,
): TreeNode[] => {
  const queued = renderQueuedPrompts(state)
  if (state.entries.length > 0 || queued.length > 0) {
    return [...renderEntries(state, now, highlighter), ...queued, renderTranscriptEnd()]
  }
  const unavailable = getUnavailableNotice(state.unavailable, state.cwd)
  if (unavailable) {
    return [renderUnavailable(unavailable)]
  }
  // The open session history lists all sessions already.
  const recentSessions = state.historyVisible ? [] : getRecentSessions(state.history, getCurrentChat(state), now, state.savedSessions)
  return [renderEmpty(state.cwd, recentSessions)]
}

export const transcriptSelector = '.ClaudeTranscript'

export const renderTranscript = (
  state: Readonly<ClaudeViewState>,
  now: number = Date.now(),
  highlighter: CodeHighlighter = noHighlighter,
): TreeNode =>
  div(getTranscriptClassName(state), renderTranscriptContent(state, now, highlighter), {
    onScroll: 'handleTranscriptScroll',
  })

/**
The classes of the transcript. Its edges have the fade classes while more
content is beyond them, see claude.css.
*/
export const getTranscriptClassName = (state: Readonly<ClaudeViewState>): string => {
  const classNames = ['ClaudeTranscript']
  if (!state.settings.pinPrompt) {
    classNames.push('ClaudeTranscriptUnpinned')
  }
  if (state.transcriptEdgeFade.moreAbove) {
    classNames.push('ClaudeTranscriptMoreAbove')
  }
  if (state.transcriptEdgeFade.moreBelow) {
    classNames.push('ClaudeTranscriptMoreBelow')
  }
  return classNames.join(' ')
}

export const jumpToLatestLabel = 'Jump to bottom'

export const getJumpToLatestClassName = (visible: boolean): string =>
  visible ? 'ClaudeJumpToLatest ClaudeJumpToLatestVisible' : 'ClaudeJumpToLatest ClaudeJumpToLatestHidden'

/**
Like the Claude Code VS Code extension: a round button above the composer
while the transcript is scrolled up. It scrolls to the latest output and
follows new output again. A dot shows that new output arrived below. The
button stays in the dom while hidden, so that it fades in and out.
*/
export const renderJumpToLatest = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (state.entries.length === 0) {
    return []
  }
  const children = [element(VirtualDomElements.Span, 'ClaudeJumpToLatestIcon', [])]
  if (shouldShowJumpToLatestDot(state)) {
    children.push(element(VirtualDomElements.Span, 'ClaudeJumpToLatestDot', []))
  }
  const button = element(VirtualDomElements.Button, getJumpToLatestClassName(shouldShowJumpToLatest(state)), children, {
    ariaLabel: jumpToLatestLabel,
    name: 'jumpToLatest',
    onClick: 'handleClick',
    title: jumpToLatestLabel,
  })
  return [div('ClaudeJumpToLatestContainer', [button])]
}

/**
Like the clock in the Claude Code VS Code extension: how long a follow-up
prompt can reuse the cached conversation.
*/
export const renderPromptCache = (state: Readonly<ClaudeViewState>, now: number): TreeNode[] => {
  const status = getPromptCacheStatus(state.promptCacheExpiresAt, now)
  if (!status) {
    return []
  }
  return [element(VirtualDomElements.Span, 'ClaudePromptCache', [textNode(status.label)], { title: status.title })]
}

/**
The Mode menu of the Claude Code VS Code extension. Arrow keys move the
highlight and Enter chooses it. It opens above the composer, see
renderComposerPopup.
*/
export const renderPermissionMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!state.permissionMenu.visible) {
    return []
  }
  const selectedIndex = getPermissionMenuSelectedIndex(state.permissionMenu.selectedIndex)
  const items = getPermissionMenuItems(state.selectedPermissionMode)
  return [
    div(
      'ClaudeMenu ClaudePermissionMenu',
      [
        div('ClaudePermissionMenuHeader', [span('ClaudePermissionMenuTitle', permissionMenuTitle), renderPermissionMenuHint()]),
        ...items.map((item, index) => renderPermissionItem(item, index === selectedIndex)),
      ],
      {
        ariaActivedescendant: getPermissionItemId(items[selectedIndex].id),
        ariaLabel: permissionMenuTitle,
        role: 'menu',
        tabIndex: 0,
      },
    ),
  ]
}

export const renderPermissionButton = (state: Readonly<ClaudeViewState>): TreeNode => {
  const label = getPermissionLabel(state.selectedPermissionMode)
  const modeId = getCurrentPermissionModeId(state.selectedPermissionMode)
  const className = [
    'ClaudePermissionButton',
    `ClaudePermissionButton-${modeId}`,
    ...(state.permissionMenu.visible ? ['ClaudePermissionButtonActive'] : []),
  ].join(' ')
  const title = getPermissionButtonTitle(state.selectedPermissionMode)
  return element(
    VirtualDomElements.Button,
    className,
    [
      renderPermissionIcon(modeId),
      span('ClaudePermissionButtonLabel', label),
      composerTooltip(title, isComposerTooltipShown(state, 'togglePermissionMenu')),
    ],
    {
      ariaExpanded: state.permissionMenu.visible,
      ariaHasPopup: 'menu',
      ariaLabel: `Mode: ${label}. ${title}`,
      name: 'togglePermissionMenu',
      onBlur: 'handleBlur',
      onClick: 'handleClick',
      onFocus: 'handleFocus',
    },
  )
}

/**
The Model button of the composer, like the model and effort pill of the Claude
Code VS Code extension. It opens the Model menu.
*/
export const renderModelButton = (state: Readonly<ClaudeViewState>): TreeNode => {
  const label = getModelButtonLabel(state.selectedModel, state.selectedEffort, state.resolvedModels)
  return element(
    VirtualDomElements.Button,
    state.modelMenu.visible ? 'ClaudeModelButton ClaudeModelButtonActive' : 'ClaudeModelButton',
    [span('ClaudeModelButtonLabel', label), composerTooltip('Switch model or effort', isComposerTooltipShown(state, 'toggleModelMenu'))],
    {
      ariaExpanded: state.modelMenu.visible,
      ariaHasPopup: 'menu',
      ariaLabel: `Model: ${label}`,
      name: 'toggleModelMenu',
      onBlur: 'handleBlur',
      onClick: 'handleClick',
      onFocus: 'handleFocus',
    },
  )
}

/**
The Model menu: the models with their descriptions, then the effort levels as
one compact row. Arrow keys move the highlight through both and Enter chooses
it. It opens above the composer, see renderComposerPopup.
*/
export const renderModelMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!state.modelMenu.visible) {
    return []
  }
  const items = getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode)
  const selectedIndex = moveModelMenuSelection(state.modelMenu.selectedIndex, 0, items.length)
  const firstEffort = items.findIndex((item) => item.group === 'effort')
  const modelRows = items.slice(0, firstEffort).map((item, index) => renderModelItem(item, index === selectedIndex))
  const effortControl = renderEffortControl(
    items.filter((item) => item.group === 'effort'),
    selectedIndex - firstEffort,
  )
  const ultracodeIndex = items.findIndex((item) => item.group === 'ultracode')
  const ultracodeRow = renderUltracodeItem(items[ultracodeIndex], selectedIndex === ultracodeIndex)
  return [
    div('ClaudeMenu ClaudeModelMenu', [span('ClaudeModelMenuSection', modelMenuTitle), ...modelRows, effortControl, ultracodeRow], {
      ariaActivedescendant: getModelItemId(getModelItemKey(items[selectedIndex])),
      ariaLabel: modelMenuTitle,
      role: 'menu',
      tabIndex: 0,
    }),
  ]
}

/**
The menu of the + button. Like in the Claude Code VS Code extension, it is
small and opens above the composer on the left, and no item is highlighted
until an arrow key is pressed. Arrow keys move the highlight and Enter chooses
it.
*/
export const renderAddMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!state.addMenu.visible) {
    return []
  }
  const selectedIndex = getAddMenuSelectedIndex(state.addMenu.selectedIndex)
  return [
    div(
      'ClaudeMenu ClaudeAddMenu',
      addMenuItems.map((item, index) => renderAddMenuItem(item, index === selectedIndex)),
      {
        ...(selectedIndex !== -1 && { ariaActivedescendant: getAddMenuItemId(addMenuItems[selectedIndex].id) }),
        ariaLabel: addMenuTitle,
        role: 'menu',
        tabIndex: 0,
      },
    ),
  ]
}

export const renderAddButton = (state: Readonly<ClaudeViewState>): TreeNode =>
  element(
    VirtualDomElements.Button,
    state.addMenu.visible || state.pickingFile ? 'ClaudeAddButton ClaudeAddButtonActive' : 'ClaudeAddButton',
    [span('ClaudeVisuallyHidden', addMenuTitle), composerTooltip('Add', isComposerTooltipShown(state, 'toggleAddMenu'))],
    {
      ariaExpanded: state.addMenu.visible,
      ariaHasPopup: 'menu',
      ariaLabel: addMenuTitle,
      name: 'toggleAddMenu',
      onBlur: 'handleBlur',
      onClick: 'handleClick',
      onFocus: 'handleFocus',
    },
  )

/**
The menus of the composer: the / menu, the @ picker, the + menu and the Mode
and Model menus. Like the popups of the Claude Code VS Code extension, they
float in one layer above the composer, with its width, so that opening or
closing a menu moves neither the composer nor the transcript. The layer exists
only while a menu is open. The stylesheet caps its height, and a longer menu
scrolls inside it.
*/
export const renderComposerPopup = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  const menus = [
    ...renderSlashMenu(state),
    ...renderMentionMenu(state),
    ...renderAddMenu(state),
    ...renderPermissionMenu(state),
    ...renderOutputStyleMenu(state),
    ...renderModelMenu(state),
  ]
  if (menus.length === 0) {
    return []
  }
  return [div('ClaudeComposerPopup', menus)]
}

export const renderComposer = (state: Readonly<ClaudeViewState>, now: number): TreeNode => {
  const busy = isBusy(state)
  const backgroundAgentCount = getBackgroundAgentCount(state.entries)
  const stopLabel = state.stopping ? 'Stopping…' : 'Stop'
  const folder = getFolderName(state.cwd)
  const sendDisabled = isPromptBlank(state.prompt)
  // The chip shows the file in the active editor, or its selected lines.
  const activeFile = getActiveContextFile(state) ? state.activeFile : ''
  // Like the Claude Code VS Code extension, the outline of the focused prompt
  // takes the color of the mode, see the stylesheet.
  const modeId = getCurrentPermissionModeId(state.selectedPermissionMode)
  const className = ['ClaudeComposer', `ClaudeComposer-${modeId}`, ...(busy ? ['ClaudeComposerBusy'] : [])].join(' ')
  const submitTooltipShown = isComposerTooltipShown(state, 'submit')
  const stopTooltipShown = isComposerTooltipShown(state, 'stop')
  // Escape hides the tooltips, and so do the open menus, which cover them.
  // The stylesheet hides the tooltips shown by hover too.
  const tooltipsHidden = state.composerTooltipDismissed || isMenuOpen(state)
  const promptField = element(VirtualDomElements.TextArea, 'ClaudeInput', [], {
    ariaLabel: 'Prompt for Claude',
    name: 'prompt',
    onBlur: 'handleBlur',
    onClick: 'handleClick',
    onFocus: 'handleFocus',
    onInput: 'handleInput',
    // Alt+Enter inserts its line break at the caret, see insertPromptLineBreak.
    // Only keys and the mouse move the caret of the user. The selectionchange
    // event also fires when a render sets the value, also while the view is
    // disposed, and the event would then set the context of the disposed view
    // again, so that its keybindings, such as Enter to send, stay active.
    onKeyUp: 'handlePromptSelectionChange',
    onMouseUp: 'handlePromptSelectionChange',
    placeholder: busy ? 'Queue another message…' : 'Ask Claude to do something…',
    title: state.promptHistoryTitle,
    ...(state.promptRevision > 0 && { 'data-prompt-revision': String(state.promptRevision) }),
    value: state.prompt,
  })
  return div(className, [
    // Sending a prompt clears its attachments; the prompt after them keeps
    // its position and focus, see RenderSlot.
    renderSlot(renderComposerAttachments(state.attachments)),
    // The box scrolls the prompt together with the layer of its mention tokens,
    // which follows the prompt, so that the prompt keeps its position.
    div('ClaudeInputBox', [promptField, ...renderPromptMentions(state.prompt, state.promptMentions)]),
    ...(state.error ? [paragraph('ClaudeErrorMessage', state.error)] : []),
    ...(state.info ? [paragraph('ClaudeInfoMessage', state.info)] : []),
    div(tooltipsHidden ? 'ClaudeComposerFooter ClaudeComposerFooterTooltipsHidden' : 'ClaudeComposerFooter', [
      renderAddButton(state),
      renderSlashButton(state),
      ...(folder ? [renderContextPill(folder, state.cwd)] : []),
      ...renderActiveFileChip(activeFile, state.activeSelectionStart, state.activeSelectionEnd),
      ...renderPromptCache(state, now),
      ...(backgroundAgentCount > 0 ? [renderAgentsPill(backgroundAgentCount)] : []),
      ...renderContextUsageIndicator(state.entries, state.settings.contextUsageThreshold),
      div('ClaudeComposerFooterSpacer', []),
      // Like the Claude Code VS Code extension, the Mode button sits next to
      // the send button.
      renderModelButton(state),
      renderPermissionButton(state),
      ...(busy
        ? [
            // A message sent while Claude works waits in the queue.
            composerIconButton('submit', 'Queue message', 'ClaudeIconButton ClaudeQueueButton', submitTooltipShown),
            composerIconButton('stop', stopLabel, 'ClaudeIconButton ClaudeStopButton', stopTooltipShown),
          ]
        : [composerIconButton('submit', 'Send', 'ClaudeIconButton ClaudeSendButton ClaudeSubmitButton', submitTooltipShown, sendDisabled)]),
    ]),
    // Last, so that opening a menu does not shift the prompt or the footer.
    ...renderComposerPopup(state),
  ])
}

export const render = (
  state: Readonly<ClaudeViewState>,
  now: number = Date.now(),
  highlighter: CodeHighlighter = noHighlighter,
): ReturnType<typeof flatten> => {
  const pinnedTodoList = getPinnedTodoList(state.entries)
  // The optional parts before the prompt are in slots, so that the prompt
  // keeps its position, its focus and its caret when they come and go, for
  // example when the todo list of a turn is pinned, see RenderSlot.
  const optionalParts = [
    renderHistory(state, now),
    renderResponseBookmarks(state.responseBookmarksVisible, state.entries, state.bookmarkedResponses),
    renderNotices(state),
  ].map(renderSlot)
  const composerParts = [
    renderJumpToLatest(state),
    renderUsageWarning(state),
    renderPermission(state.permission),
    renderPlan(state.plan, highlighter),
    renderQuestion(state.question),
    pinnedTodoList ? [renderPinnedTodoList(pinnedTodoList, state.pinnedTodosCollapsed)] : [],
  ].map(renderSlot)
  // The card of a /btw side question below the composer is in a slot, so that
  // the dialogs after it keep their positions and focus when it comes and goes.
  const sideQuestionPart = renderSlot(renderSideQuestion(state.sideQuestion, highlighter))
  return flatten(
    div(
      'ClaudeRoot',
      [
        renderHeader(state),
        ...optionalParts,
        renderTranscript(state, now, highlighter),
        ...composerParts,
        renderComposer(state, now),
        sideQuestionPart,
        ...renderDialogs(state),
        // Last, so that opening a menu does not shift the nodes before it. The
        // view is diffed by position, and a shifted prompt would be replaced,
        // losing its focus.
        ...renderMenuBackdrop(state),
      ],
      // claude.transcriptWidth, see claude.css.
      { style: getTranscriptWidthStyle(state.settings.transcriptWidth) },
    ),
  )
}
