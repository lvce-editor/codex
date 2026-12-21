// cspell:ignore ultracode

import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import {
  exists,
  getWorkspaceFolder,
  getWorkspaceUri,
  openSettings,
  openUri,
  setSettingsSearchValue,
  showQuickPick,
  writeFile,
  type ViewContext,
  type ViewEvent,
  type ViewSelection,
  type VirtualDomViewInstance,
} from '@lvce-editor/api'
import type { ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type {
  CliModel,
  ClaudeEntry,
  ErrorKind,
  LoginMethod,
  PendingPermission,
  PermissionDecision,
  PlanDecision,
  RunSnapshot,
  ToolBlock,
} from '../ClaudeTypes/ClaudeTypes.ts'
import { addAttachment } from '../AddAttachment/AddAttachment.ts'
import { addAttachments } from '../AddAttachments/AddAttachments.ts'
import { addChat } from '../AddChat/AddChat.ts'
import { addClosedChatId } from '../AddClosedChatId/AddClosedChatId.ts'
import { addPlanComment } from '../AddPlanComment/AddPlanComment.ts'
import { addPromptHistoryEntry } from '../AddPromptHistoryEntry/AddPromptHistoryEntry.ts'
import { applyChatSnapshot } from '../ApplyChatSnapshot/ApplyChatSnapshot.ts'
import { applyMentionCompletion } from '../ApplyMentionCompletion/ApplyMentionCompletion.ts'
import { applyRunSnapshot } from '../ApplyRunSnapshot/ApplyRunSnapshot.ts'
import { closedAddMenu, openedAddMenu, type AddMenuItemId } from '../Attachments/Attachments.ts'
import { canRetryEntry } from '../CanRetryEntry/CanRetryEntry.ts'
import { canSubmitQuestion } from '../CanSubmitQuestion/CanSubmitQuestion.ts'
import { carryAttachments, takeCarriedAttachments } from '../CarriedAttachments/CarriedAttachments.ts'
import { type ClaudeChat, currentChatId, savedSessionIdPrefix } from '../ChatHistory/ChatHistory.ts'
import { closedModelMenu, findClaudeEffort, findClaudeModel, type ModelMenuGroup } from '../ClaudeModels/ClaudeModels.ts'
import {
  closedContextDialog,
  compactPrompt,
  contextCompactName,
  contextDialogCloseName,
  contextDialogContextKey,
  contextDialogFocusSelector,
  contextRetryName,
} from '../ContextDialog/ContextDialog.ts'
import { createChatId } from '../CreateChatId/CreateChatId.ts'
import { createClaudeClient } from '../CreateClaudeClient/CreateClaudeClient.ts'
import { createCodeHighlighter } from '../CreateCodeHighlighter/CreateCodeHighlighter.ts'
import { createTranscriptScroller } from '../CreateTranscriptScroller/CreateTranscriptScroller.ts'
import { cyclePermissionMode } from '../CyclePermissionMode/CyclePermissionMode.ts'
import { delay } from '../Delay/Delay.ts'
import { moveEffortDrag, startEffortDrag, type EffortDrag } from '../EffortDrag/EffortDrag.ts'
import {
  closedExportDialog,
  copiedExportMessage,
  exportDialogContextKey,
  exportDialogSelector,
  exportDoneName,
  exportNoFolderMessage,
  getSavedExportMessage,
  openExportDialog as createExportDialog,
  setExportDialogError,
} from '../ExportDialog/ExportDialog.ts'
import {
  canSendFeedback,
  closedFeedbackDialog,
  feedbackCancelName,
  feedbackDialogContextKey,
  feedbackDialogFieldName,
  feedbackInputSelector,
  getFeedbackIssueUrl,
  isFeedbackTooLong,
} from '../FeedbackDialog/FeedbackDialog.ts'
import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'
import { findPromptCommand } from '../FindPromptCommand/FindPromptCommand.ts'
import { initialFocusRequest, markFocusRequestReported, requestFocusFor } from '../FocusRequest/FocusRequest.ts'
import { footnoteClickPrefix, isFootnoteElementId } from '../FootnoteIds/FootnoteIds.ts'
import { formatFileReference } from '../FormatFileReference/FormatFileReference.ts'
import { formatPlanFeedback } from '../FormatPlanFeedback/FormatPlanFeedback.ts'
import { getActiveContextFile } from '../GetActiveContextFile/GetActiveContextFile.ts'
import { getActiveEditorSelections } from '../GetActiveEditorSelections/GetActiveEditorSelections.ts'
import { getActiveEditorUri } from '../GetActiveEditorUri/GetActiveEditorUri.ts'
import { getAdjacentChatId } from '../GetAdjacentChatId/GetAdjacentChatId.ts'
import { getBashCopyText } from '../GetBashCopyText/GetBashCopyText.ts'
import { getClaudeSettings } from '../GetClaudeSettings/GetClaudeSettings.ts'
import { getCliResolvedModels } from '../GetCliResolvedModels/GetCliResolvedModels.ts'
import { getClosedChatToReopen } from '../GetClosedChatToReopen/GetClosedChatToReopen.ts'
import { codeBlockCopyPrefix } from '../GetCodeBlockCopyName/GetCodeBlockCopyName.ts'
import { getCodeBlockCopyText } from '../GetCodeBlockCopyText/GetCodeBlockCopyText.ts'
import { getComposerTooltipKeyContext } from '../GetComposerTooltipKeyContext/GetComposerTooltipKeyContext.ts'
import { getDialogKeyContext } from '../GetDialogKeyContext/GetDialogKeyContext.ts'
import { getEntryErrorCopyText } from '../GetEntryErrorCopyText/GetEntryErrorCopyText.ts'
import { getErrorMessage } from '../GetErrorMessage/GetErrorMessage.ts'
import { getExecutable } from '../GetExecutable/GetExecutable.ts'
import { getExportFileName } from '../GetExportFileName/GetExportFileName.ts'
import { getFastModeNotice } from '../GetFastModeNotice/GetFastModeNotice.ts'
import { getForkSource } from '../GetForkSource/GetForkSource.ts'
import { getHistoryItemIds } from '../GetHistoryItemIds/GetHistoryItemIds.ts'
import {
  getHistoryKeyContext,
  historyFilterName,
  historyFilterSelector,
  historyOpenContextKey,
} from '../GetHistoryKeyContext/GetHistoryKeyContext.ts'
import { getInitialPermissionIndex } from '../GetInitialPermissionIndex/GetInitialPermissionIndex.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getLastMessageSelector } from '../GetLastMessageSelector/GetLastMessageSelector.ts'
import { getLineCount } from '../GetLineCount/GetLineCount.ts'
import { getLogsText } from '../GetLogsText/GetLogsText.ts'
import { getMarkdownCodeBlocks } from '../GetMarkdownCodeBlocks/GetMarkdownCodeBlocks.ts'
import { getMentionMenuItems } from '../GetMentionMenuItems/GetMentionMenuItems.ts'
import { getMentionQuery } from '../GetMentionQuery/GetMentionQuery.ts'
import { getMentionSelectedIndex } from '../GetMentionSelectedIndex/GetMentionSelectedIndex.ts'
import { getModelChoice } from '../GetModelChoice/GetModelChoice.ts'
import { getModelCommandArgument } from '../GetModelCommandArgument/GetModelCommandArgument.ts'
import { getModelMenuItems } from '../GetModelMenuItems/GetModelMenuItems.ts'
import { getModelRunOptions } from '../GetModelRunOptions/GetModelRunOptions.ts'
import { getNextEffort } from '../GetNextEffort/GetNextEffort.ts'
import { getNextFocusName } from '../GetNextFocusName/GetNextFocusName.ts'
import { getOutputStyleMenuItems } from '../GetOutputStyleMenuItems/GetOutputStyleMenuItems.ts'
import { getPermissionCliValue } from '../GetPermissionCliValue/GetPermissionCliValue.ts'
import { getPermissionEditPosition } from '../GetPermissionEditPosition/GetPermissionEditPosition.ts'
import { getPermissionKeyContext, permissionOpenContextKey } from '../GetPermissionKeyContext/GetPermissionKeyContext.ts'
import { getPlanKeyContext, planOpenContextKey } from '../GetPlanKeyContext/GetPlanKeyContext.ts'
import { getPlanRows } from '../GetPlanRows/GetPlanRows.ts'
import { getPluginsMessage } from '../GetPluginsMessage/GetPluginsMessage.ts'
import { getPromptCacheExpiresAt } from '../GetPromptCacheExpiresAt/GetPromptCacheExpiresAt.ts'
import { getPromptCacheRefreshDelay } from '../GetPromptCacheRefreshDelay/GetPromptCacheRefreshDelay.ts'
import { getPromptElementId } from '../GetPromptElementId/GetPromptElementId.ts'
import { getPromptHistoryKeyContext } from '../GetPromptHistoryKeyContext/GetPromptHistoryKeyContext.ts'
import { getPromptHistoryTitle } from '../GetPromptHistoryTitle/GetPromptHistoryTitle.ts'
import { getPromptNavigationTarget } from '../GetPromptNavigationTarget/GetPromptNavigationTarget.ts'
import { getPromptWithAttachments } from '../GetPromptWithAttachments/GetPromptWithAttachments.ts'
import { getQuestionAnswers } from '../GetQuestionAnswers/GetQuestionAnswers.ts'
import { getQuestionEnterPick } from '../GetQuestionEnterPick/GetQuestionEnterPick.ts'
import { getQuestionFocusItems } from '../GetQuestionFocusItems/GetQuestionFocusItems.ts'
import { getQuestionKeyContext, questionOpenContextKey } from '../GetQuestionKeyContext/GetQuestionKeyContext.ts'
import { getQuestionNumberPick } from '../GetQuestionNumberPick/GetQuestionNumberPick.ts'
import { getResponseText } from '../GetResponseText/GetResponseText.ts'
import { getRewindItems } from '../GetRewindItems/GetRewindItems.ts'
import { getRunningEntryId } from '../GetRunningEntryId/GetRunningEntryId.ts'
import { getSelectedAddMenuItemId } from '../GetSelectedAddMenuItemId/GetSelectedAddMenuItemId.ts'
import { getSelectedPermissionModeId } from '../GetSelectedPermissionModeId/GetSelectedPermissionModeId.ts'
import { getSelectionLines } from '../GetSelectionLines/GetSelectionLines.ts'
import { getSessionText } from '../GetSessionText/GetSessionText.ts'
import { getPermissionModeCycleKeyContext, getSettingsKeyContext } from '../GetSettingsKeyContext/GetSettingsKeyContext.ts'
import { getSideQuestionPrompt } from '../GetSideQuestionPrompt/GetSideQuestionPrompt.ts'
import { getSideQuestionSource } from '../GetSideQuestionSource/GetSideQuestionSource.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashQuery } from '../GetSlashQuery/GetSlashQuery.ts'
import { getSlashSelectedIndex } from '../GetSlashSelectedIndex/GetSlashSelectedIndex.ts'
import { getTerminalArgs } from '../GetTerminalArgs/GetTerminalArgs.ts'
import { getToolFileTarget } from '../GetToolFileTarget/GetToolFileTarget.ts'
import { getTranscriptEdgeFade, noTranscriptEdgeFade } from '../GetTranscriptEdgeFade/GetTranscriptEdgeFade.ts'
import { getUsageBanner } from '../GetUsageBanner/GetUsageBanner.ts'
import { getVisibleHistorySections } from '../GetVisibleHistorySections/GetVisibleHistorySections.ts'
import { getWorkspaceRelativePath } from '../GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'
import { hasEntryErrorRow } from '../HasEntryErrorRow/HasEntryErrorRow.ts'
import { closedHooksDialog, hooksDialogContextKey, hooksDialogFocusSelector, hooksDocsUrl } from '../HooksDialog/HooksDialog.ts'
import { createInitialState } from '../InitialState/InitialState.ts'
import { insertLineBreak, type PromptSelection } from '../InsertLineBreak/InsertLineBreak.ts'
import { insertMention } from '../InsertMention/InsertMention.ts'
import { insertSlashCommand } from '../InsertSlashCommand/InsertSlashCommand.ts'
import { isAddMenuItemId } from '../IsAddMenuItemId/IsAddMenuItemId.ts'
import { isComposerButtonName } from '../IsComposerButtonName/IsComposerButtonName.ts'
import { isMentionMenuOpen } from '../IsMentionMenuOpen/IsMentionMenuOpen.ts'
import { isMessageActionEnabled } from '../IsMessageActionEnabled/IsMessageActionEnabled.ts'
import { isPlanFilePath } from '../IsPlanFilePath/IsPlanFilePath.ts'
import { isPromptBlank } from '../IsPromptBlank/IsPromptBlank.ts'
import { isSafeLinkUrl } from '../IsSafeLinkUrl/IsSafeLinkUrl.ts'
import { isScrolledToBottom } from '../IsScrolledToBottom/IsScrolledToBottom.ts'
import { isSignInRequired } from '../IsSignInRequired/IsSignInRequired.ts'
import { isSlashEffortSelected } from '../IsSlashEffortSelected/IsSlashEffortSelected.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { isTypedSlashItem } from '../IsTypedSlashItem/IsTypedSlashItem.ts'
import {
  closedMcpDialog,
  mcpDialogCloseName,
  mcpDialogContextKey,
  mcpDialogFocusSelector,
  mcpDocsName,
  mcpDocsUrl,
  mcpRetryName,
} from '../McpDialog/McpDialog.ts'
import { closedMentionMenu, mentionMenuContextKey } from '../MentionMenu/MentionMenu.ts'
import {
  closedMessageMenu,
  isMessageActionId,
  messageActions,
  noMessageActionSelected,
  type ForkSource,
  type MessageActionId,
} from '../MessageActions/MessageActions.ts'
import { moveAddMenuSelection } from '../MoveAddMenuSelection/MoveAddMenuSelection.ts'
import { moveHistorySelection } from '../MoveHistorySelection/MoveHistorySelection.ts'
import { moveMentionSelection } from '../MoveMentionSelection/MoveMentionSelection.ts'
import { getMessageMenuSelectedIndex, moveMessageMenuSelection } from '../MoveMessageMenuSelection/MoveMessageMenuSelection.ts'
import { moveModelMenuRow } from '../MoveModelMenuRow/MoveModelMenuRow.ts'
import { moveModelMenuSelection } from '../MoveModelMenuSelection/MoveModelMenuSelection.ts'
import { movePermissionSelection } from '../MovePermissionSelection/MovePermissionSelection.ts'
import { moveQuestionFocus } from '../MoveQuestionFocus/MoveQuestionFocus.ts'
import { moveSlashSelection } from '../MoveSlashSelection/MoveSlashSelection.ts'
import { needsCommandArgument } from '../NeedsCommandArgument/NeedsCommandArgument.ts'
import { idleSignIn, providerDocsUrl, signInRequiredMessage, upgradeUrl, usageUrl } from '../Notices/Notices.ts'
import { getFirstShownEntry, getInitialFirstShownEntry, getOlderFirstShownEntry, showOlderMessagesName } from '../OlderMessages/OlderMessages.ts'
import { openFileReference } from '../OpenFileReference/OpenFileReference.ts'
import { openPlanFile } from '../OpenPlanFile/OpenPlanFile.ts'
import { openToolFile } from '../OpenToolFile/OpenToolFile.ts'
import { getOpenWebPageErrorMessage } from '../OpenWebPage/OpenWebPage.ts'
import {
  closedOutputStyleMenu,
  outputStyleItemPrefix,
  outputStyleMenuContextKey,
  outputStyleMenuFocusSelector,
} from '../OutputStyles/OutputStyles.ts'
import { parseCodeBlockCopyName } from '../ParseCodeBlockCopyName/ParseCodeBlockCopyName.ts'
import { parseFileReference } from '../ParseFileReference/ParseFileReference.ts'
import { parsePlanLineName } from '../ParsePlanLineName/ParsePlanLineName.ts'
import {
  createPermissionCard,
  findPermissionOption,
  getPermissionCancelAction,
  getPermissionOptions,
  isPermissionScope,
  permissionCardSelector,
  permissionDiffToggleName,
  permissionFeedbackName,
  type PermissionOption,
} from '../PermissionCard/PermissionCard.ts'
import {
  createPlanCard,
  findPlanOption,
  getPlanOptionDecision,
  planCardSelector,
  planCommentName,
  planCommentSelector,
  planFeedbackName,
  planOptions,
  type PlanOption,
} from '../PlanCard/PlanCard.ts'
import { emptyPromptHistory, type PromptHistory } from '../PromptHistory/PromptHistory.ts'
import { addTrailingMention, applyMentionInput, updateMentionRanges } from '../PromptMentions/PromptMentions.ts'
import {
  createQuestionForm,
  getOtherInputSelector,
  isOtherOption,
  questionCardSelector,
  toggleQuestionCollapsedName,
} from '../QuestionForm/QuestionForm.ts'
import { enqueuePrompt, getReturnedComposerState, shouldRunQueueAfter, withoutQueuedPromptAt } from '../QueuedPrompts/QueuedPrompts.ts'
import { recallPromptHistoryDown } from '../RecallPromptHistoryDown/RecallPromptHistoryDown.ts'
import { recallPromptHistoryUp, type RecalledPrompt } from '../RecallPromptHistoryUp/RecallPromptHistoryUp.ts'
import { removeAttachment } from '../RemoveAttachment/RemoveAttachment.ts'
import { removeChat } from '../RemoveChat/RemoveChat.ts'
import { removePlanComment } from '../RemovePlanComment/RemovePlanComment.ts'
import { getCurrentChat, isBusy, isMessageActionBusy, render, type ClaudeViewState } from '../Render/Render.ts'
import { copyCommandPrefix } from '../RenderBashCopyButton/RenderBashCopyButton.ts'
import { getDialogControlSelector } from '../RenderDialog/RenderDialog.ts'
import { getDialogFocusableNames } from '../RenderDialogs/RenderDialogs.ts'
import { copyErrorPrefix } from '../RenderErrorCopyButton/RenderErrorCopyButton.ts'
import { toggleArchivedSessionsName } from '../RenderHistorySection/RenderHistorySection.ts'
import { closeMenusName } from '../RenderMenuBackdrop/RenderMenuBackdrop.ts'
import { removePlanCommentPrefix } from '../RenderPlan/RenderPlan.ts'
import { toggleResponseBookmarksName } from '../RenderResponseBookmarks/RenderResponseBookmarks.ts'
import { canCopyResponse } from '../RenderResponseFooter/RenderResponseFooter.ts'
import { replaceSlashQuery } from '../ReplaceSlashQuery/ReplaceSlashQuery.ts'
import { runInTerminal } from '../RunInTerminal/RunInTerminal.ts'
import { runSideQuestion } from '../RunSideQuestion/RunSideQuestion.ts'
import { selectPlanLines } from '../SelectPlanLines/SelectPlanLines.ts'
import { setQuestionOtherText } from '../SetQuestionOtherText/SetQuestionOtherText.ts'
import { getTranscriptNewOutput } from '../ShouldShowJumpToLatest/ShouldShowJumpToLatest.ts'
import { showErrorLogs } from '../ShowErrorLogs/ShowErrorLogs.ts'
import { showOutput } from '../ShowOutput/ShowOutput.ts'
import { dismissSideQuestionName, getSideQuestionStatus, startSideQuestion, type SideQuestion } from '../SideQuestion/SideQuestion.ts'
import {
  cliCommandPrefix,
  closedSlashMenu,
  helpDocsUrl,
  reportProblemUrl,
  slashCommands,
  slashMenuContextKey,
  slashMenuEffortContextKey,
  type SlashCommandId,
} from '../SlashCommands/SlashCommands.ts'
import { closedStatusPanel, statusPanelCloseName, statusPanelContextKey, statusPanelFocusSelector } from '../StatusPanel/StatusPanel.ts'
import { stepModelMenuEffort } from '../StepModelMenuEffort/StepModelMenuEffort.ts'
import { toggleQuestionOption } from '../ToggleQuestionOption/ToggleQuestionOption.ts'
import { toggleResponseBookmark } from '../ToggleResponseBookmark/ToggleResponseBookmark.ts'
import { tokenizeCodeBlock } from '../TokenizeCodeBlock/TokenizeCodeBlock.ts'
import { toSavedSession } from '../ToSavedSession/ToSavedSession.ts'
import { truncate } from '../Truncate/Truncate.ts'
import { closedUsagePanel, usagePanelContextKey, usagePanelFocusSelector, type UsagePeriodId } from '../UsagePanel/UsagePanel.ts'
import { waitForLogin } from '../WaitForLogin/WaitForLogin.ts'
import { webPageOpener } from '../WebPageOpener/WebPageOpener.ts'
import { TimeoutError, withTimeout } from '../WithTimeout/WithTimeout.ts'
import { writeClipboardText } from '../WriteClipboardText/WriteClipboardText.ts'

export interface ActiveClaudeViewInstance extends VirtualDomViewInstance {
  readonly acceptAddMenu: () => Promise<void>
  readonly acceptHistory: () => Promise<void>
  readonly acceptMentionMenu: () => void
  readonly acceptMessageMenu: () => Promise<void>
  readonly acceptModelMenu: () => void
  readonly acceptOutputStyle: () => void
  readonly acceptPermissionMode: () => void
  readonly acceptSlashMenu: () => Promise<void>
  // Attaches files and folders to the prompt, such as from Add to Claude in
  // the Explorer, and focuses the prompt. Each path is attached once.
  readonly addAttachments: (paths: readonly string[]) => void
  readonly attachFile: () => Promise<void>
  // Denies the edit, like the Escape key.
  readonly cancelPermission: () => Promise<void>
  readonly cancelQuestion: () => Promise<void>
  // Chooses an option of the permission card by its number, from 1 to 3.
  readonly choosePermissionNumber: (number: number) => Promise<void>
  // Chooses an option of the permission card by its id, such as allowAlways.
  readonly choosePermissionOption: (id: string) => Promise<void>
  // Chooses the scope that "Yes, allow … for" saves its rule to, such as userSettings.
  readonly choosePermissionScope: (id: string) => void
  // Chooses a choice of the "Accept this plan?" card.
  readonly choosePlanOption: (id: string) => Promise<void>
  // Chooses the option with the number of a digit key, 1 to 9.
  readonly chooseQuestionNumber: (digit: number) => void
  readonly closeAddMenu: () => void
  readonly closeContextDialog: () => void
  // Closes the Feedback dialog without sending anything.
  // Closes the Export session dialog without copying or saving.
  readonly closeExportDialog: () => void
  readonly closeFeedbackDialog: () => void
  readonly closeHistory: () => void
  readonly closeHooksDialog: () => void
  readonly closeMcpDialog: () => void
  readonly closeMentionMenu: () => void
  // Closes the open menus of the view, see isMenuOpen.
  readonly closeMenus: () => void
  readonly closeMessageMenu: () => void
  readonly closeModelMenu: () => void
  readonly closeOutputStyleMenu: () => void
  readonly closePermissionMenu: () => void
  readonly closeSlashMenu: () => void
  readonly closeStatusPanel: () => void
  readonly closeUsagePanel: () => void
  // Copies the code of one code block of an answer, named by its copy button.
  readonly copyCodeBlock: (name: string) => Promise<void>
  // Copies the whole command of a Bash tool call, see getBashCopyText.
  readonly copyCommand: (toolId: string) => Promise<void>
  // Copies the error text of a failed entry, see getEntryErrorCopyText.
  readonly copyError: (entryId: string) => Promise<void>
  // Copies the Markdown source of the answer of a finished entry.
  readonly copyResponse: (entryId: string) => Promise<void>
  readonly cyclePermissionMode: () => void
  // Hides the chip of the active file, so that the next prompts are sent
  // without it until another file becomes active.
  readonly dismissActiveFile: () => void
  // Hides the tooltip of the focused composer button until another button gets
  // the focus. The button keeps the focus.
  readonly dismissComposerTooltip: () => void
  // Hides the CLI crash banner of an entry. Its partial answer stays.
  readonly dismissError: (entryId: string) => void
  // Focuses the prompt, for example from the editor.
  readonly focusInput: () => void
  // Focuses the last message of the chat, see getLastMessageSelector.
  readonly focusLastMessage: () => void
  readonly getComponentState: () => ClaudeViewState
  // Go to Previous Prompt (delta -1) and Go to Next Prompt (delta 1): scrolls
  // the turn of that prompt to the top of the transcript and focuses the
  // prompt, see getPromptNavigationTarget.
  readonly goToPrompt: (delta: number) => void
  // A press, a move and the release of the pointer on a step of an effort
  // slider, see EffortDrag.
  readonly handleEffortPointerDown: (
    name: unknown,
    clientX: unknown,
    offsetLeft: unknown,
    previousOffsetLeft: unknown,
    nextOffsetLeft: unknown,
  ) => void
  readonly handleEffortPointerMove: (clientX: unknown) => void
  readonly handleEffortPointerUp: (clientX: unknown) => void
  // Clicks in the plan select its lines to comment on, see handlePlanLineClick.
  readonly handlePlanLineClick: (name: unknown) => void
  // A prompt got the focus; offsetTop is where its turn is in the transcript.
  readonly handlePromptFocus: (id: unknown, offsetTop: unknown) => void
  // The caret or the selected text of the prompt field changed, see
  // insertPromptLineBreak.
  readonly handlePromptSelectionChange: (value: unknown, start: unknown, end: unknown) => void
  readonly handleTranscriptScroll: (scrollTop: unknown, scrollHeight: unknown, clientHeight: unknown) => void
  // Adds an @ mention of a workspace relative path to the prompt and focuses it.
  readonly insertFileMention: (path: string) => void
  // Alt+Enter: inserts a line break at the caret of the prompt, like Shift+Enter.
  readonly insertPromptLineBreak: () => void
  // Scrolls the transcript to the turn of a bookmarked answer.
  readonly jumpToBookmark: (entryId: string) => void
  readonly jumpToLatest: () => void
  // Denies the plan, so Claude keeps planning.
  readonly keepPlanning: () => Promise<void>
  // Runs `claude auth logout` and shows the sign-in state, or why it failed.
  readonly logout: () => Promise<void>
  readonly mentionFile: () => Promise<void>
  readonly moveAddMenuSelection: (delta: number) => void
  // Tab and Shift+Tab in a dialog over the chat, which keep the focus in it.
  readonly moveDialogFocus: (delta: number) => void
  readonly moveHistorySelection: (delta: number) => void
  readonly moveMentionSelection: (delta: number) => void
  readonly moveMessageMenuSelection: (delta: number) => void
  readonly moveModelMenuSelection: (delta: number) => void
  readonly moveOutputStyleSelection: (delta: number) => void
  readonly movePermissionFocus: (delta: number) => void
  readonly movePermissionSelection: (delta: number) => void
  readonly movePlanFocus: (delta: number) => void
  readonly moveQuestionFocus: (delta: number) => void
  readonly moveSlashEffort: (delta: number) => void
  readonly moveSlashSelection: (delta: number) => void
  readonly newChat: () => Promise<void>
  // Next Session (1) and Previous Session (-1) open the next or previous chat
  // of the session history.
  readonly openAdjacentChat: (delta: number) => Promise<void>
  // Shows the subagent activity of an Agent tool call, the Open transcript
  // button. Unlike toggleTool, it never hides the activity.
  readonly openAgentTranscript: (toolId: string) => void
  readonly openChat: (id: string) => Promise<void>
  // Writes the failure of an entry to the Claude output channel and shows it.
  readonly openErrorLogs: (entryId: string) => Promise<void>
  // Opens the file of a file reference in a reply, such as src/a.ts:12:5.
  readonly openFileLink: (target: string) => Promise<void>
  readonly openModelMenu: (group?: ModelMenuGroup) => void
  readonly openOutputStyleMenu: () => void
  readonly openPermissionMenu: () => void
  readonly openToolCallFile: (blockId: string) => Promise<void>
  readonly refreshAccount: () => Promise<void>
  readonly removeAttachment: (index: number) => void
  readonly removeQueuedPrompt: (index: number) => void
  readonly renderFocus: (oldContext: Readonly<Record<string, boolean>>, newContext: Readonly<Record<string, boolean>>) => string
  readonly renderScrollPosition: () => readonly [] | readonly [string, number]
  readonly renderSelections: () => readonly ViewSelection[]
  // Reopen Closed Session opens the chat that another chat replaced last.
  readonly reopenClosedChat: () => Promise<void>
  readonly reset: () => Promise<void>
  readonly retryEntry: (entryId: string) => Promise<void>
  readonly runMessageAction: (action: MessageActionId, entryId: string) => Promise<void>
  readonly selectAddMenuItem: (id: AddMenuItemId) => Promise<void>
  readonly selectMentionFile: (path: string) => void
  readonly selectModelOption: (group: ModelMenuGroup, value: string) => void
  readonly selectOutputStyle: (name: string) => void
  readonly selectPermissionMode: (id: string) => void
  readonly selectQuestionOption: (questionIndex: number, optionIndex: number) => void
  readonly selectSlashCommand: (id: string) => Promise<void>
  readonly selectSlashEffort: (value: string) => void
  readonly selectUsagePeriod: (period: UsagePeriodId) => void
  readonly setComponentState: (state: Readonly<ClaudeViewState>) => void
  // Opens the Context usage dialog of the /context command and reads the
  // context usage of the chat.
  readonly showContextUsage: () => Promise<void>
  // Opens the Hooks dialog of the /hooks command and reads the hooks again.
  readonly showHooks: () => Promise<void>
  // Writes the stderr of the Claude CLI processes to the Claude output channel
  // and shows it.
  readonly showLogs: () => Promise<void>
  // Opens the MCP servers dialog of the /mcp command and reads the servers
  // again.
  readonly showMcpServers: () => Promise<void>
  // Arrow Down in the composer, see the prompt history.
  readonly showNewerPrompt: () => void
  // Shows the turns of the open chat before the shown ones, see OlderMessages.
  readonly showOlderMessages: () => void
  // Arrow Up in the composer, see the prompt history.
  readonly showOlderPrompt: () => void
  readonly showStatus: () => Promise<void>
  readonly showUsage: () => Promise<void>
  // Runs `claude auth login` in an integrated terminal and refreshes the
  // account once it is logged in.
  readonly signIn: (method: LoginMethod) => Promise<void>
  // ArrowLeft and ArrowRight in the Model menu change the effort level while
  // the effort row is highlighted.
  readonly stepModelMenuEffort: (delta: number) => void
  readonly stop: () => Promise<void>
  // fromButton: the Send or Queue button was clicked, see submit.
  readonly submit: (fromButton?: boolean) => Promise<void>
  // Chooses the highlighted option of the permission card, or sends the
  // feedback from its field.
  readonly submitPermission: () => Promise<void>
  // Chooses the highlighted plan choice, or sends the feedback from its field.
  readonly submitPlan: () => Promise<void>
  readonly submitQuestion: () => Promise<void>
  readonly toggleAddMenu: () => void
  // Folds or unfolds the Archived sessions group of the session history.
  readonly toggleArchivedSessions: () => void
  readonly toggleBookmark: () => void
  readonly toggleFocusedQuestionOption: () => void
  readonly toggleHistory: () => void
  readonly toggleMessageMenu: (entryId: string) => void
  readonly toggleModelMenu: () => void
  readonly togglePermissionDiff: () => void
  readonly togglePermissionMenu: () => void
  // Opens or closes the scope menu of the always-allow option of the permission card.
  readonly togglePermissionScope: () => void
  // Collapses or expands the pinned todos above the composer.
  readonly togglePinnedTodos: () => void
  // Collapses the question card to its questions, or shows its options again.
  readonly toggleQuestionCollapsed: () => void
  // Adds the answer of a turn to the Bookmarks list of the chat, or removes it.
  readonly toggleResponseBookmark: (entryId: string) => void
  // Opens or closes the Bookmarks list of the bookmarked answers.
  readonly toggleResponseBookmarks: () => void
  // Opens or closes the / menu, see the / button of the composer.
  readonly toggleSlashMenu: () => void
  // Shows or hides the subagent activity of an Agent tool call.
  readonly toggleTool: (toolId: string) => void
  // Clamps or expands a long prompt, see isLongPrompt.
  readonly toggleUserMessage: (entryId: string) => void
}

export const closedPermissionMenu = {
  selectedIndex: 0,
  visible: false,
} as const

export const permissionMenuContextKey = 'claude.permissionMenuFocus'

export const permissionMenuFocusSelector = '.ClaudePermissionMenu'

export const permissionMenuTriggerSelector = '[name="togglePermissionMenu"]'

export const modelMenuContextKey = 'claude.modelMenuFocus'

export const modelMenuFocusSelector = '.ClaudeModelMenu'

export const modelMenuTriggerSelector = '[name="toggleModelMenu"]'

export const addMenuContextKey = 'claude.addMenuFocus'

export const addMenuFocusSelector = '.ClaudeAddMenu'

export const addMenuTriggerSelector = '[name="toggleAddMenu"]'

export const messageMenuContextKey = 'claude.messageMenuFocus'

export const messageMenuFocusSelector = '.ClaudeMessageActionsMenu'

export const inputSelector = '.ClaudeInput'
// The name of the prompt field, see Render.
const promptFieldName = 'prompt'

/**
Environment variables to send with a run, when the setting has any.
*/
export const getEnvironmentOption = (state: Readonly<ClaudeViewState>): { environmentVariables?: Readonly<Record<string, string>> } => {
  const { environmentVariables } = state.settings
  return Object.keys(environmentVariables).length > 0 ? { environmentVariables } : {}
}

const getEventValue = (event: Readonly<ViewEvent>): string => (typeof event.value === 'string' ? event.value : '')

export const getMessageMenuTriggerSelector = (entryId: string): string => `[name="messageActions:${entryId}"]`

export const getRewoundMessage = (prompt: string): string => `Rewound code to before "${truncate(prompt)}".`

export const forkedSessionMessage = 'Forked the conversation into a new chat.'

export const nothingToForkMessage = 'There is no conversation to fork yet.'

export const forkWhileBusyMessage = 'Wait until Claude is done to fork the conversation.'

// The new chat context key flips on every new chat, so the host sees a context
// change even when the state is already empty and focus should always move to
// the prompt.
export const newChatFocusContextKey = 'claude.newChatFocus'

// The click names of items that open a chat.
const openChatClickRegex = /^(?:history|recentSession):/

// Flips when the text field of a chosen Other option should get the focus.
export const questionInputFocusContextKey = 'claude.questionInputFocus'

// Flips when a command such as Go to Previous Prompt focuses an element of the
// transcript.
export const requestedFocusContextKey = 'claude.requestedFocus'

export interface FocusTarget {
  readonly contextKey: string
  readonly menuSelector: string
  readonly triggerSelector: string
}

// The names of the options of the plan and permission cards, see handleEvent.
const cardOptionPrefixes: readonly string[] = ['planOption:', 'permissionDiff:', 'permissionOption:', 'permissionScope:']

export const focusTargets: readonly FocusTarget[] = [
  {
    contextKey: addMenuContextKey,
    menuSelector: addMenuFocusSelector,
    triggerSelector: addMenuTriggerSelector,
  },
  {
    contextKey: permissionMenuContextKey,
    menuSelector: permissionMenuFocusSelector,
    triggerSelector: permissionMenuTriggerSelector,
  },
  {
    contextKey: modelMenuContextKey,
    menuSelector: modelMenuFocusSelector,
    triggerSelector: modelMenuTriggerSelector,
  },
  // The Output style menu returns the focus to the prompt, like the other menus
  // that were opened from the / menu.
  {
    contextKey: outputStyleMenuContextKey,
    menuSelector: outputStyleMenuFocusSelector,
    triggerSelector: inputSelector,
  },
  // The Account & Usage panel opens from the / menu of the prompt, so focus
  // returns to the prompt when it closes.
  {
    contextKey: usagePanelContextKey,
    menuSelector: usagePanelFocusSelector,
    triggerSelector: inputSelector,
  },
  // The Feedback dialog of /feedback and /bug takes the focus, and the prompt
  // gets it back when the dialog closes.
  {
    contextKey: feedbackDialogContextKey,
    menuSelector: feedbackInputSelector,
    triggerSelector: inputSelector,
  },
  // The Export session dialog takes the focus in the same way.
  {
    contextKey: exportDialogContextKey,
    menuSelector: exportDialogSelector,
    triggerSelector: inputSelector,
  },
  // The Hooks dialog opens from the / menu in the same way.
  {
    contextKey: hooksDialogContextKey,
    menuSelector: hooksDialogFocusSelector,
    triggerSelector: inputSelector,
  },
  // The MCP servers dialog opens from the / menu in the same way.
  {
    contextKey: mcpDialogContextKey,
    menuSelector: mcpDialogFocusSelector,
    triggerSelector: inputSelector,
  },
  // The Context usage dialog opens from the / menu in the same way.
  {
    contextKey: contextDialogContextKey,
    menuSelector: contextDialogFocusSelector,
    triggerSelector: inputSelector,
  },
  // The Status panel of the /status command, in the same way.
  {
    contextKey: statusPanelContextKey,
    menuSelector: statusPanelFocusSelector,
    triggerSelector: inputSelector,
  },
  // Like the Claude Code VS Code extension, the question card takes the focus
  // and the prompt gets it back once the questions are answered.
  {
    contextKey: questionOpenContextKey,
    menuSelector: questionCardSelector,
    triggerSelector: inputSelector,
  },
  // The "Accept this plan?" card takes the focus in the same way.
  {
    contextKey: planOpenContextKey,
    menuSelector: planCardSelector,
    triggerSelector: inputSelector,
  },
  // The "Make this edit?" card takes the focus too, so its keys work.
  {
    contextKey: permissionOpenContextKey,
    menuSelector: permissionCardSelector,
    triggerSelector: inputSelector,
  },
  // The session history starts with its search field focused, and the prompt
  // gets the focus back when the history closes.
  {
    contextKey: historyOpenContextKey,
    menuSelector: historyFilterSelector,
    triggerSelector: inputSelector,
  },
]

// Whether a toggle context key flipped. The first context report has no old
// value, so it does not count.
const hasFlipped = (oldContext: Readonly<Record<string, boolean>>, newContext: Readonly<Record<string, boolean>>, key: string): boolean =>
  key in oldContext && oldContext[key] !== newContext[key]

// Returns the selector to focus after a context change. A new chat always
// focuses the prompt, even when the state it produces is unchanged. The first
// context report, when the view opens, has no old value: it focuses
// openSelector, if any.
export const getFocusSelector = (
  oldContext: Readonly<Record<string, boolean>>,
  newContext: Readonly<Record<string, boolean>>,
  messageMenuReturnSelector: string,
  questionInputSelector = '',
  requestedFocusSelector = '',
  openSelector = '',
): string => {
  if (Object.keys(oldContext).length === 0) {
    return openSelector
  }
  // A toggle flips each time that its element should get the focus.
  const toggles: readonly (readonly [string, string])[] = [
    [newChatFocusContextKey, inputSelector],
    [requestedFocusContextKey, requestedFocusSelector],
    [questionInputFocusContextKey, questionInputSelector],
  ]
  const toggle = toggles.find(([key, selector]) => selector && hasFlipped(oldContext, newContext, key))
  if (toggle) {
    return toggle[1]
  }
  for (const target of focusTargets) {
    if (!oldContext[target.contextKey] && newContext[target.contextKey]) {
      return target.menuSelector
    }
  }
  if (!oldContext[messageMenuContextKey] && newContext[messageMenuContextKey]) {
    return messageMenuFocusSelector
  }
  for (const target of focusTargets) {
    if (oldContext[target.contextKey] && !newContext[target.contextKey]) {
      return target.triggerSelector
    }
  }
  if (oldContext[messageMenuContextKey] && !newContext[messageMenuContextKey]) {
    return messageMenuReturnSelector
  }
  return ''
}

/**
The node process starts a run right away; it only writes the prompt to the CLI.
A start that takes much longer means that the connection to the process was
lost, because a call on a lost connection never settles.
*/
export const defaultStartTimeout = 15_000

export const startTimeoutMessage = 'Claude did not respond. Press Enter to send the prompt again.'

// All Claude views share one node process connection, so recreating a view
// (for example after switching the side bar) does not restart that process.
export const clientState: {
  // Creates the client; mock data replaces it, see UseMockData.
  create: (workspaceUri: string) => Promise<ClaudeClient>
  // Whether a view that opens focuses its prompt; mock data can turn it off.
  focusOnOpen: boolean
  generation: number
  promise: Promise<ClaudeClient> | undefined
  // How long the view waits for the node process to start a run.
  startTimeout: number
} = {
  create: (workspaceUri) => createClaudeClient({ workspaceUri }),
  focusOnOpen: true,
  generation: 0,
  promise: undefined,
  startTimeout: defaultStartTimeout,
}

export const createSharedClient = async (generation: number, workspaceUri: string): Promise<ClaudeClient> => {
  try {
    return await clientState.create(workspaceUri)
  } catch (error) {
    // Allow the next prompt to retry starting the node process, unless mock
    // data replaced the client in the meantime.
    if (clientState.generation === generation) {
      clientState.promise = undefined
    }
    throw error
  }
}

export const getSharedClient = (workspaceUri: string): Promise<ClaudeClient> => {
  clientState.promise ||= createSharedClient(clientState.generation, workspaceUri)
  return clientState.promise
}

/**
Forgets a client whose connection was lost, so that the next call connects to
the node process again. A client that was replaced meanwhile stays.
*/
export const dropSharedClient = async (client: ClaudeClient): Promise<void> => {
  const { generation, promise } = clientState
  if (!promise) {
    return
  }
  let current: ClaudeClient
  try {
    current = await promise
  } catch {
    return
  }
  if (current === client && clientState.generation === generation && clientState.promise === promise) {
    clientState.promise = undefined
  }
}

export const activeInstances = new Set<ActiveClaudeViewInstance>()

export const initialAccountTimeout = 2000

// How often the account is read while `claude auth login` runs in the
// terminal, and how long until the Sign in button gives up waiting.
export const signInPollInterval = 3000

export const signInTimeout = 10 * 60 * 1000

export const signInTimeoutMessage = 'Signing in did not finish within 10 minutes.'

export const logoutFailedMessage = 'Could not log out of Claude Code:'

export const signInNotLoggedInMessage = '"claude auth status" still reports that Claude Code is not logged in.'

// There is no event for a changed active editor, so the view asks for it this
// often while it exists, and more rarely when the editor cannot tell.
export const activeFilePollDelay = 500

export const activeFileRetryDelay = 5000

export const createInstance = async (context?: ViewContext): Promise<ActiveClaudeViewInstance> => {
  let state: ClaudeViewState = createInitialState()
  // A new Claude view starts without the attachments of a closed one, see
  // CarriedAttachments.
  takeCarriedAttachments()
  let disposed = false
  let followedRunId = ''
  let accountRequest = 0
  // Incremented for each sign-in, so that only the latest one waits.
  let signInRequest = 0
  let newChatFocusToggle = false
  // The ids of the chats that another chat replaced in the view, closed last
  // at the end, for Reopen Closed Session.
  let closedChatIds: readonly string[] = []
  // The text field of an Other option that gets the focus when it is chosen.
  let questionInputFocusToggle = false
  let questionInputSelector = ''
  // The caret or selected text of the prompt field, as its keyup and mouseup
  // events report it. Alt+Enter inserts its line break there.
  let promptSelection: PromptSelection | undefined
  // Where the next render puts the caret of the prompt field, or -1. Setting
  // the value of the field moves its caret to the end.
  let promptCaret = -1
  // The element of the transcript that a command focuses, see
  // requestedFocusContextKey.
  let focusRequest = initialFocusRequest
  // The id of the prompt that Go to Previous Prompt or Go to Next Prompt
  // focuses. Its focus event scrolls its turn to the top, see
  // handlePromptFocus; other focus events of prompts, such as a click, do not.
  let promptFocusId = ''
  // The name of the control that has the focus, as its focus and blur events
  // report it, so that Tab in a dialog knows where the focus is.
  let focusedName = ''
  const trackFocus = (type: string, name: string): void => {
    if (type === 'focus') {
      focusedName = name
    } else if (name === focusedName && type === 'blur') {
      focusedName = ''
    }
  }
  const requestFocus = (selector: string): void => {
    focusRequest = requestFocusFor(focusRequest, selector)
  }
  // Like the Claude Code VS Code extension, the prompt has the focus after a
  // click on the Send button, which the Queue and Stop buttons replace, so that
  // the next prompt needs no click. After Enter, the prompt keeps its focus,
  // see RenderSlot.
  const focusPromptAfterButton = (fromButton: boolean): void => {
    if (fromButton) {
      requestFocus(inputSelector)
    }
  }
  // The prompts sent in this view. The instance keeps them across New chat
  // and the switches between chats, which replace the state.
  let promptHistory: PromptHistory = emptyPromptHistory
  // Sets the prompt history with the tooltip of the prompt field that shows it.
  const setPromptHistory = (history: PromptHistory): void => {
    promptHistory = history
    state.promptHistoryTitle = getPromptHistoryTitle(history)
  }
  // Questions answered or cancelled in the view. A snapshot read before the
  // answer arrived must not show them again.
  const answeredQuestions = new Set<string>()
  // Plans approved or denied in the view, see answeredQuestions.
  const answeredPlans = new Set<string>()
  const answeredPermissions = new Set<string>()
  // The latest run started in the view, with the model choice it was started
  // with, so that the model its init event reports is shown for that choice.
  let modelChoiceRun = { choice: '', runId: '' }
  // The run of the latest prompt that chose fast mode, so that a model without
  // fast mode is noticed once for it.
  let fastModeRun = { noticed: false, runId: '' }
  // The drag on an effort slider since the pointer went down on one of its
  // steps, see EffortDrag. It stays after the release until the click that
  // follows it, so that click does not choose the pressed step again.
  let effortDrag: EffortDrag | undefined
  // The latest run started with `/model <model>`, like `/model haiku`. Its
  // model becomes the model choice once the CLI completes the run.
  let modelCommandRun = { model: '', runId: '' }
  let sessionsRequest = 0
  let titleRequest = 0
  // The session whose title was asked from the Claude CLI after its first turn.
  // It is asked once per session, so a later turn does not ask again.
  let generatedTitleSession = ''
  let commandsRequest = 0
  // Whether the commands of the Claude CLI were read, or are being read. They
  // are read again for a new chat, for example after skills were added.
  let commandsLoad: 'idle' | 'loaded' | 'loading' = 'idle'
  let statusRequest = 0
  let usageRequest = 0
  let hooksRequest = 0
  let mcpRequest = 0
  let contextRequest = 0
  // Where focus goes when the message actions menu closes: back to its button,
  // or to the prompt input after a fork.
  let messageMenuReturnFocus = ''
  let promptCacheTimer: ReturnType<typeof globalThis.setTimeout> | undefined
  let runElapsedTimer: ReturnType<typeof globalThis.setTimeout> | undefined
  let activeFileTimer: ReturnType<typeof globalThis.setTimeout> | undefined
  let activeFileRequest = 0
  // Whether saved state was restored, so that the view shows an earlier chat.
  let restored = false
  // Incremented for each start of a prompt, and when Stop cancels a start that
  // has not answered, so that only the latest start is shown.
  let startRequest = 0
  // Incremented for each side question and when the side question card
  // closes, so that only the latest side question updates the card.
  let sideQuestionRequest = 0
  // The composer prompt that is being started, so that Enter does not queue
  // it a second time while its start has not answered.
  let startingComposerPrompt = ''
  // The prompt that is being started, until its start answered.
  let pendingStart:
    | { readonly attachments: readonly string[]; readonly cancel: () => void; readonly fromComposer: boolean; readonly prompt: string }
    | undefined
  // The runs that continue while another chat is shown, with the chat in the
  // session history that gets their output, see followBackgroundRun.
  const backgroundRuns = new Map<string, { readonly chatId: string }>()
  // Scrolls the transcript to its last line when the chat changed, while it
  // follows new output, see transcriptScrolledUp.
  const transcriptScroller = createTranscriptScroller()

  // The workspace decides where the node process runs, so read it first.
  const loadWorkspace = async (): Promise<void> => {
    try {
      state.cwd = await getWorkspaceFolder()
    } catch {
      state.cwd = ''
    }
  }

  const workspacePromise = loadWorkspace()

  const getClient = async (): Promise<ClaudeClient> => {
    await workspacePromise
    return getSharedClient(state.cwd)
  }

  const requestRerender = (): void => {
    if (disposed || !context?.requestRerender) {
      return
    }
    globalThis.setTimeout(() => void context.requestRerender(), 0)
  }

  // Fenced code blocks are highlighted in the background; the view rerenders
  // when the tokens of a block are known.
  const codeHighlighter = createCodeHighlighter(tokenizeCodeBlock, requestRerender)

  // Rerenders when the minutes left of the prompt cache change, and once more
  // when it expires.
  const schedulePromptCacheRerender = (): void => {
    globalThis.clearTimeout(promptCacheTimer)
    promptCacheTimer = undefined
    if (disposed) {
      return
    }
    const delayMs = getPromptCacheRefreshDelay(state.promptCacheExpiresAt, Date.now())
    if (delayMs === -1) {
      return
    }
    promptCacheTimer = globalThis.setTimeout(() => {
      promptCacheTimer = undefined
      requestRerender()
      schedulePromptCacheRerender()
    }, delayMs)
  }

  // Rerenders every second while a turn runs, so that its elapsed time counts
  // up. The timer stops once no turn is running.
  const scheduleRunElapsedRerender = (): void => {
    globalThis.clearTimeout(runElapsedTimer)
    runElapsedTimer = undefined
    if (disposed || state.entries.every((entry) => entry.status !== 'running')) {
      return
    }
    runElapsedTimer = globalThis.setTimeout(() => {
      runElapsedTimer = undefined
      requestRerender()
      scheduleRunElapsedRerender()
    }, 1000)
  }

  /**
  Reads the file of the active editor and its selected lines for its chip in
  the composer. Returns whether the editor could tell.
  */
  const refreshActiveFile = async (): Promise<boolean> => {
    const request = ++activeFileRequest
    let activeFile: string
    let selections: readonly number[]
    try {
      await workspacePromise
      const [uri, editorSelections] = await Promise.all([getActiveEditorUri(), getActiveEditorSelections()])
      activeFile = getWorkspaceRelativePath(uri, state.cwd)
      selections = editorSelections
    } catch {
      // The editor is from a version without the active editor, or is closing.
      // The chip stays as it is.
      return false
    }
    if (disposed || request !== activeFileRequest) {
      return true
    }
    const lines = activeFile ? getSelectionLines(selections) : []
    const [selectionStart, selectionEnd] = lines.length === 0 ? [0, 0] : lines
    const fileChanged = activeFile !== state.activeFile
    const selectionChanged = selectionStart !== state.activeSelectionStart || selectionEnd !== state.activeSelectionEnd
    if (!fileChanged && !selectionChanged) {
      return true
    }
    state.activeFile = activeFile
    state.activeSelectionStart = selectionStart
    state.activeSelectionEnd = selectionEnd
    // Like the Claude Code VS Code extension, a dismissed chip comes back for
    // the next file, and for newly selected lines.
    if (fileChanged || selectionStart > 0) {
      state.activeFileDismissed = false
    }
    requestRerender()
    return true
  }

  // Reads the active file again after a delay, until the view is disposed.
  const scheduleActiveFileRefresh = (delayMs: number): void => {
    globalThis.clearTimeout(activeFileTimer)
    activeFileTimer = undefined
    if (disposed) {
      return
    }
    activeFileTimer = globalThis.setTimeout(() => {
      activeFileTimer = undefined
      void refreshActiveFile().then((succeeded) => {
        scheduleActiveFileRefresh(succeeded ? activeFilePollDelay : activeFileRetryDelay)
      })
    }, delayMs)
  }

  /**
  Reads the claude.* settings. There is no event for changed settings, so they
  are read again when the prompt gets the focus and before they are used.
  */
  const loadSettings = async (): Promise<void> => {
    const settings = await getClaudeSettings()
    if (disposed) {
      return
    }
    const changed = JSON.stringify(settings) !== JSON.stringify(state.settings)
    state.settings = settings
    if (changed) {
      requestRerender()
    }
  }

  // A new chat starts in the mode of claude.initialPermissionMode. Without it,
  // the mode chosen last stays, like in the Claude Code VS Code extension.
  const useInitialPermissionMode = (): void => {
    const { initialPermissionMode } = state.settings
    if (initialPermissionMode) {
      state.selectedPermissionMode = initialPermissionMode
    }
  }

  const updateEntry = (runId: string, update: (entry: Readonly<ClaudeEntry>) => ClaudeEntry): void => {
    state.entries = state.entries.map((entry) => (entry.id === runId ? update(entry) : entry))
  }

  const accountErrorKinds: readonly ErrorKind[] = ['notInstalled', 'notLoggedIn']

  // Remembers the model that the CLI resolved the model choice of the run to,
  // such as claude-opus-5-5 for the default model.
  const syncResolvedModel = (snapshot: Readonly<RunSnapshot>): void => {
    const { model } = snapshot
    if (!model || modelChoiceRun.runId !== snapshot.id) {
      return
    }
    const { choice } = modelChoiceRun
    if (state.resolvedModels[choice] !== model) {
      state.resolvedModels = { ...state.resolvedModels, [choice]: model }
    }
  }

  // Like the Claude Code VS Code extension, a prompt in fast mode with a model
  // that has none tells so in short, without an error.
  const syncFastModeNotice = (snapshot: Readonly<RunSnapshot>): void => {
    if (fastModeRun.noticed || fastModeRun.runId !== snapshot.id) {
      return
    }
    const notice = getFastModeNotice(snapshot.fastModeState || '', snapshot.model || '')
    if (!notice) {
      return
    }
    fastModeRun = { ...fastModeRun, noticed: true }
    state.error = ''
    state.info = notice
  }

  // Remembers the run of a prompt in fast mode, for the notice of a model that
  // has none.
  const followFastModeRun = (runId: string, fastMode: boolean): void => {
    fastModeRun = { noticed: false, runId: fastMode ? runId : '' }
  }

  // Like the Claude Code VS Code extension, a `/model <model>` that the CLI
  // completes without an error chooses that model for the next prompts, and
  // the Model button shows it. A failed argument keeps the model choice.
  const syncModelCommand = (snapshot: Readonly<RunSnapshot>): void => {
    if (!modelCommandRun.model || modelCommandRun.runId !== snapshot.id || snapshot.status === 'running') {
      return
    }
    const { model } = modelCommandRun
    modelCommandRun = { model: '', runId: '' }
    if (snapshot.status === 'completed' && !snapshot.error) {
      state.selectedModel = model
    }
  }

  const applySnapshot = (snapshot: Readonly<RunSnapshot>): void => {
    syncResolvedModel(snapshot)
    syncFastModeNotice(snapshot)
    syncModelCommand(snapshot)
    updateEntry(snapshot.id, (entry) => applyRunSnapshot(entry, snapshot))
    if (snapshot.sessionId) {
      state.sessionId = snapshot.sessionId
      // A forked chat continues in its own session from now on.
      state.forkSource = null
    }
    if (snapshot.rateLimit) {
      state.rateLimit = snapshot.rateLimit
    }
    if (snapshot.promptCache) {
      // A response that only reads the cache does not report its lifetime.
      const ttlSeconds = snapshot.promptCache.ttlSeconds || state.promptCacheTtlSeconds
      state.promptCacheTtlSeconds = ttlSeconds
      state.promptCacheExpiresAt = getPromptCacheExpiresAt(snapshot.promptCache, ttlSeconds, Date.now())
      schedulePromptCacheRerender()
    }
    if (accountErrorKinds.includes(snapshot.errorKind)) {
      // The login or installation changed since the account was last read.
      void loadAccount()
    }
    syncQuestion(snapshot)
    syncPlan(snapshot)
    syncPermission(snapshot)
    if (snapshot.status === 'running' || state.activeRunId !== snapshot.id) {
      return
    }
    state.activeRunId = ''
    const stopRequested = state.stopping
    state.stopping = false
    if (!stopRequested && shouldRunQueueAfter(snapshot.status)) {
      runNextQueuedPrompt()
    }
  }

  /**
  Shows the questions of the AskUserQuestion tool that the run waits for, and
  hides them once the run no longer waits for them.
  */
  function syncQuestion(snapshot: Readonly<RunSnapshot>): void {
    const pending = snapshot.status === 'running' ? snapshot.question : null
    if (pending && !answeredQuestions.has(pending.requestId)) {
      if (state.question?.runId !== snapshot.id || state.question.pending.requestId !== pending.requestId) {
        state.question = createQuestionForm(snapshot.id, pending)
      }
      return
    }
    if (state.question?.runId === snapshot.id && !state.question.submitting) {
      state.question = null
    }
  }

  const isQuestionShown = (requestId: string): boolean => state.question?.pending.requestId === requestId

  /**
  Shows the plan of the ExitPlanMode tool that the run waits for the approval
  of, and hides it once the run no longer waits, for example when it was
  stopped.
  */
  function syncPlan(snapshot: Readonly<RunSnapshot>): void {
    const pending = snapshot.status === 'running' ? snapshot.plan || null : null
    if (pending && !answeredPlans.has(pending.requestId)) {
      if (state.plan?.runId !== snapshot.id || state.plan.pending.requestId !== pending.requestId) {
        state.plan = createPlanCard(snapshot.id, pending)
      }
      return
    }
    if (state.plan?.runId === snapshot.id && !state.plan.submitting) {
      state.plan = null
    }
  }

  const isPlanShown = (requestId: string): boolean => state.plan?.pending.requestId === requestId

  // Reads the file of an Edit permission, so that the diff of the card can show
  // line numbers. The card is updated only while it still shows that request.
  const loadPermissionEditPosition = async (pending: Readonly<PendingPermission>): Promise<void> => {
    const editPosition = await getPermissionEditPosition(pending)
    const card = state.permission
    if (!editPosition || card?.pending.requestId !== pending.requestId) {
      return
    }
    state.permission = { ...card, editPosition }
    requestRerender()
  }

  /**
  Shows the tool call that the run waits for the permission of, such as an
  Edit in manual mode, and hides it once the run no longer waits.
  */
  function syncPermission(snapshot: Readonly<RunSnapshot>): void {
    const pending = snapshot.status === 'running' ? snapshot.permission || null : null
    if (pending && !answeredPermissions.has(pending.requestId)) {
      if (state.permission?.runId !== snapshot.id || state.permission.pending.requestId !== pending.requestId) {
        state.permission = createPermissionCard(snapshot.id, pending)
        void loadPermissionEditPosition(pending)
      }
      return
    }
    if (state.permission?.runId === snapshot.id && !state.permission.submitting) {
      state.permission = null
    }
  }

  const isPermissionShown = (requestId: string): boolean => state.permission?.pending.requestId === requestId

  /**
  Sends the decision about the tool call, with what the user told Claude to do
  instead of a denied call. Allowing all edits also switches the view to the
  accept edits mode, like the CLI does for the session.
  */
  const answerPermission = async (decision: PermissionDecision, permissionModeId = '', feedback = '', scope = ''): Promise<void> => {
    const card = state.permission
    if (!card || card.submitting) {
      return
    }
    answeredPermissions.add(card.pending.requestId)
    state.permission = { ...card, submitting: true }
    requestRerender()
    try {
      const client = await getClient()
      await client.answerPermission(card.runId, card.pending.requestId, decision, feedback, scope)
      if (permissionModeId) {
        state.selectedPermissionMode = permissionModeId
      }
    } catch (error) {
      // The run may have ended meanwhile, for example when it was stopped.
      state.error = getErrorMessage(error)
    }
    if (isPermissionShown(card.pending.requestId)) {
      state.permission = null
    }
    requestRerender()
  }

  const choosePermission = async (option: Readonly<PermissionOption>): Promise<void> => {
    // "Yes, allow … for" saves its rule to the chosen scope.
    const scope = option.decision === 'allowAlways' ? state.permission?.scope || '' : ''
    await answerPermission(option.decision, option.id === 'allowAll' ? 'acceptEdits' : '', '', scope)
  }

  // Collapses or expands the diff of the edit. The choices of the card stay.
  const toggleDiffCollapsed = (): void => {
    if (!state.permission) {
      return
    }
    state.permission = { ...state.permission, collapsed: !state.permission.collapsed }
    requestRerender()
  }

  // Opens or closes the scope menu, and chooses a scope of it.
  const toggleScopeMenu = (): void => {
    if (!state.permission) {
      return
    }
    state.permission = { ...state.permission, scopeMenuOpen: !state.permission.scopeMenuOpen }
    requestRerender()
  }

  const selectPermissionScope = (id: string): void => {
    if (!state.permission || !isPermissionScope(id)) {
      return
    }
    state.permission = { ...state.permission, scope: id, scopeMenuOpen: false }
    requestRerender()
  }

  // The choices of the shown permission card, which depend on the tool.
  const getShownPermissionOptions = (): readonly PermissionOption[] => (state.permission ? getPermissionOptions(state.permission.pending) : [])

  // Input, focus and blur of "Tell Claude what to do instead" of the
  // permission card.
  const handlePermissionFeedbackEvent = (event: Readonly<ViewEvent>): void => {
    if (!state.permission) {
      return
    }
    if (event.type === 'input') {
      const hadFeedback = Boolean(state.permission.feedback.trim())
      state.permission = { ...state.permission, feedback: getEventValue(event) }
      // The field keeps its own value; only the send button changes.
      if (hadFeedback !== Boolean(state.permission.feedback.trim())) {
        requestRerender()
      }
    } else if (event.type === 'focus' || event.type === 'blur') {
      state.permission = { ...state.permission, feedbackFocused: event.type === 'focus' }
      if (event.type === 'focus') {
        // The field has the focus in place of the prompt, so Enter sends the
        // feedback instead of the prompt.
        state.composerFocused = false
      }
    }
  }

  // Denies the tool call and tells Claude what to do instead.
  const sendPermissionFeedback = async (): Promise<void> => {
    const feedback = state.permission?.feedback.trim() || ''
    if (feedback) {
      await answerPermission('deny', '', feedback)
    }
  }

  /**
  Sends the decision about the plan. Approving it switches the mode of the
  view too, so that the following prompts run in that mode.
  */
  const answerPlan = async (decision: Readonly<PlanDecision>, permissionModeId = ''): Promise<void> => {
    const card = state.plan
    if (!card || card.submitting) {
      return
    }
    answeredPlans.add(card.pending.requestId)
    state.plan = { ...card, submitting: true }
    requestRerender()
    try {
      const client = await getClient()
      await client.answerPlan(card.runId, card.pending.requestId, decision)
      if (permissionModeId) {
        state.selectedPermissionMode = permissionModeId
      }
    } catch (error) {
      // The run may have ended meanwhile, for example when it was stopped.
      state.error = getErrorMessage(error)
    }
    // Claude can present a revised plan meanwhile.
    if (isPlanShown(card.pending.requestId)) {
      state.plan = null
    }
    requestRerender()
  }

  // The comments and the feedback of the plan card, as one feedback text.
  const getPlanFeedback = (): string => (state.plan ? formatPlanFeedback(state.plan.comments, state.plan.feedback) : '')

  // Keeping planning sends the comments on the plan, if there are any.
  const choosePlan = async (option: Readonly<PlanOption>): Promise<void> => {
    const decision = getPlanOptionDecision(option)
    if (decision.kind === 'keepPlanning' && state.plan && state.plan.comments.length > 0) {
      await answerPlan({ feedback: getPlanFeedback(), kind: 'feedback' })
      return
    }
    await answerPlan(decision, option.permissionModeId)
  }

  // Input, focus and blur of the comment field for the selected plan lines.
  const handlePlanCommentEvent = (event: Readonly<ViewEvent>): void => {
    if (!state.plan) {
      return
    }
    if (event.type === 'input') {
      const hadComment = Boolean(state.plan.commentDraft.trim())
      state.plan = { ...state.plan, commentDraft: getEventValue(event) }
      // The field keeps its own value; only the Comment button changes.
      if (hadComment !== Boolean(state.plan.commentDraft.trim())) {
        requestRerender()
      }
    } else if (event.type === 'focus' || event.type === 'blur') {
      state.plan = { ...state.plan, commentFocused: event.type === 'focus' }
    }
  }

  // Adds the comment to the selected lines. An empty comment is not added.
  const addCommentToPlan = (): void => {
    if (!state.plan || state.plan.submitting) {
      return
    }
    const next = addPlanComment(state.plan)
    if (next === state.plan) {
      return
    }
    // The comment field goes away with the selection, so the card keeps the
    // focus for its keys.
    state.plan = { ...next, commentFocused: false }
    requestFocus(planCardSelector)
    requestRerender()
  }

  // Escape in the comment field drops the comment and the selection.
  const cancelPlanComment = (): void => {
    if (!state.plan) {
      return
    }
    state.plan = { ...state.plan, commentDraft: '', commentFocused: false, selection: null }
    requestFocus(planCardSelector)
    requestRerender()
  }

  /**
  Clicks on the Comment button and the remove buttons of comments. Returns
  whether the click was one of them.
  */
  const handlePlanCommentClick = (name: string): boolean => {
    if (name === 'addPlanComment') {
      addCommentToPlan()
      return true
    }
    if (name.startsWith(removePlanCommentPrefix)) {
      if (state.plan && !state.plan.submitting) {
        state.plan = removePlanComment(state.plan, Number(name.slice(removePlanCommentPrefix.length)))
        requestRerender()
      }
      return true
    }
    return false
  }

  // Input, focus and blur of "Tell Claude what to do instead".
  const handlePlanFeedbackEvent = (event: Readonly<ViewEvent>): void => {
    if (!state.plan) {
      return
    }
    if (event.type === 'input') {
      const hadFeedback = Boolean(state.plan.feedback.trim())
      state.plan = { ...state.plan, feedback: getEventValue(event) }
      // The field keeps its own value; only the send button changes.
      if (hadFeedback !== Boolean(state.plan.feedback.trim())) {
        requestRerender()
      }
    } else if (event.type === 'focus' || event.type === 'blur') {
      state.plan = { ...state.plan, feedbackFocused: event.type === 'focus' }
    }
  }

  // Sends the comments and the text of "Tell Claude what to do instead".
  const sendPlanFeedback = async (): Promise<void> => {
    const feedback = getPlanFeedback()
    if (feedback) {
      await answerPlan({ feedback, kind: 'feedback' })
    }
  }

  // Opens the Feedback dialog of the /feedback and /bug commands.
  const openFeedbackDialog = (): void => {
    state.feedbackDialog = { ...closedFeedbackDialog, visible: true }
    requestRerender()
  }

  // Input, focus and blur of the text field of the Feedback dialog. Only the
  // Send button depends on the text, so the view renders again only when it
  // or the length note changes.
  const handleFeedbackDialogEvent = (event: Readonly<ViewEvent>): void => {
    if (!state.feedbackDialog.visible) {
      return
    }
    if (event.type === 'input') {
      const text = getEventValue(event)
      const { text: before } = state.feedbackDialog
      state.feedbackDialog = { ...state.feedbackDialog, text }
      if (canSendFeedback(before) !== canSendFeedback(text) || isFeedbackTooLong(before) !== isFeedbackTooLong(text)) {
        requestRerender()
      }
    } else if (event.type === 'focus' || event.type === 'blur') {
      state.feedbackDialog = { ...state.feedbackDialog, focused: event.type === 'focus' }
    }
  }

  // Sends the feedback as a new issue, with the text in its body. The dialog
  // closes and the issue page opens in the browser, where the user submits it.
  const sendFeedback = async (): Promise<void> => {
    const { text } = state.feedbackDialog
    if (!canSendFeedback(text)) {
      return
    }
    state.feedbackDialog = closedFeedbackDialog
    requestRerender()
    await openExternalUrl(getFeedbackIssueUrl(reportProblemUrl, text))
  }

  // Typing in the text field of an Other option.
  const updateQuestionOtherText = (questionIndex: number, value: string): void => {
    if (!state.question) {
      return
    }
    const before = canSubmitQuestion(state.question)
    state.question = setQuestionOtherText(state.question, questionIndex, value)
    // The field keeps its own value; only the Submit button changes.
    if (before !== canSubmitQuestion(state.question)) {
      requestRerender()
    }
  }

  // Input, focus and blur of the text field of an Other option.
  const handleQuestionOtherEvent = (event: Readonly<ViewEvent>, questionIndex: number): void => {
    if (event.type === 'input') {
      updateQuestionOtherText(questionIndex, getEventValue(event))
    } else if (state.question && (event.type === 'focus' || event.type === 'blur')) {
      state.question = { ...state.question, otherFocused: event.type === 'focus' }
    }
  }

  // Clicks on the options and the diff toggle of the plan and permission cards, by name.
  const chooseCardOption = async (name: string): Promise<void> => {
    if (name.startsWith('planOption:')) {
      await instance.choosePlanOption(name.slice('planOption:'.length))
    } else if (name.startsWith('permissionScope:')) {
      instance.choosePermissionScope(name.slice('permissionScope:'.length))
    } else if (name === permissionDiffToggleName) {
      instance.togglePermissionDiff()
    } else {
      await instance.choosePermissionOption(name.slice('permissionOption:'.length))
    }
  }

  // Clicks on `questionOption:<question>:<option>`.
  const selectQuestionOptionByName = (rest: string): void => {
    const [questionIndex = '', optionIndex = ''] = rest.split(':', 2)
    instance.selectQuestionOption(Number(questionIndex), Number(optionIndex))
  }

  /**
  Sends the answers to the questions, or cancels them without answers.
  */
  const answerQuestion = async (cancel: boolean): Promise<void> => {
    const form = state.question
    if (!form || form.submitting || (!cancel && !canSubmitQuestion(form))) {
      return
    }
    const answers = cancel ? null : getQuestionAnswers(form)
    answeredQuestions.add(form.pending.requestId)
    state.question = { ...form, submitting: true }
    requestRerender()
    try {
      const client = await getClient()
      await client.answerQuestion(form.runId, form.pending.requestId, answers)
    } catch (error) {
      // The run may have ended meanwhile, for example when it was stopped.
      state.error = getErrorMessage(error)
    }
    // Another question can be shown meanwhile.
    if (isQuestionShown(form.pending.requestId)) {
      state.question = null
    }
    requestRerender()
  }

  const followRun = async (runId: string): Promise<void> => {
    followedRunId = runId
    let version = -1
    try {
      while (!disposed && followedRunId === runId) {
        const client = await getClient()
        const snapshot = await client.readRun(runId, version)
        if (followedRunId !== runId) {
          return
        }
        ;({ version } = snapshot)
        applySnapshot(snapshot)
        // The jump button shows a dot for output that arrives while the
        // transcript is scrolled up.
        state.transcriptNewOutput = getTranscriptNewOutput(state.transcriptNewOutput, state.transcriptScrolledUp, snapshot.status === 'running', true)
        transcriptScroller.scrollToBottom()
        requestRerender()
        if (snapshot.status !== 'running') {
          // The CLI names the session after a turn that completed, so the
          // title is asked only then.
          const completed = snapshot.status === 'completed'
          void loadSessionTitle().then(() => (completed ? generateSessionTitle() : undefined))
          return
        }
      }
    } catch (error) {
      if (followedRunId !== runId) {
        return
      }
      updateEntry(runId, (entry) => ({
        ...entry,
        error: getErrorMessage(error),
        errorKind: 'unknown',
        status: 'failed',
      }))
      if (state.activeRunId === runId) {
        state.activeRunId = ''
        const stopRequested = state.stopping
        state.stopping = false
        if (!stopRequested) {
          runNextQueuedPrompt()
        }
      }
      requestRerender()
    } finally {
      if (followedRunId === runId) {
        followedRunId = ''
      }
    }
  }

  async function loadAccount(): Promise<void> {
    const request = ++accountRequest
    try {
      const client = await getClient()
      const account = await client.getAccount()
      if (disposed || request !== accountRequest) {
        return
      }
      state.account = account
      state.unavailable = ''
      if (account.loggedIn) {
        state.signIn = idleSignIn
        if (state.error === signInRequiredMessage) {
          state.error = ''
        }
      }
    } catch (error) {
      if (disposed || request !== accountRequest) {
        return
      }
      // The node process cannot start, for example in a browser.
      state.unavailable = getErrorMessage(error)
    }
    requestRerender()
  }

  /**
  Ends a sign-in: refreshes the account once the login is done, or shows why
  it failed. The Sign in button stays, so that it can be tried again.
  */
  const finishSignIn = async (client: Readonly<ClaudeClient>, finished: boolean, isCancelled: () => boolean): Promise<void> => {
    const fail = (error: string): void => {
      if (isCancelled()) {
        return
      }
      state.signIn = { error, status: 'failed' }
      requestRerender()
    }
    try {
      if (!finished) {
        const outcome = await waitForLogin({
          delay,
          getAccount: () => client.getAccount(),
          interval: signInPollInterval,
          isCancelled,
          now: Date.now,
          timeout: signInTimeout,
        })
        if (outcome === 'cancelled') {
          return
        }
        if (outcome === 'timeout') {
          fail(signInTimeoutMessage)
          return
        }
      }
      await loadAccount()
      if (state.account && !state.account.loggedIn) {
        fail(state.account.error || signInNotLoggedInMessage)
      }
    } catch (error) {
      fail(getErrorMessage(error))
    }
  }

  // Starts `claude auth login`. The login can take minutes in the terminal,
  // so the account is read in the background meanwhile.
  const signIn = async (method: LoginMethod): Promise<void> => {
    const request = ++signInRequest
    const isCancelled = (): boolean => disposed || request !== signInRequest
    state.signIn = { error: '', status: 'waiting' }
    requestRerender()
    try {
      const client = await getClient()
      const result = await client.login({ cwd: state.cwd, method })
      if (isCancelled()) {
        return
      }
      if (result.error) {
        state.signIn = { error: result.error, status: 'failed' }
        requestRerender()
        return
      }
      if (result.finished) {
        await finishSignIn(client, true, isCancelled)
        return
      }
      void finishSignIn(client, false, isCancelled)
    } catch (error) {
      if (isCancelled()) {
        return
      }
      state.signIn = { error: getErrorMessage(error), status: 'failed' }
      requestRerender()
    }
  }

  /**
  Logs out with `claude auth logout`, like the Logout command of the Claude
  Code VS Code extension, and reads the account again, which shows the sign-in
  notice. A failed logout shows why and keeps the account.
  */
  const logout = async (): Promise<void> => {
    // A sign-in that waits for the terminal does not log in again afterwards.
    signInRequest++
    state.signIn = idleSignIn
    try {
      const client = await getClient()
      const result = await client.logout()
      if (disposed) {
        return
      }
      if (result.error) {
        showError(new Error(`${logoutFailedMessage} ${result.error}`))
        return
      }
    } catch (error) {
      if (disposed) {
        return
      }
      showError(new Error(`${logoutFailedMessage} ${getErrorMessage(error)}`))
      return
    }
    if (state.error.startsWith(logoutFailedMessage)) {
      state.error = ''
    }
    await loadAccount()
  }

  // Shows the stderr of the Claude CLI processes in the Output view, or why
  // it cannot be read, for example when the node process cannot start.
  const showLogs = async (): Promise<void> => {
    let text: string
    try {
      const client = await getClient()
      text = getLogsText(await client.getLogs())
    } catch (error) {
      text = getErrorMessage(error)
    }
    await showOutput(text)
  }

  /**
  Reads the version, models and MCP servers of the Claude CLI for the Status
  panel. The previous report stays visible meanwhile.
  */
  const loadStatus = async (): Promise<void> => {
    const request = ++statusRequest
    try {
      const client = await getClient()
      await loadSettings()
      const report = await client.getStatus({ cwd: state.cwd, ...getEnvironmentOption(state) })
      if (disposed || request !== statusRequest) {
        return
      }
      state.statusPanel = { ...state.statusPanel, error: report.error, loading: false, report }
    } catch (error) {
      if (disposed || request !== statusRequest) {
        return
      }
      // The node process cannot start, or is from a version without /status.
      state.statusPanel = { ...state.statusPanel, error: getErrorMessage(error), loading: false }
    }
    requestRerender()
  }

  // Hides the Status panel. A request that is still running is ignored when it
  // ends.
  const hideStatusPanel = (): void => {
    statusRequest++
    state.statusPanel = { ...state.statusPanel, loading: false, visible: false }
  }

  /**
  Reads the plan usage for the Account & Usage panel with the /usage command
  of the Claude CLI. The previous report stays visible meanwhile.
  */
  const loadUsage = async (): Promise<void> => {
    const request = ++usageRequest
    try {
      const client = await getClient()
      await loadSettings()
      const report = await client.getUsage({ cwd: state.cwd, ...getEnvironmentOption(state) })
      if (disposed || request !== usageRequest) {
        return
      }
      state.usagePanel = { ...state.usagePanel, error: report.error, loading: false, report }
    } catch (error) {
      if (disposed || request !== usageRequest) {
        return
      }
      // The node process cannot start, or is from a version without /usage.
      state.usagePanel = { ...state.usagePanel, error: getErrorMessage(error), loading: false }
    }
    requestRerender()
  }

  /**
  Reads the hooks of the settings of the Claude CLI for the Hooks dialog with
  its get_hooks_listing control request. The previous hooks stay visible
  meanwhile.
  */
  const loadHooks = async (): Promise<void> => {
    const request = ++hooksRequest
    try {
      const client = await getClient()
      await loadSettings()
      const listing = await client.getHooks({ cwd: state.cwd, ...getEnvironmentOption(state) })
      if (disposed || request !== hooksRequest) {
        return
      }
      state.hooksDialog = { ...state.hooksDialog, error: listing.error, listing, loading: false }
    } catch (error) {
      if (disposed || request !== hooksRequest) {
        return
      }
      // The node process cannot start, or is from a version without hooks.
      state.hooksDialog = { ...state.hooksDialog, error: getErrorMessage(error), loading: false }
    }
    requestRerender()
  }

  /**
  Reads the MCP servers of the Claude CLI with their status and tools for the
  MCP servers dialog with its mcp_status control request. The previous
  servers stay visible meanwhile.
  */
  const loadMcpStatus = async (): Promise<void> => {
    const request = ++mcpRequest
    try {
      const client = await getClient()
      await loadSettings()
      const listing = await client.getMcpStatus({ cwd: state.cwd, ...getEnvironmentOption(state) })
      if (disposed || request !== mcpRequest) {
        return
      }
      state.mcpDialog = { ...state.mcpDialog, error: listing.error, listing, loading: false }
    } catch (error) {
      if (disposed || request !== mcpRequest) {
        return
      }
      // The node process cannot start, or is from a version without MCP
      // status.
      state.mcpDialog = { ...state.mcpDialog, error: getErrorMessage(error), loading: false }
    }
    requestRerender()
  }

  // Hides the MCP servers dialog. A request that is still running is ignored
  // when it ends.
  const hideMcpDialog = (): void => {
    mcpRequest++
    state.mcpDialog = { ...state.mcpDialog, loading: false, visible: false }
  }

  // Try again in the error of the MCP servers dialog reads the servers again.
  // The button goes away meanwhile, so the dialog keeps the focus.
  const retryMcpStatus = async (): Promise<void> => {
    if (!state.mcpDialog.visible) {
      return
    }
    state.mcpDialog = { ...state.mcpDialog, error: '', listing: null, loading: true }
    requestFocus(mcpDialogFocusSelector)
    requestRerender()
    await loadMcpStatus()
  }

  /**
  Reads how much of the context window of the chat is used, for the Context
  usage dialog, with the get_context_usage control request of the Claude CLI.
  The CLI resumes the session of the chat with its model.
  */
  const loadContextUsage = async (): Promise<void> => {
    const request = ++contextRequest
    const { sessionId } = state
    const isCurrent = (): boolean => !disposed && request === contextRequest && state.sessionId === sessionId && state.contextDialog.visible
    try {
      const client = await getClient()
      await loadSettings()
      // The model of the chat decides the size of its context window.
      const model = findClaudeModel(state.selectedModel) ? state.selectedModel : ''
      const usage = await client.getContextUsage({ cwd: state.cwd, sessionId, ...getEnvironmentOption(state), ...(model && { model }) })
      if (!isCurrent()) {
        return
      }
      state.contextDialog = { ...state.contextDialog, error: usage.error, loading: false, usage }
    } catch (error) {
      if (!isCurrent()) {
        return
      }
      // The node process cannot start, or is from a version without context
      // usage.
      state.contextDialog = { ...state.contextDialog, error: getErrorMessage(error), loading: false }
    }
    requestRerender()
  }

  // Hides the Context usage dialog. A request that is still running is
  // ignored when it ends.
  const hideContextDialog = (): void => {
    contextRequest++
    state.contextDialog = { ...state.contextDialog, loading: false, visible: false }
  }

  // Try again in the error of the Context usage dialog reads the context usage
  // again. The button goes away meanwhile, so the dialog keeps the focus.
  const retryContextUsage = async (): Promise<void> => {
    if (!state.contextDialog.visible) {
      return
    }
    state.contextDialog = { ...state.contextDialog, error: '', loading: true, usage: null }
    requestFocus(contextDialogFocusSelector)
    requestRerender()
    await loadContextUsage()
  }

  /**
  The Compact button of the Context usage dialog, like in the Claude Code VS
  Code extension: the dialog closes and the /compact command of the CLI is
  sent. While Claude works, the command waits in the queue.
  */
  const compactFromContextDialog = async (): Promise<void> => {
    if (!state.contextDialog.visible) {
      return
    }
    hideContextDialog()
    requestFocus(inputSelector)
    if (isBusy(state)) {
      state.queuedPrompts = enqueuePrompt(state.queuedPrompts, compactPrompt, [])
      requestRerender()
      return
    }
    requestRerender()
    await startPrompt(compactPrompt, [], false)
  }

  /**
  Reads the commands, skills and custom commands of the Claude CLI for the /
  menu. The menu shows the actions of the extension meanwhile, and keeps the
  previous commands when they cannot be read.
  */
  const loadCommands = async (): Promise<void> => {
    if (commandsLoad !== 'idle') {
      return
    }
    commandsLoad = 'loading'
    const request = ++commandsRequest
    let commands: ClaudeViewState['cliCommands'] | undefined
    let models: readonly CliModel[] = []
    let outputStyleList: { readonly outputStyle: string; readonly outputStyles: readonly string[] } | undefined
    try {
      const client = await getClient()
      await loadSettings()
      const {
        commands: listed,
        error,
        models: listedModels,
        outputStyle: listedOutputStyle = '',
        outputStyles: listedOutputStyles = [],
      } = await client.listCommands({ cwd: state.cwd, ...getEnvironmentOption(state) })
      if (!error) {
        commands = listed
        models = listedModels
        outputStyleList = { outputStyle: listedOutputStyle, outputStyles: listedOutputStyles }
      }
    } catch {
      // The node process cannot start, or is from a version without the
      // commands of the CLI.
    }
    if (disposed || request !== commandsRequest) {
      return
    }
    commandsLoad = 'loaded'
    // The models that a prompt resolved come first: they are the ones the CLI
    // used. The models of the initialize response name the rest before a prompt.
    const resolvedModels = { ...getCliResolvedModels(models), ...state.resolvedModels }
    let changed = false
    if (commands && JSON.stringify(commands) !== JSON.stringify(state.cliCommands)) {
      state.cliCommands = commands
      changed = true
    }
    if (JSON.stringify(resolvedModels) !== JSON.stringify(state.resolvedModels)) {
      state.resolvedModels = resolvedModels
      changed = true
    }
    if (
      outputStyleList &&
      (outputStyleList.outputStyle !== state.cliOutputStyle || JSON.stringify(outputStyleList.outputStyles) !== JSON.stringify(state.outputStyles))
    ) {
      state.cliOutputStyle = outputStyleList.outputStyle
      state.outputStyles = outputStyleList.outputStyles
      changed = true
    }
    if (changed) {
      requestRerender()
    }
  }

  /**
  Reads the saved sessions of the Claude CLI in the workspace folder, such as
  chats started with `claude` in a terminal. The node process reads them where
  the CLI runs, which is the remote host for remote workspaces.
  */
  const loadSessions = async (): Promise<void> => {
    const request = ++sessionsRequest
    state.loadingSessions = true
    requestRerender()
    try {
      const client = await getClient()
      await loadSettings()
      const sessions = await client.listSessions(state.cwd, getEnvironmentOption(state))
      if (disposed || request !== sessionsRequest) {
        return
      }
      const now = Date.now()
      state.savedSessions = sessions.map((session) => toSavedSession(session, now))
    } catch {
      // The node process cannot start, or is from a version without saved
      // sessions. The history still shows the chats of this view.
    }
    if (disposed || request !== sessionsRequest) {
      return
    }
    state.loadingSessions = false
    requestRerender()
  }

  /**
  Reads the title that the Claude CLI gave the session of the open chat, like
  the title that the Claude Code VS Code extension shows below its tab. The CLI
  generates it from the first prompt, and /rename changes it. Until then, the
  header shows the first prompt.
  */
  async function loadSessionTitle(): Promise<void> {
    const { sessionId } = state
    if (!sessionId) {
      return
    }
    const request = ++titleRequest
    let title: string
    try {
      const client = await getClient()
      await loadSettings()
      title = await client.getSessionTitle(state.cwd, sessionId, getEnvironmentOption(state))
    } catch {
      // The node process is from a version without session titles, or the
      // session was deleted. The header keeps the current title.
      return
    }
    if (!title || disposed || request !== titleRequest || state.sessionId !== sessionId || title === state.title) {
      return
    }
    state.title = title
    requestRerender()
  }

  /**
  Asks the Claude CLI for a title for the open chat, from its first prompt, when
  the first turn is done and the CLI has not named the session yet. Like the
  Claude Code VS Code extension, the title then replaces the first prompt in the
  header and in the session history. It is asked once per session, and a title
  that is already shown, such as a name given with /rename, is kept. When the
  request fails, the first prompt stays the title, without an error.
  */
  async function generateSessionTitle(): Promise<void> {
    const { sessionId } = state
    if (!sessionId || generatedTitleSession === sessionId || state.title) {
      return
    }
    generatedTitleSession = sessionId
    const description = state.entries[0]?.prompt || ''
    const request = ++titleRequest
    let title: string
    try {
      const client = await getClient()
      await loadSettings()
      title = await client.generateSessionTitle(state.cwd, description, getEnvironmentOption(state))
    } catch {
      // The node process is from a version without generated titles, or the
      // request failed. The header keeps the first prompt.
      return
    }
    if (!title || disposed || request !== titleRequest || state.sessionId !== sessionId || state.title) {
      return
    }
    state.title = title
    requestRerender()
  }

  // The files of the workspace that the Claude CLI lists, without the ignored
  // ones when the settings ask for it.
  const readWorkspaceFiles = async (): Promise<readonly string[]> => {
    const client = await getClient()
    await loadSettings()
    return client.listFiles(state.cwd, {
      respectGitIgnore: state.settings.respectGitIgnore,
    })
  }

  /**
  Lets the user pick a workspace file. Returns an empty string when the
  picker was cancelled.
  */
  const pickWorkspaceFile = async (placeholder: string): Promise<string> => {
    const files = await readWorkspaceFiles()
    if (files.length === 0) {
      throw new Error('There are no files in this workspace to add.')
    }
    const picked = await showQuickPick({
      items: files.map((path) => ({
        description: '',
        label: path,
        value: path,
      })),
      placeholder,
    })
    return typeof picked === 'string' ? picked : ''
  }

  const pickFile = async (placeholder: string, apply: (path: string) => void): Promise<void> => {
    state.addMenu = closedAddMenu
    state.pickingFile = true
    requestRerender()
    try {
      const path = await pickWorkspaceFile(placeholder)
      if (path) {
        apply(path)
        state.error = ''
      }
    } catch (error) {
      state.error = getErrorMessage(error)
    } finally {
      // The + button stays highlighted while its file picker is open.
      state.pickingFile = false
      requestRerender()
    }
  }

  // Moves the open chat into the session history and returns the history.
  // Another chat replaces it in the view, so Reopen Closed Session can open
  // it again. Empty chats are not kept.
  const archiveCurrentChat = (): ClaudeViewState['history'] => {
    const chat = getCurrentChat(state)
    const id = chat.id || createChatId(state.history.map((item) => item.id))
    if (chat.entries.length > 0) {
      closedChatIds = addClosedChatId(closedChatIds, id)
    }
    return addChat(state.history, { ...chat, id })
  }

  // Like the Claude Code VS Code extension, the Claude CLI process of a chat
  // keeps running between prompts. It ends with the chat; a later prompt of
  // the chat resumes the session in a new process.
  const endChatSession = async (sessionId: string): Promise<void> => {
    if (!sessionId) {
      return
    }
    try {
      const client = await getClient()
      await client.endSession(sessionId)
    } catch {
      // The process may already have exited.
    }
  }

  // Stops a run and ends the Claude CLI process of its chat.
  const endChatRun = async (runId: string, sessionId: string): Promise<void> => {
    if (runId) {
      try {
        const client = await getClient()
        await client.stopRun(runId)
      } catch {
        // The run may already have finished.
      }
    }
    await endChatSession(sessionId)
  }

  const updateHistoryChat = (chatId: string, update: (chat: Readonly<ClaudeChat>) => ClaudeChat): void => {
    state.history = state.history.map((chat) => (chat.id === chatId ? update(chat) : chat))
  }

  /**
  Follows a run of a chat in the session history while another chat is shown,
  like the Claude Code VS Code extension, where a task keeps running when
  another one is opened. Its output goes to the chat in the history. When the
  run ends, the Claude CLI process of the chat ends, like at the end of a
  chat. Opening the chat follows the run in the view again, see showChat.
  */
  const followBackgroundRun = async (chatId: string, runId: string): Promise<void> => {
    if (backgroundRuns.has(runId)) {
      return
    }
    const follower = { chatId }
    backgroundRuns.set(runId, follower)
    const isFollowed = (): boolean => !disposed && backgroundRuns.get(runId) === follower
    let version = -1
    let sessionId = state.history.find((chat) => chat.id === chatId)?.sessionId || ''
    try {
      while (isFollowed()) {
        const client = await getClient()
        const snapshot = await client.readRun(runId, version)
        if (!isFollowed()) {
          return
        }
        ;({ version } = snapshot)
        sessionId = snapshot.sessionId || sessionId
        updateHistoryChat(chatId, (chat) => applyChatSnapshot(chat, snapshot))
        requestRerender()
        if (snapshot.status !== 'running') {
          return
        }
      }
    } catch (error) {
      if (!isFollowed()) {
        return
      }
      updateHistoryChat(chatId, (chat) => ({
        ...chat,
        entries: chat.entries.map((entry) =>
          entry.id === runId ? { ...entry, error: getErrorMessage(error), errorKind: 'unknown', status: 'failed' } : entry,
        ),
      }))
      requestRerender()
    } finally {
      if (isFollowed()) {
        backgroundRuns.delete(runId)
        if (sessionId !== state.sessionId) {
          void endChatSession(sessionId)
        }
      }
    }
  }

  // Shows a chat, keeping the history, workspace, login, usage limit and
  // chosen mode. Those belong to the account rather than to a chat.
  const showChat = (
    chat: Readonly<
      Pick<ClaudeViewState, 'bookmarked' | 'bookmarkedResponses' | 'chatId' | 'chatUpdatedAt' | 'entries' | 'forkSource' | 'sessionId' | 'title'>
    >,
    history: ClaudeViewState['history'],
  ): void => {
    followedRunId = ''
    // A running turn keeps running when another chat is shown. Its chat in the
    // history is the one with the entries of the open chat.
    const backgroundRunId = state.activeRunId
    const backgroundChat = backgroundRunId ? history.find((item) => item.entries === state.entries) : undefined
    if (backgroundChat) {
      void followBackgroundRun(backgroundChat.id, backgroundRunId)
    } else if (state.sessionId !== chat.sessionId) {
      void endChatSession(state.sessionId)
    }
    // Prompts still queued belong to the chat they were typed in, so they go
    // back to the composer instead of being sent to the new chat.
    const returned = getReturnedComposerState(state.queuedPrompts)
    state = {
      ...createInitialState(),
      ...chat,
      account: state.account,
      activeFile: state.activeFile,
      activeFileDismissed: state.activeFileDismissed,
      activeSelectionEnd: state.activeSelectionEnd,
      activeSelectionStart: state.activeSelectionStart,
      attachments: returned.attachments,
      cliCommands: state.cliCommands,
      cwd: state.cwd,
      dismissedErrors: state.dismissedErrors,
      dismissedUsageWarning: state.dismissedUsageWarning,
      // Like the Claude Code VS Code extension, a long chat shows its latest
      // turns; Show older messages shows the others.
      firstShownEntry: getInitialFirstShownEntry(chat.entries.length),
      history,
      loadingSessions: state.loadingSessions,
      prompt: returned.prompt,
      rateLimit: state.rateLimit,
      savedSessions: state.savedSessions,
      selectedPermissionMode: state.selectedPermissionMode,
      // Like the Thinking switch of the Claude Code VS Code extension, the
      // switch is not part of a chat, so new and opened chats keep it.
      selectedThinking: state.selectedThinking,
      settings: state.settings,
      unavailable: state.unavailable,
    }
    // The view follows the running turn of the opened chat again.
    const runningId = getRunningEntryId(chat.entries)
    if (runningId) {
      backgroundRuns.delete(runningId)
      state.activeRunId = runningId
      scheduleRunElapsedRerender()
      void followRun(runningId)
    }
    transcriptScroller.scrollToBottom()
    schedulePromptCacheRerender()
    requestRerender()
  }

  /**
  Restores the files that Claude changed since the prompt. Returns whether it
  succeeded.
  */
  const rewindCode = async (entry: Readonly<ClaudeEntry>): Promise<boolean> => {
    const { promptId, sessionId } = entry
    if (!promptId || !sessionId) {
      return false
    }
    state.rewinding = true
    state.error = ''
    state.info = ''
    requestRerender()
    try {
      const client = await getClient()
      await loadSettings()
      await client.rewindFiles({
        cwd: state.cwd,
        promptId,
        sessionId,
        ...getEnvironmentOption(state),
      })
      state.info = getRewoundMessage(entry.prompt)
      return true
    } catch (error) {
      state.error = getErrorMessage(error)
      return false
    } finally {
      state.rewinding = false
      requestRerender()
    }
  }

  /**
  Opens a copy of the chat before the prompt, with the prompt in the input so
  it can be changed and sent again. The chat itself stays in the session
  history.
  */
  const forkChat = (index: number, forkSource: ForkSource | null): void => {
    // An index after the last prompt forks the whole conversation, see /fork.
    const entry = getItemAt(state.entries, index)
    if (!entry && index !== state.entries.length) {
      return
    }
    const entries = state.entries.slice(0, index)
    showChat(
      {
        bookmarked: false,
        bookmarkedResponses: state.bookmarkedResponses.filter((id) => entries.some((entry) => entry.id === id)),
        chatId: '',
        chatUpdatedAt: entries.at(-1)?.createdAt || 0,
        entries,
        forkSource,
        sessionId: '',
        title: '',
      },
      archiveCurrentChat(),
    )
    state.prompt = entry?.prompt || ''
    state.promptMentions = []
    state.attachments = entry?.attachments || []
    messageMenuReturnFocus = inputSelector
  }

  /**
  Opens a copy of the whole conversation in a new chat, like the /fork command
  of the Claude Code VS Code extension. The first prompt of the copy continues
  the session in a new session; the chat itself stays in the session history.
  */
  const forkConversation = (): void => {
    const index = state.entries.length
    const forkSource = getForkSource(state.entries, index)
    if (index === 0 || forkSource === undefined || isMessageActionBusy(state)) {
      showInfo(isMessageActionBusy(state) ? forkWhileBusyMessage : nothingToForkMessage)
      return
    }
    forkChat(index, forkSource)
    state.info = forkedSessionMessage
    newChatFocusToggle = !newChatFocusToggle
    requestRerender()
  }

  const updateSideQuestion = (request: number, update: (sideQuestion: Readonly<SideQuestion>) => SideQuestion): void => {
    if (disposed || request !== sideQuestionRequest || !state.sideQuestion) {
      return
    }
    state.sideQuestion = update(state.sideQuestion)
    requestRerender()
  }

  /**
  Closes the side question card. A running side question stops.
  */
  const dismissSideQuestion = async (): Promise<void> => {
    const current = state.sideQuestion
    sideQuestionRequest++
    state.sideQuestion = null
    requestRerender()
    if (current?.status === 'running' && current.runId) {
      try {
        const client = await getClient()
        await client.stopRun(current.runId)
      } catch {
        // The run may already have ended.
      }
    }
  }

  /**
  Asks a side question of /btw, like the Side question panel of the Claude
  Code VS Code extension: Claude answers in a separate run that continues the
  conversation of the chat in a new session that is not saved, so the answer
  neither interrupts Claude nor enters the conversation. The answer shows in a
  card below the composer, which replaces an earlier side question.
  */
  const askSideQuestion = async (question: string): Promise<void> => {
    await dismissSideQuestion()
    const request = sideQuestionRequest
    state.sideQuestion = startSideQuestion(question)
    requestRerender()
    try {
      const client = await getClient()
      await loadSettings()
      const source = getSideQuestionSource(state.entries)
      const permissionMode = getPermissionCliValue(state.selectedPermissionMode)
      await runSideQuestion({
        client,
        isCurrent: () => !disposed && request === sideQuestionRequest,
        onSnapshot: (snapshot) => {
          updateSideQuestion(request, (sideQuestion) => ({
            ...sideQuestion,
            answer: getResponseText(snapshot),
            error: snapshot.status === 'failed' ? snapshot.error || 'The side question failed.' : '',
            runId: snapshot.id,
            sessionId: snapshot.sessionId || sideQuestion.sessionId,
            status: getSideQuestionStatus(snapshot.status),
          }))
        },
        options: {
          cwd: state.cwd,
          noSessionPersistence: true,
          prompt: question,
          sessionId: source ? source.sessionId : '',
          ...getEnvironmentOption(state),
          ...(source && { forkSession: true, resumeSessionAt: source.messageId }),
          ...(permissionMode && { permissionMode }),
          ...getModelRunOptions(state.selectedModel, state.selectedEffort, false),
        },
        startTimeout: clientState.startTimeout,
      })
    } catch (error) {
      updateSideQuestion(request, (sideQuestion) => ({ ...sideQuestion, error: getErrorMessage(error), status: 'failed' }))
    }
  }

  // Opens a saved session of the Claude CLI with its messages. A follow-up
  // prompt resumes it.
  const openSavedSession = async (id: string): Promise<void> => {
    const session = state.savedSessions.find((item) => item.id === id)
    if (!session || state.starting) {
      return
    }
    let entries: readonly ClaudeEntry[]
    try {
      const client = await getClient()
      await loadSettings()
      entries = await client.readSession(state.cwd, session.sessionId, getEnvironmentOption(state))
    } catch (error) {
      state.error = getErrorMessage(error)
      state.historyVisible = false
      requestRerender()
      return
    }
    // A prompt that is still starting would be added to the wrong chat.
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- disposed and state.starting can change while the session is read
    if (disposed || state.starting) {
      return
    }
    // A running turn of the open chat keeps running, see showChat.
    showChat(
      {
        bookmarked: false,
        bookmarkedResponses: [],
        chatId: '',
        chatUpdatedAt: session.updatedAt,
        entries,
        forkSource: null,
        sessionId: session.sessionId,
        title: session.title || '',
      },
      archiveCurrentChat(),
    )
  }

  // The bookmark button under an answer, the Bookmarks list and its items.
  // Returns whether the name was one of them.
  const handleResponseBookmarkClick = (name: string): boolean => {
    if (name === toggleResponseBookmarksName) {
      instance.toggleResponseBookmarks()
      return true
    }
    if (name.startsWith('bookmarkResponse:')) {
      instance.toggleResponseBookmark(name.slice('bookmarkResponse:'.length))
      return true
    }
    if (name.startsWith('jumpToBookmark:')) {
      instance.jumpToBookmark(name.slice('jumpToBookmark:'.length))
      return true
    }
    return false
  }

  // A click on a footnote reference or on the back-link of a note. The view
  // focuses the other element, which scrolls it into view inside the
  // transcript; nothing navigates. The id is checked, so a crafted name cannot
  // form another selector.
  const focusFootnote = (id: string): void => {
    if (!isFootnoteElementId(id)) {
      return
    }
    requestFocus(`#${id}`)
    requestRerender()
  }

  // An effort slider can be dragged only while its menu is open.
  const isEffortDragMenuOpen = (drag: Readonly<EffortDrag>): boolean => (drag.menu === 'slash' ? isSlashMenuOpen(state) : state.modelMenu.visible)

  const moveEffortDragTo = (clientX: unknown): void => {
    if (!effortDrag) {
      return
    }
    if (!isEffortDragMenuOpen(effortDrag)) {
      effortDrag = undefined
      return
    }
    const result = moveEffortDrag(effortDrag, clientX)
    if (!result) {
      return
    }
    effortDrag = result.drag
    if (result.value === state.selectedEffort) {
      return
    }
    state.selectedEffort = result.value
    requestRerender()
  }

  // The click on a step that ends a drag on an effort slider. Returns true
  // when the drag chose another level already; the menu then stays open.
  const endEffortDragClick = (): boolean => {
    const drag = effortDrag
    effortDrag = undefined
    if (!drag?.moved) {
      return false
    }
    if (drag.menu === 'slash') {
      instance.focusInput()
    }
    return true
  }

  // A row of the Model menu, such as `modelChoice:model:opus`, or a step of
  // the effort slider of the / menu, such as `slashChoice:effort:high`.
  const selectMenuChoice = (name: string): void => {
    const separator = name.indexOf(':')
    const choice = getModelChoice(name.slice(separator + 1))
    if (!choice) {
      return
    }
    if (choice.group === 'effort' && endEffortDragClick()) {
      return
    }
    if (name.startsWith('modelChoice:')) {
      instance.selectModelOption(choice.group, choice.value)
    } else if (choice.group === 'effort') {
      instance.selectSlashEffort(choice.value)
    }
  }

  // Clicks on items of lists, such as `permission:plan`.
  const handlePrefixedClick = async (name: string): Promise<void> => {
    if (name.startsWith('addMenu:')) {
      const id = name.slice('addMenu:'.length)
      if (isAddMenuItemId(id)) {
        // The file picker stays open until the user chooses a file, so do not
        // hold up other events of this view meanwhile.
        void instance.selectAddMenuItem(id)
      }
    } else if (name.startsWith('slash:')) {
      // Like the file picker, a command can wait for the user, so do not hold
      // up other events of this view meanwhile.
      void instance.selectSlashCommand(name.slice('slash:'.length))
    } else if (name.startsWith('modelChoice:') || name.startsWith('slashChoice:')) {
      selectMenuChoice(name)
    } else if (name.startsWith('permission:')) {
      instance.selectPermissionMode(name.slice('permission:'.length))
    } else if (name.startsWith(outputStyleItemPrefix)) {
      instance.selectOutputStyle(name.slice(outputStyleItemPrefix.length))
    } else if (name.startsWith('removeAttachment:')) {
      instance.removeAttachment(Number(name.slice('removeAttachment:'.length)))
    } else if (openChatClickRegex.test(name)) {
      // Items of the session history and recent sessions of the empty state,
      // such as `history:chat-1` or `recentSession:session:abc`.
      await instance.openChat(name.slice(name.indexOf(':') + 1))
    } else if (name.startsWith('messageActions:')) {
      instance.toggleMessageMenu(name.slice('messageActions:'.length))
    } else if (name.startsWith('messageAction:')) {
      const rest = name.slice('messageAction:'.length)
      const separator = rest.indexOf(':')
      const action = rest.slice(0, separator)
      if (separator !== -1 && isMessageActionId(action)) {
        await instance.runMessageAction(action, rest.slice(separator + 1))
      }
    }
  }

  // Clicks on the prompt, on footnotes, such as
  // `footnote:ClaudeFootnote-run-1-0-note-1`, on the Copy command button of a
  // Bash card, such as `copyCommand:tool-1`, on the Open transcript button of
  // an Agent tool call, such as `openAgentTranscript:agent-1`, and on items of
  // lists.
  const handleFootnoteOrPrefixedClick = async (name: string): Promise<void> => {
    if (name === 'prompt') {
      closeHistoryForPromptClick()
      return
    }
    if (name.startsWith('openAgentTranscript:')) {
      instance.openAgentTranscript(name.slice('openAgentTranscript:'.length))
      return
    }
    if (name.startsWith(footnoteClickPrefix)) {
      focusFootnote(name.slice(footnoteClickPrefix.length))
      return
    }
    if (name.startsWith(copyCommandPrefix)) {
      await instance.copyCommand(name.slice(copyCommandPrefix.length))
      return
    }
    await handlePrefixedClick(name)
  }

  // Clicks on the header of an Agent tool call or on Show more of a Write
  // preview, such as `toggleTool:tool-1`, on the toggle of a long prompt, such
  // as `toggleUserMessage:entry-1`, and on items of lists.
  const handleClickWithArgument = async (name: string): Promise<void> => {
    if (name.startsWith('toggleTool:')) {
      instance.toggleTool(name.slice('toggleTool:'.length))
      return
    }
    if (name.startsWith('mention:')) {
      instance.selectMentionFile(name.slice('mention:'.length))
      return
    }
    if (name.startsWith('toggleUserMessage:')) {
      instance.toggleUserMessage(name.slice('toggleUserMessage:'.length))
      return
    }
    if (name.startsWith('dismissError:')) {
      instance.dismissError(name.slice('dismissError:'.length))
      return
    }
    if (name.startsWith('showErrorLogs:')) {
      await instance.openErrorLogs(name.slice('showErrorLogs:'.length))
      return
    }
    if (name.startsWith('removeQueued:')) {
      instance.removeQueuedPrompt(Number(name.slice('removeQueued:'.length)))
      return
    }
    if (name.startsWith('retryEntry:')) {
      await instance.retryEntry(name.slice('retryEntry:'.length))
      return
    }
    if (name.startsWith('openToolFile:')) {
      await instance.openToolCallFile(name.slice('openToolFile:'.length))
      return
    }
    if (name.startsWith('copyResponse:')) {
      await instance.copyResponse(name.slice('copyResponse:'.length))
      return
    }
    if (name.startsWith(copyErrorPrefix)) {
      await instance.copyError(name.slice(copyErrorPrefix.length))
      return
    }
    if (name.startsWith(codeBlockCopyPrefix)) {
      await instance.copyCodeBlock(name)
      return
    }
    if (name.startsWith('fileLink:')) {
      await instance.openFileLink(name.slice('fileLink:'.length))
      return
    }
    if (name.startsWith('link:')) {
      // A link in a reply, such as `link:https://example.com`. The scheme is
      // checked again here, so a crafted name cannot open another scheme.
      const url = name.slice('link:'.length)
      if (isSafeLinkUrl(url)) {
        await openExternalUrl(url)
      }
      return
    }
    await handleFootnoteOrPrefixedClick(name)
  }

  // A button of the composer has the focus or lost it. Another button shows its
  // tooltip again, even after Escape hid the previous one.
  const setComposerButtonFocus = (buttonName: string): void => {
    state.composerButtonFocus = buttonName
    state.composerTooltipDismissed = false
    requestRerender()
  }

  // Reports the focus of the composer buttons, and ignores the other events.
  const handleComposerButtonFocus = (name: string, type: string): void => {
    if (isComposerButtonName(name) && (type === 'focus' || type === 'blur')) {
      setComposerButtonFocus(type === 'focus' ? name : '')
    }
  }

  // The prompt has the focus or lost it. Focus keeps the keys of the composer
  // enabled, so the keybindings are updated when they change.
  const setComposerFocused = async (focused: boolean): Promise<void> => {
    const historyKeysBefore = JSON.stringify(getPromptHistoryKeyContext(state, promptHistory))
    const cycleKeysBefore = JSON.stringify(getPermissionModeCycleKeyContext(state))
    const focusChanged = state.composerFocused !== focused
    state.composerFocused = focused
    // The keys of the composer and of its menus depend on the focus. Rerender
    // at once, so that the keybinding context is updated now and not only after
    // the settings below have loaded: a key pressed in between, for example
    // Enter on a / command, would otherwise use the old context and do nothing.
    if (focusChanged) {
      requestRerender()
    }
    if (focused) {
      // The prompt has the focus, so no composer button shows its tooltip.
      state.composerButtonFocus = ''
      // For example whether Enter sends the prompt.
      await loadSettings()
    }
    // Shift+Tab cycles the mode only while the prompt has the focus, so its key
    // is updated when the focus moves.
    const keysChanged =
      historyKeysBefore !== JSON.stringify(getPromptHistoryKeyContext(state, promptHistory)) ||
      cycleKeysBefore !== JSON.stringify(getPermissionModeCycleKeyContext(state))
    if (keysChanged) {
      requestRerender()
    }
  }

  // A click on the prompt closes a session history that covers it, so typed text
  // does not go to the hidden prompt. Focus does not count: the view also focuses
  // the prompt itself, such as after sending, and that focus can arrive after the
  // history has opened.
  const closeHistoryForPromptClick = (): void => {
    if (!state.historyVisible) {
      return
    }
    state.historyVisible = false
    requestRerender()
  }

  // The @ picker reads the workspace files once per @ that is typed. A read that
  // finishes after the @ was removed is dropped; the next @ reads them again.
  let mentionFilesPending = false
  const loadMentionFiles = async (): Promise<void> => {
    if (mentionFilesPending) {
      return
    }
    mentionFilesPending = true
    let files: readonly string[] = []
    try {
      files = await readWorkspaceFiles()
    } catch (error) {
      state.error = getErrorMessage(error)
    } finally {
      mentionFilesPending = false
    }
    if (getMentionQuery(state.prompt) === undefined) {
      return
    }
    state.mentionFiles = files
    requestRerender()
  }

  // Sets a prompt that ends with an @ mention of the file and its trailing
  // space, which is drawn as a token, see PromptMentions.
  const setPromptWithMention = (prompt: string, path: string): void => {
    state.promptMentions = addTrailingMention(state.prompt, prompt, state.promptMentions, formatFileReference(path))
    state.prompt = prompt
  }

  // Typing changes the prompt in place. The menu is rendered from the prompt,
  // so the view is rerendered only when the menu opens, closes or changes.
  const updatePrompt = (typed: string): void => {
    // Backspace at the end of an @ mention token removes the whole mention, and
    // other edits of a mention turn it into plain text, see PromptMentions.
    const hadMentions = state.promptMentions.length > 0
    const mentionInput = applyMentionInput(state.prompt, typed, state.promptMentions)
    const value = mentionInput.prompt
    const wasOpen = isSlashMenuOpen(state)
    const wasMentionOpen = isMentionMenuOpen(state)
    // The Send button is enabled only while the prompt has text, so it is
    // rendered again when the prompt changes between blank and not blank.
    const sendStateChanged = isPromptBlank(state.prompt) !== isPromptBlank(value)
    const historyKeysBefore = JSON.stringify(getPromptHistoryKeyContext(state, promptHistory))
    // Typing ends browsing the prompt history: the text is no longer a recalled
    // prompt, so Arrow Down shows nothing.
    setPromptHistory({ ...promptHistory, index: -1 })
    // The prompt grows and shrinks with its lines, which changes the height of
    // the transcript above it. While the transcript shows its last line, it
    // keeps showing it.
    const followLines = getLineCount(state.prompt) !== getLineCount(value) && !state.transcriptScrolledUp
    state.prompt = value
    state.promptMentions = mentionInput.mentions
    if (mentionInput.replaced) {
      // The prompt field has the text that was typed, see promptRevision.
      state.promptRevision++
    }
    // Typing ends a menu that the / button opened, see openedByButton.
    state.slashMenu = { ...state.slashMenu, openedByButton: false, selectedIndex: 0 }
    state.mentionMenu = { ...state.mentionMenu, selectedIndex: 0 }
    if (getSlashQuery(value) !== undefined) {
      void loadCommands()
    }
    if (getMentionQuery(value) === undefined) {
      state.mentionFiles = undefined
    } else if (state.mentionFiles === undefined) {
      void loadMentionFiles()
    }
    if (followLines) {
      transcriptScroller.scrollToBottom()
    }
    if (
      // The tokens of the mentions follow the text of the prompt.
      hadMentions ||
      sendStateChanged ||
      followLines ||
      wasOpen ||
      wasMentionOpen ||
      isSlashMenuOpen(state) ||
      isMentionMenuOpen(state) ||
      historyKeysBefore !== JSON.stringify(getPromptHistoryKeyContext(state, promptHistory))
    ) {
      requestRerender()
    }
  }

  // Shows a prompt of the history in the composer. The view is
  // rendered again so that the text field shows it.
  const showRecalledPrompt = (recalled: RecalledPrompt | undefined): void => {
    if (!recalled) {
      return
    }
    setPromptHistory(recalled.history)
    state.prompt = recalled.value
    state.promptMentions = []
    state.slashMenu = { ...state.slashMenu, openedByButton: false, selectedIndex: 0 }
    if (getSlashQuery(recalled.value) !== undefined) {
      void loadCommands()
    }
    // The prompt field has the focus, see promptRevision.
    state.promptRevision++
    requestRerender()
  }

  const showInfo = (info: string): void => {
    state.error = ''
    state.info = info
    requestRerender()
  }

  const showError = (error: unknown): void => {
    state.error = getErrorMessage(error)
    requestRerender()
  }

  // Opens a web page in the browser, such as the help documentation or a link
  // in an answer. A failure is shown below the prompt, which stays usable.
  const openExternalUrl = async (url: string): Promise<void> => {
    try {
      await webPageOpener.open(url)
    } catch (error) {
      showError(getOpenWebPageErrorMessage(url, error))
    }
  }

  // The buttons of the Account & Usage and Status panels and the Hooks, MCP
  // servers and Context usage dialogs.
  const handleDialogClick = async (name: string): Promise<void> => {
    switch (name) {
      case 'closeHooksDialog':
        instance.closeHooksDialog()
        return
      case 'closeUsagePanel':
        instance.closeUsagePanel()
        return
      case contextCompactName:
        await compactFromContextDialog()
        return
      case contextDialogCloseName:
        instance.closeContextDialog()
        return
      case contextRetryName:
        await retryContextUsage()
        return
      case mcpDialogCloseName:
        instance.closeMcpDialog()
        return
      case mcpDocsName:
        await openExternalUrl(mcpDocsUrl)
        return
      case mcpRetryName:
        await retryMcpStatus()
        return
      case 'openHooksDocs':
        await openExternalUrl(hooksDocsUrl)
        return
      case statusPanelCloseName:
        instance.closeStatusPanel()
        return
    }
  }

  // The workspace folder as a uri without a trailing slash, or an empty
  // string when no folder is open.
  const getWorkspaceFolderUri = async (): Promise<string> => {
    const uri = await getWorkspaceUri()
    if (!uri) {
      return ''
    }
    return uri.endsWith('/') ? uri.slice(0, -1) : uri
  }

  // Export session opens a dialog that copies the chat as plain text to the
  // clipboard or saves it to a file, like the Claude Code VS Code extension.
  // Nothing is written into the workspace until the user picks Save to file.
  const openExportDialog = (): void => {
    state.exportDialog = createExportDialog(getSessionText(state.entries, state.cwd))
    requestRerender()
  }

  // Copy to clipboard closes the dialog and confirms below the prompt.
  const copyExport = async (): Promise<void> => {
    const { text, visible } = state.exportDialog
    if (!visible || !text) {
      return
    }
    try {
      await writeClipboardText(text)
      state.exportDialog = closedExportDialog
      showInfo(copiedExportMessage)
    } catch (error) {
      state.exportDialog = setExportDialogError(state.exportDialog, getErrorMessage(error))
      requestRerender()
    }
  }

  // Save to file writes the chat to a new file in the workspace, like the
  // /export command of the Claude CLI. The file is not opened, so it does not
  // become the open file that is attached to the next prompt.
  const saveExport = async (): Promise<void> => {
    const { text, visible } = state.exportDialog
    if (!visible || !text) {
      return
    }
    try {
      const folderUri = await getWorkspaceFolderUri()
      if (!folderUri) {
        state.exportDialog = setExportDialogError(state.exportDialog, exportNoFolderMessage)
        requestRerender()
        return
      }
      const date = new Date()
      let attempt = 1
      while (await exists(`${folderUri}/${getExportFileName(date, attempt)}`)) {
        attempt++
      }
      const fileName = getExportFileName(date, attempt)
      await writeFile(`${folderUri}/${fileName}`, text)
      state.exportDialog = closedExportDialog
      showInfo(getSavedExportMessage(fileName))
    } catch (error) {
      state.exportDialog = setExportDialogError(state.exportDialog, getErrorMessage(error))
      requestRerender()
    }
  }

  // Rewind restores the code and the conversation to before a prompt that
  // the user picks, like the Rewind action of the Claude Code VS Code
  // extension. The chat continues as a fork, with the prompt in the composer.
  const rewind = async (): Promise<void> => {
    const items = getRewindItems(state.entries, isMessageActionBusy(state))
    if (items.length === 0) {
      showInfo(isMessageActionBusy(state) ? 'Wait until Claude is done to rewind.' : 'There is no earlier point to rewind to.')
      return
    }
    const picked = await showQuickPick({
      items: items.map(({ description, label, value }) => ({ description, label, value })),
      placeholder: 'Rewind to before this prompt',
    })
    const item = items.find((candidate) => candidate.value === picked)
    if (item) {
      await instance.runMessageAction(item.action, item.value)
    }
  }

  // Lists the commands, skills and custom commands of the Claude CLI and
  // runs the chosen one, like Slash commands of the Claude Code VS Code
  // extension.
  const browseCommands = async (): Promise<void> => {
    await loadCommands()
    if (state.cliCommands.length === 0) {
      showInfo('The Claude CLI did not list any slash commands.')
      return
    }
    const picked = await showQuickPick({
      items: state.cliCommands.map((command) => ({
        description: command.source ? `${command.description} (${command.source})` : command.description,
        label: `/${command.name}`,
        value: command.name,
      })),
      placeholder: 'Run a slash command',
    })
    // Closing the list without a choice leaves the focus on the page, so the
    // prompt gets it back, like after the menus of the composer.
    instance.focusInput()
    if (typeof picked === 'string' && picked) {
      await selectCliCommand(picked)
    }
  }

  // Instructions opens the CLAUDE.md file of the workspace, which Claude reads
  // at the start of every session. It is created when it is missing.
  const editInstructions = async (): Promise<void> => {
    try {
      const folderUri = await getWorkspaceFolderUri()
      if (!folderUri) {
        showInfo('Open a folder to edit its CLAUDE.md file.')
        return
      }
      const uri = `${folderUri}/CLAUDE.md`
      if (!(await exists(uri))) {
        await writeFile(uri, '')
      }
      await openUri(uri)
    } catch (error) {
      showError(error)
    }
  }

  const openGeneralConfig = async (): Promise<void> => {
    try {
      await openSettings()
      await setSettingsSearchValue('claude.')
    } catch (error) {
      showError(error)
    }
  }

  // Starts the Claude CLI in an integrated terminal, resuming the session of
  // the chat when it has one, like the Open Claude in Terminal action of the
  // Claude Code VS Code extension.
  const startClaudeInTerminal = async (sessionId: string, cwd: string): Promise<void> => {
    try {
      await runInTerminal({ args: getTerminalArgs(sessionId), command: await getExecutable(), cwd })
    } catch (error) {
      showError(error)
    }
  }

  // The terminal opens in the background: the action does not wait for it, so
  // the / menu closes and the view updates while the terminal starts.
  const openInTerminal = (): void => {
    if (!state.cwd) {
      showError(new Error('Open a folder to run Claude in a terminal.'))
      return
    }
    void startClaudeInTerminal(state.sessionId, state.cwd)
  }

  // Lists the plugins that the Claude CLI has installed. The Plugins dialog of
  // the Claude Code VS Code extension is not implemented yet, so the list is
  // shown as an info line of the view.
  const managePlugins = async (): Promise<void> => {
    try {
      const client = await getClient()
      const listing = await client.listPlugins()
      if (listing.error) {
        showError(new Error(listing.error))
        return
      }
      showInfo(getPluginsMessage(listing.plugins))
    } catch (error) {
      showError(error)
    }
  }

  const runSlashAction = async (id: SlashCommandId): Promise<void> => {
    switch (id) {
      case 'accountUsage': {
        await instance.showUsage()
        return
      }
      case 'attachFile': {
        await instance.attachFile()
        return
      }
      case 'bookmarks': {
        if (!state.responseBookmarksVisible) {
          instance.toggleResponseBookmarks()
        }
        return
      }
      case 'browseCommands':
      case 'help': {
        await browseCommands()
        return
      }
      case 'bugReport':
      case 'feedback': {
        openFeedbackDialog()
        return
      }
      case 'clear':
      case 'newChat': {
        await instance.newChat()
        return
      }
      case 'contextUsage': {
        await instance.showContextUsage()
        return
      }
      case 'effort': {
        instance.openModelMenu('effort')
        return
      }
      case 'exportSession': {
        openExportDialog()
        return
      }
      case 'fastMode': {
        // Like /fast of the Claude CLI, the action toggles fast mode for the
        // next prompts of the session. The / menu shows its switch.
        state.selectedFastMode = !state.selectedFastMode
        showInfo(state.selectedFastMode ? 'Fast mode is on.' : 'Fast mode is off.')
        return
      }
      case 'forkSession': {
        forkConversation()
        return
      }
      case 'generalConfig': {
        await openGeneralConfig()
        return
      }
      case 'helpDocs': {
        await openExternalUrl(helpDocsUrl)
        return
      }
      case 'hooks': {
        await instance.showHooks()
        return
      }
      case 'instructions': {
        await editInstructions()
        return
      }
      case 'managePlugins': {
        await managePlugins()
        return
      }
      case 'mcpServers': {
        await instance.showMcpServers()
        return
      }
      case 'mentionFile': {
        await instance.mentionFile()
        return
      }
      case 'modes': {
        instance.openPermissionMenu()
        return
      }
      case 'openInTerminal': {
        openInTerminal()
        return
      }
      case 'outputStyle': {
        instance.openOutputStyleMenu()
        return
      }
      case 'reportProblem': {
        await openExternalUrl(reportProblemUrl)
        return
      }
      case 'resumeSession': {
        if (!state.historyVisible) {
          instance.toggleHistory()
        }
        return
      }
      case 'rewind': {
        await rewind()
        return
      }
      case 'sideQuestion': {
        // The question follows the command, like an argument of a command of
        // the CLI.
        const promptBefore = state.prompt
        state.prompt = insertSlashCommand(state.prompt, '/btw ')
        state.promptMentions = updateMentionRanges(promptBefore, state.prompt, state.promptMentions)
        newChatFocusToggle = !newChatFocusToggle
        requestRerender()
        return
      }
      case 'status': {
        await instance.showStatus()
        return
      }
      case 'switchModel': {
        instance.openModelMenu()
        return
      }
      case 'thinking': {
        // Like the Thinking switch of the Claude Code VS Code extension, it
        // applies to the next prompt.
        state.selectedThinking = !state.selectedThinking
        requestRerender()
        return
      }
      case 'ultracode': {
        // The same switch as the Ultracode row of the Model menu.
        state.selectedUltracode = !state.selectedUltracode
        requestRerender()
        return
      }
    }
  }

  /**
  Sends a command of the Claude CLI as a prompt, like typing it. A command that
  needs an argument, such as /model, is put in the prompt instead, so the user
  can add the argument. A command typed after other text, such as "hello /mod",
  only replaces the slash command being typed, like in the Claude Code VS Code
  extension, and is not sent.
  */
  const selectCliCommand = async (name: string): Promise<void> => {
    const command = state.cliCommands.find((candidate) => candidate.name === name)
    if (!command) {
      return
    }
    state.slashMenu = closedSlashMenu
    const textBefore = replaceSlashQuery(state.prompt, '')
    if (needsCommandArgument(command.argumentHint) || textBefore.trim()) {
      const promptBefore = state.prompt
      state.prompt = insertSlashCommand(state.prompt, `/${command.name} `)
      state.promptMentions = updateMentionRanges(promptBefore, state.prompt, state.promptMentions)
      // The context change requests focus for the prompt, also after a click
      // on the menu.
      newChatFocusToggle = !newChatFocusToggle
      requestRerender()
      return
    }
    state.prompt = `/${command.name}`
    state.promptMentions = []
    await instance.submit()
  }

  // Stops a run whose start answered after the view stopped waiting for it.
  const stopLateRun = async (client: ClaudeClient, runPromise: Readonly<Promise<RunSnapshot>>): Promise<void> => {
    try {
      const snapshot = await runPromise
      if (snapshot.status === 'running') {
        await client.stopRun(snapshot.id)
      }
    } catch {
      // The run did not start, or the connection is lost.
    }
  }

  /**
  Waits until the node process started a run. Returns undefined when Stop
  cancelled the start meanwhile. A run that starts after that is stopped.
  */
  const waitForStart = async (
    client: ClaudeClient,
    runPromise: Readonly<Promise<RunSnapshot>>,
    cancelled: Readonly<Promise<undefined>>,
  ): Promise<RunSnapshot | undefined> => {
    let snapshot: RunSnapshot | undefined
    try {
      snapshot = await withTimeout(Promise.race([runPromise, cancelled]), clientState.startTimeout, startTimeoutMessage)
    } catch (error) {
      if (error instanceof TimeoutError) {
        // A call on a lost connection never settles, so the next prompt
        // connects again.
        void stopLateRun(client, runPromise)
        void dropSharedClient(client)
      }
      throw error
    }
    if (!snapshot) {
      void stopLateRun(client, runPromise)
    }
    return snapshot
  }

  /**
  Adds the turn of a started run to the chat and follows it. Returns whether
  the run already ended, so that the queue goes on.
  */
  const showStartedRun = (
    snapshot: Readonly<RunSnapshot>,
    prompt: string,
    attachments: readonly string[],
    fromComposer: boolean,
    modelChoice: string,
  ): boolean => {
    modelChoiceRun = { choice: modelChoice, runId: snapshot.id }
    modelCommandRun = { model: getModelCommandArgument(prompt), runId: snapshot.id }
    syncResolvedModel(snapshot)
    syncFastModeNotice(snapshot)
    syncModelCommand(snapshot)
    state.chatUpdatedAt = Date.now()
    state.entries = [
      ...state.entries,
      {
        attachments,
        blocks: snapshot.blocks,
        createdAt: Date.now(),
        error: snapshot.error,
        errorDetail: snapshot.errorDetail,
        errorKind: snapshot.errorKind,
        id: snapshot.id,
        ...(snapshot.messageId && { messageId: snapshot.messageId }),
        output: snapshot.output,
        prompt,
        ...(snapshot.promptId && { promptId: snapshot.promptId }),
        rateLimit: snapshot.rateLimit,
        ...(snapshot.sessionId && { sessionId: snapshot.sessionId }),
        status: snapshot.status,
      },
    ]
    if (fromComposer) {
      setPromptHistory(addPromptHistoryEntry(promptHistory, prompt))
      // Text typed while the prompt was starting stays.
      if (state.prompt.trim() === prompt) {
        state.prompt = ''
        state.promptMentions = []
      }
      // Keep files attached while the run was starting.
      state.attachments = state.attachments.filter((path) => !attachments.includes(path))
    }
    // Like the Claude Code VS Code extension, a new prompt shows its turn
    // and follows its output, also when the transcript was scrolled up. With
    // claude.scrollToBottomOnSend off, a scrolled up transcript stays where
    // it is; the transcript scrolls only while it follows new output, see
    // scrollToBottom.
    if (state.settings.scrollToBottomOnSend) {
      state.transcriptScrolledUp = false
      state.transcriptNewOutput = false
      state.promptNavigation = null
    }
    transcriptScroller.scrollToBottom()
    if (snapshot.status !== 'running') {
      return shouldRunQueueAfter(snapshot.status)
    }
    // Mock runs reuse the ids of control requests.
    answeredQuestions.clear()
    answeredPlans.clear()
    answeredPermissions.clear()
    state.activeRunId = snapshot.id
    scheduleRunElapsedRerender()
    void followRun(snapshot.id)
    return false
  }

  // Ends the start of a prompt that was not cancelled.
  const endStart = (runEnded: boolean): void => {
    pendingStart = undefined
    startingComposerPrompt = ''
    state.starting = false
    requestRerender()
    if (runEnded) {
      runNextQueuedPrompt()
    }
  }

  // Sends a prompt with the given attachments to the Claude CLI and adds its
  // turn to the chat. The prompt of the composer is cleared only when it was
  // the prompt that was sent.
  const startPrompt = async (prompt: string, attachments: readonly string[], fromComposer: boolean): Promise<void> => {
    const request = ++startRequest
    const cancelled = Promise.withResolvers<undefined>()
    pendingStart = { attachments, cancel: (): void => cancelled.resolve(undefined), fromComposer, prompt }
    startingComposerPrompt = fromComposer ? prompt : ''
    state.starting = true
    state.error = ''
    state.info = ''
    requestRerender()
    // Set when the run ended before it was followed, so the queue goes on.
    let runEnded = false
    try {
      const client = await getClient()
      await loadSettings()
      if (request !== startRequest) {
        // Stop cancelled the start before the prompt was sent.
        return
      }
      const permissionMode = getPermissionCliValue(state.selectedPermissionMode)
      // The first prompt of a forked chat continues the session it was
      // forked from, in a new session.
      const fork = state.sessionId ? null : state.forkSource
      const modelChoice = state.selectedModel
      const fastMode = state.selectedFastMode
      const runPromise = client.startRun({
        cwd: state.cwd,
        prompt: getPromptWithAttachments(prompt, attachments),
        sessionId: fork ? fork.sessionId : state.sessionId,
        ...getEnvironmentOption(state),
        ...(fork && { forkSession: true, resumeSessionAt: fork.messageId }),
        ...(permissionMode && { permissionMode }),
        ...getModelRunOptions(
          modelChoice,
          state.selectedEffort,
          state.selectedUltracode,
          state.selectedOutputStyle,
          state.selectedThinking,
          fastMode,
        ),
      })
      const snapshot = await waitForStart(client, runPromise, cancelled.promise)
      if (snapshot && request === startRequest) {
        followFastModeRun(snapshot.id, fastMode)
        runEnded = showStartedRun(snapshot, prompt, attachments, fromComposer, modelChoice)
      }
    } catch (error) {
      if (request === startRequest) {
        state.error = getErrorMessage(error)
        if (!fromComposer) {
          // The prompt goes back to the front of the queue, so that its text
          // is not lost. It is not sent again automatically, which would retry
          // a failing start.
          state.queuedPrompts = [...enqueuePrompt([], prompt, attachments), ...state.queuedPrompts]
        }
      }
    } finally {
      // A cancelled start was already ended by Stop.
      if (request === startRequest) {
        endStart(runEnded)
      }
    }
  }

  /**
  Stop while a prompt starts: the view stops waiting for the node process, so
  that a start that does not answer cannot keep the view busy. A prompt of the
  composer stays there, and a queued prompt goes back to the front of the
  queue.
  */
  const cancelStart = (): void => {
    const start = pendingStart
    startRequest++
    pendingStart = undefined
    startingComposerPrompt = ''
    state.starting = false
    if (start) {
      start.cancel()
      if (!start.fromComposer) {
        state.queuedPrompts = [...enqueuePrompt([], start.prompt, start.attachments), ...state.queuedPrompts]
      }
    }
    requestRerender()
  }

  /**
  Sends the oldest queued prompt once no run is starting or active. The prompt
  leaves the queue before it is sent, so it runs only once.
  */
  function runNextQueuedPrompt(): void {
    if (disposed || isBusy(state) || state.queuedPrompts.length === 0) {
      return
    }
    const [next, ...rest] = state.queuedPrompts
    state.queuedPrompts = rest
    void startPrompt(next.prompt, next.attachments, false)
  }

  // A prompt sent while Claude works waits in the queue. The composer is
  // cleared, so that the next prompt can be typed.
  const queueComposerPrompt = (prompt: string): void => {
    setPromptHistory(addPromptHistoryEntry(promptHistory, prompt))
    state.queuedPrompts = enqueuePrompt(state.queuedPrompts, prompt, addAttachment(state.attachments, getActiveContextFile(state)))
    state.prompt = ''
    state.promptMentions = []
    state.attachments = []
    state.error = ''
    requestRerender()
  }

  // The ids of the sessions that the session history shows for its filter, in
  // the order that the arrow keys move the highlight through.
  const getVisibleHistoryIds = (): readonly string[] =>
    getHistoryItemIds(
      getVisibleHistorySections(
        state.history,
        getCurrentChat(state),
        Date.now(),
        state.savedSessions,
        state.historyFilter,
        state.settings.archiveInactiveSessions,
        state.archivedSessionsExpanded,
      ),
    )

  // Typing narrows the session history. The highlight goes back to the first
  // session that is shown.
  const updateHistoryFilter = (value: string): void => {
    state.historyFilter = value
    state.historySelectedIndex = 0
    requestRerender()
  }

  // The search field of the session history has the focus while it is open.
  const handleHistoryFilterEvent = (event: Readonly<ViewEvent>): void => {
    if (event.type === 'input') {
      updateHistoryFilter(getEventValue(event))
    } else if (event.type === 'focus') {
      state.composerFocused = false
    }
  }

  // Text fields that handle their own events, by name.
  const fieldEventHandlers = new Map<string, (event: Readonly<ViewEvent>) => void>([
    [planFeedbackName, handlePlanFeedbackEvent],
    [planCommentName, handlePlanCommentEvent],
    [feedbackDialogFieldName, handleFeedbackDialogEvent],
    [permissionFeedbackName, handlePermissionFeedbackEvent],
    [historyFilterName, handleHistoryFilterEvent],
  ])

  // The buttons of the dialogs over the chat and the / button of the
  // composer, by name.
  const buttonClickHandlers = new Map<string, () => Promise<void> | void>([
    ['closeExportDialog', (): void => instance.closeExportDialog()],
    [exportDoneName, (): void => instance.closeExportDialog()],
    ['copyExport', copyExport],
    ['saveExport', saveExport],
    ['closeFeedbackDialog', (): void => instance.closeFeedbackDialog()],
    [feedbackCancelName, (): void => instance.closeFeedbackDialog()],
    ['sendFeedback', sendFeedback],
    ['toggleSlashMenu', (): void => instance.toggleSlashMenu()],
    [toggleQuestionCollapsedName, (): void => instance.toggleQuestionCollapsed()],
    [dismissSideQuestionName, dismissSideQuestion],
  ])

  const instance: ActiveClaudeViewInstance = {
    // Enter chooses the highlighted item. It does nothing while no item is
    // highlighted.
    async acceptAddMenu(): Promise<void> {
      if (!state.addMenu.visible) {
        return
      }
      const id = getSelectedAddMenuItemId(state.addMenu.selectedIndex)
      if (id) {
        await instance.selectAddMenuItem(id)
      }
    },
    // Enter resumes the highlighted session, like clicking it.
    async acceptHistory(): Promise<void> {
      const ids = getVisibleHistoryIds()
      if (state.historyVisible && ids.length > 0) {
        await instance.openChat(ids[moveHistorySelection(state.historySelectedIndex, 0, ids.length)])
      }
    },
    // Enter and Tab insert the highlighted file. Enter does nothing while no
    // file matches, so that it does not send the prompt.
    acceptMentionMenu(): void {
      const items = getMentionMenuItems(state)
      if (items.length === 0) {
        return
      }
      const index = getMentionSelectedIndex(state.mentionMenu.selectedIndex, items.length)
      instance.selectMentionFile(items[index])
    },
    async acceptMessageMenu(): Promise<void> {
      const { entryId, selectedIndex } = state.messageMenu
      const index = getMessageMenuSelectedIndex(selectedIndex)
      if (entryId && index !== noMessageActionSelected) {
        await instance.runMessageAction(messageActions[index].id, entryId)
      }
    },
    acceptModelMenu(): void {
      if (!state.modelMenu.visible) {
        return
      }

      const items = getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode)
      const item = items[moveModelMenuSelection(state.modelMenu.selectedIndex, 0, items.length)]
      instance.selectModelOption(item.group, item.value)
    },
    acceptOutputStyle(): void {
      if (!state.outputStyleMenu.visible) {
        return
      }
      const items = getOutputStyleMenuItems(state.outputStyles, state.selectedOutputStyle, state.cliOutputStyle)
      const item = items[Math.min(Math.max(0, state.outputStyleMenu.selectedIndex), items.length - 1)]
      instance.selectOutputStyle(item.name)
    },
    acceptPermissionMode(): void {
      if (state.permissionMenu.visible) {
        instance.selectPermissionMode(getSelectedPermissionModeId(state.permissionMenu.selectedIndex))
      }
    },
    async acceptSlashMenu(): Promise<void> {
      if (!isSlashMenuOpen(state)) {
        return
      }

      const items = getSlashMenuItems(state)
      // With the "No matching commands" row, Enter sends the typed text, such
      // as /xyz, to the CLI.
      if (items.length === 0) {
        state.slashMenu = { ...closedSlashMenu, dismissedPrompt: state.prompt }
        await instance.submit()
        return
      }
      const item = items[getSlashSelectedIndex(state.slashMenu.selectedIndex, items.length)]
      // Enter never runs a command that only matches the typed text with its
      // description, such as a skill that mentions "cost" for /cost: the
      // prompt is sent instead, like in the Claude Code VS Code extension.
      if (!isTypedSlashItem(item, state.cliCommands, getSlashQuery(state.prompt) ?? '')) {
        state.slashMenu = { ...closedSlashMenu, dismissedPrompt: state.prompt }
        await instance.submit()
        return
      }
      await instance.selectSlashCommand(item.id)
    },
    addAttachments(paths: readonly string[]): void {
      state.attachments = addAttachments(state.attachments, paths)
      state.error = ''
      instance.focusInput()
    },
    async attachFile(): Promise<void> {
      await pickFile('Attach a file', (path) => {
        state.attachments = addAttachment(state.attachments, path)
      })
    },
    async cancelPermission(): Promise<void> {
      const card = state.permission
      if (!card) {
        return
      }
      // Escape in the feedback field clears it; the card stays open and no
      // response is sent.
      if (getPermissionCancelAction(card) === 'clearFeedback') {
        state.permission = { ...card, feedback: '' }
        requestRerender()
        return
      }
      const option = findPermissionOption(card.pending, 'deny')
      if (option) {
        await choosePermission(option)
      }
    },
    async cancelQuestion(): Promise<void> {
      await answerQuestion(true)
    },
    async choosePermissionNumber(number: number): Promise<void> {
      const option = getItemAt(getShownPermissionOptions(), number - 1)
      if (option) {
        await choosePermission(option)
      }
    },
    async choosePermissionOption(id: string): Promise<void> {
      const option = state.permission ? findPermissionOption(state.permission.pending, id) : undefined
      if (option) {
        await choosePermission(option)
      }
    },
    choosePermissionScope(id: string): void {
      selectPermissionScope(id)
    },
    async choosePlanOption(id: string): Promise<void> {
      const option = findPlanOption(id)
      if (option) {
        await choosePlan(option)
      }
    },
    chooseQuestionNumber(digit: number): void {
      const form = state.question
      const pick = form ? getQuestionNumberPick(form, digit) : undefined
      if (pick) {
        instance.selectQuestionOption(pick.questionIndex, pick.optionIndex)
      }
    },
    // Like Escape in the Claude Code VS Code extension, closing a popup returns
    // the focus to the prompt instead of leaving it on the button that opened it.
    closeAddMenu(): void {
      state.addMenu = closedAddMenu
      instance.focusInput()
    },
    closeContextDialog(): void {
      if (!state.contextDialog.visible) {
        return
      }
      hideContextDialog()
      requestRerender()
    },
    // The report stays for the next time the panel opens, while it reads the
    // usage again.
    // Escape, Close and the close button close the dialog.
    closeExportDialog(): void {
      if (!state.exportDialog.visible) {
        return
      }
      state.exportDialog = closedExportDialog
      requestRerender()
    },
    // Escape and Cancel close the dialog without sending the feedback.
    closeFeedbackDialog(): void {
      if (!state.feedbackDialog.visible) {
        return
      }
      state.feedbackDialog = closedFeedbackDialog
      requestRerender()
    },
    // The first Escape clears the search, the next one closes the session
    // history and focuses the prompt. The search keeps the focus while it has a
    // filter.
    closeHistory(): void {
      if (state.historyFilter) {
        state.historyFilter = ''
        state.historySelectedIndex = 0
        requestRerender()
      } else {
        state.historyVisible = false
        instance.focusInput()
      }
    },
    // The hooks stay for the next time the dialog opens, while it reads them
    // again.
    closeHooksDialog(): void {
      if (!state.hooksDialog.visible) {
        return
      }
      hooksRequest++
      state.hooksDialog = { ...state.hooksDialog, loading: false, visible: false }
      requestRerender()
    },
    // The servers stay for the next time the dialog opens, while it reads them
    // again.
    closeMcpDialog(): void {
      if (!state.mcpDialog.visible) {
        return
      }
      hideMcpDialog()
      requestRerender()
    },
    // Keeps the typed text, but hides the picker until the prompt changes.
    closeMentionMenu(): void {
      state.mentionMenu = { ...state.mentionMenu, dismissedPrompt: state.prompt }
      instance.focusInput()
    },
    // A click outside of an open menu closes it, and the prompt keeps its text.
    closeMenus(): void {
      const slashMenuOpen = isSlashMenuOpen(state)
      if (isMentionMenuOpen(state)) {
        state.mentionMenu = { ...state.mentionMenu, dismissedPrompt: state.prompt }
      }
      state.addMenu = closedAddMenu
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.outputStyleMenu = closedOutputStyleMenu
      state.permissionMenu = closedPermissionMenu
      if (slashMenuOpen) {
        state.slashMenu = { ...state.slashMenu, dismissedPrompt: state.prompt, openedByButton: false }
      }
      requestRerender()
    },
    closeMessageMenu(): void {
      state.messageMenu = closedMessageMenu
      requestRerender()
    },
    closeModelMenu(): void {
      state.modelMenu = closedModelMenu
      instance.focusInput()
    },
    closeOutputStyleMenu(): void {
      state.outputStyleMenu = closedOutputStyleMenu
      instance.focusInput()
    },
    closePermissionMenu(): void {
      state.permissionMenu = closedPermissionMenu
      state.modelMenu = closedModelMenu
      instance.focusInput()
    },
    // Keeps the prompt, but hides its menu until the prompt changes.
    closeSlashMenu(): void {
      state.slashMenu = { ...state.slashMenu, dismissedPrompt: state.prompt, openedByButton: false }
      instance.focusInput()
    },
    // The report stays for the next time the panel opens, while it reads the
    // status again.
    closeStatusPanel(): void {
      if (!state.statusPanel.visible) {
        return
      }
      hideStatusPanel()
      requestRerender()
    },
    closeUsagePanel(): void {
      if (!state.usagePanel.visible) {
        return
      }
      usageRequest++
      state.usagePanel = { ...state.usagePanel, loading: false, visible: false }
      requestRerender()
    },
    async copyCodeBlock(name: string): Promise<void> {
      const target = parseCodeBlockCopyName(name)
      if (!target) {
        return
      }
      const entry = state.entries.find((item) => item.id === target.entryId)
      const block = entry?.blocks.at(target.blockIndex)
      if (block?.type !== 'text') {
        return
      }
      // The code is read from the same text as the rendered block, so the
      // number of the copy button is the number of the code block.
      const code = getMarkdownCodeBlocks(block.text).at(target.codeIndex)
      if (!code) {
        return
      }
      try {
        await writeClipboardText(getCodeBlockCopyText(code.lines))
      } catch (error) {
        showError(error)
      }
    },
    async copyCommand(toolId: string): Promise<void> {
      const block = state.entries.flatMap((entry) => entry.blocks).find((item): item is ToolBlock => item.type === 'tool' && item.id === toolId)
      const command = block ? getBashCopyText(block.name, block.input) : ''
      if (!command) {
        return
      }
      try {
        await writeClipboardText(command)
      } catch (error) {
        showError(error)
      }
    },
    async copyError(entryId: string): Promise<void> {
      const entry = state.entries.find((item) => item.id === entryId)
      if (!entry || !hasEntryErrorRow(entry)) {
        return
      }
      try {
        await writeClipboardText(getEntryErrorCopyText(entry, state.account))
      } catch (error) {
        showError(error)
      }
    },
    async copyResponse(entryId: string): Promise<void> {
      const entry = state.entries.find((item) => item.id === entryId)
      // A running answer has no copy button yet; see canCopyResponse.
      if (!entry || !canCopyResponse(entry)) {
        return
      }
      try {
        await writeClipboardText(getResponseText(entry))
      } catch (error) {
        showError(error)
      }
    },
    cyclePermissionMode(): void {
      const { permissionMenu, selectedPermissionMode } = cyclePermissionMode(state)
      state.permissionMenu = permissionMenu
      state.selectedPermissionMode = selectedPermissionMode
      requestRerender()
    },
    dismissActiveFile(): void {
      state.activeFileDismissed = true
      requestRerender()
    },
    dismissComposerTooltip(): void {
      state.composerTooltipDismissed = true
      requestRerender()
    },
    dismissError(entryId: string): void {
      if (!entryId || state.dismissedErrors.includes(entryId)) {
        return
      }
      state.dismissedErrors = [...state.dismissedErrors, entryId]
      requestRerender()
    },
    async dispose(): Promise<void> {
      disposed = true
      signInRequest++
      followedRunId = ''
      // A running side question stops, see runSideQuestion.
      sideQuestionRequest++
      globalThis.clearTimeout(activeFileTimer)
      activeFileTimer = undefined
      codeHighlighter.dispose()
      globalThis.clearTimeout(promptCacheTimer)
      promptCacheTimer = undefined
      globalThis.clearTimeout(runElapsedTimer)
      runElapsedTimer = undefined
      activeInstances.delete(instance)
      // Keep the attachments for Add to Claude, unless another Claude view
      // was created meanwhile.
      if (activeInstances.size === 0) {
        carryAttachments(state.attachments)
      }
      // The runs of other chats and of a side question end with the view as
      // well.
      const runs = [{ runId: state.activeRunId, sessionId: state.sessionId }]
      if (state.sideQuestion?.status === 'running') {
        runs.push({ runId: state.sideQuestion.runId, sessionId: state.sideQuestion.sessionId })
      }
      for (const [runId, { chatId }] of backgroundRuns) {
        runs.push({ runId, sessionId: state.history.find((chat) => chat.id === chatId)?.sessionId || '' })
      }
      backgroundRuns.clear()
      await Promise.all(runs.map(async (run: Readonly<{ runId: string; sessionId: string }>) => endChatRun(run.runId, run.sessionId)))
    },
    focusInput(): void {
      // A command can request focus for another element before the view
      // renders, such as Go to Previous Prompt right after Focus Prompt: the
      // latest request wins, see FocusRequest.
      requestFocus(inputSelector)
      requestRerender()
    },
    focusLastMessage(): void {
      const selector = getLastMessageSelector(state.entries)
      if (!selector) {
        return
      }
      requestFocus(selector)
      requestRerender()
    },
    getComponentState(): ClaudeViewState {
      return state
    },
    getContext(): Readonly<Record<string, boolean>> {
      // A disposed view has no context. An event that arrives while the view is
      // disposed, such as a key up in the prompt, still renders the view, and
      // its context would be set again after the view cleared it. Its
      // keybindings, such as Enter to send, would then stay active.
      if (disposed) {
        return {}
      }
      const { toggle: requestedFocusToggle } = focusRequest
      // The view reports its context on each render, see FocusRequest.
      focusRequest = markFocusRequestReported(focusRequest)
      return {
        [addMenuContextKey]: state.addMenu.visible,
        'claude.chatFocus': true,
        'claude.running': isBusy(state),
        [contextDialogContextKey]: state.contextDialog.visible,
        [exportDialogContextKey]: state.exportDialog.visible,
        [feedbackDialogContextKey]: state.feedbackDialog.visible,
        [hooksDialogContextKey]: state.hooksDialog.visible,
        [mcpDialogContextKey]: state.mcpDialog.visible,
        // The keys of the @ picker work while the prompt has the focus.
        [mentionMenuContextKey]: isMentionMenuOpen(state) && state.composerFocused,
        [messageMenuContextKey]: Boolean(state.messageMenu.entryId),
        [modelMenuContextKey]: state.modelMenu.visible,
        [newChatFocusContextKey]: newChatFocusToggle,
        [outputStyleMenuContextKey]: state.outputStyleMenu.visible,
        [permissionMenuContextKey]: state.permissionMenu.visible,
        [questionInputFocusContextKey]: questionInputFocusToggle,
        [requestedFocusContextKey]: requestedFocusToggle,
        // The keys of the / menu work while the prompt has the focus.
        [slashMenuContextKey]: isSlashMenuOpen(state) && state.composerFocused,
        [slashMenuEffortContextKey]: isSlashEffortSelected(state) && state.composerFocused,
        [statusPanelContextKey]: state.statusPanel.visible,
        [usagePanelContextKey]: state.usagePanel.visible,
        ...getDialogKeyContext(state),
        ...getHistoryKeyContext(state),
        ...getSettingsKeyContext(state),
        ...getComposerTooltipKeyContext(state),
        ...getPermissionModeCycleKeyContext(state),
        ...getQuestionKeyContext(state),
        ...getPlanKeyContext(state),
        ...getPromptHistoryKeyContext(state, promptHistory),
        ...getPermissionKeyContext(state),
      }
    },
    // The view renders again after each scroll event, so the button appears
    // or disappears without an extra render.
    goToPrompt(delta: number): void {
      const current = state.promptNavigation
      const index = getPromptNavigationTarget(state.entries, current?.entryId || '', delta)
      const entry = getItemAt(state.entries, index)
      if (!entry) {
        return
      }
      // A turn behind Show older messages is shown first.
      if (index < getFirstShownEntry(state.entries.length, state.firstShownEntry)) {
        state.firstShownEntry = index
      }
      if (current?.entryId === entry.id && current.scrollTop >= 0) {
        // At the first or latest prompt, the transcript stays at that prompt.
        // The prompt may have the focus already, so it gets no focus event.
        state.transcriptScrolledUp = true
        transcriptScroller.scrollTo(current.scrollTop)
      } else {
        state.promptNavigation = { entryId: entry.id, scrollTop: -1 }
      }
      promptFocusId = getPromptElementId(index)
      requestFocus(`#${promptFocusId}`)
      requestRerender()
    },
    handleEffortPointerDown(name: unknown, clientX: unknown, offsetLeft: unknown, previousOffsetLeft: unknown, nextOffsetLeft: unknown): void {
      effortDrag = startEffortDrag(name, clientX, offsetLeft, previousOffsetLeft, nextOffsetLeft)
      if (!effortDrag) {
        return
      }
      if (!isEffortDragMenuOpen(effortDrag)) {
        effortDrag = undefined
        return
      }
      // Like a slider, the level goes to the pressed step right away.
      moveEffortDragTo(clientX)
    },
    handleEffortPointerMove(clientX: unknown): void {
      moveEffortDragTo(clientX)
    },
    handleEffortPointerUp(clientX: unknown): void {
      moveEffortDragTo(clientX)
      // The menu stays open and the prompt keeps the focus, so the keys of the
      // / menu keep working, like after a click on a step.
      if (effortDrag?.moved && effortDrag.menu === 'slash') {
        instance.focusInput()
      }
    },
    async handleEvent(event: Readonly<ViewEvent>): Promise<void> {
      activeInstances.delete(instance)
      activeInstances.add(instance)
      const name = event.name || ''
      trackFocus(event.type, name)
      const fieldHandler = fieldEventHandlers.get(name)
      if (fieldHandler) {
        fieldHandler(event)
        return
      }
      if (event.type === 'click' && cardOptionPrefixes.some((prefix) => name.startsWith(prefix))) {
        await chooseCardOption(name)
        return
      }
      if (name.startsWith('questionOther:')) {
        handleQuestionOtherEvent(event, Number(name.slice('questionOther:'.length)))
        return
      }
      if (name.startsWith('questionOption:') && event.type === 'click') {
        selectQuestionOptionByName(name.slice('questionOption:'.length))
        return
      }
      if (event.type === 'input') {
        if (name === 'prompt') {
          updatePrompt(getEventValue(event))
        }
        return
      }
      if (name === 'prompt' && (event.type === 'focus' || event.type === 'blur')) {
        await setComposerFocused(event.type === 'focus')
        return
      }
      handleComposerButtonFocus(name, event.type)
      // Clicks on the response bookmark controls and on the plan comment
      // buttons are handled by handleResponseBookmarkClick and
      // handlePlanCommentClick, which return true when they handled one.
      if (event.type !== 'click' || handleResponseBookmarkClick(name) || handlePlanCommentClick(name)) {
        return
      }
      // The buttons of the Export session and Feedback dialogs, and the /
      // button of the composer.
      const buttonClickHandler = buttonClickHandlers.get(name)
      if (buttonClickHandler) {
        await buttonClickHandler()
        return
      }
      switch (name) {
        case 'cancelQuestion':
          await instance.cancelQuestion()
          return
        case 'closeHooksDialog':
        case 'closeUsagePanel':
        case contextCompactName:
        case contextDialogCloseName:
        case contextRetryName:
        case mcpDialogCloseName:
        case mcpDocsName:
        case mcpRetryName:
        case 'openHooksDocs':
        case statusPanelCloseName:
          await handleDialogClick(name)
          return
        case closeMenusName:
          instance.closeMenus()
          return
        case 'dismissActiveFile':
          instance.dismissActiveFile()
          return
        case 'dismissUsageWarning':
          state.dismissedUsageWarning = getUsageBanner(state.entries, state.rateLimit, state.account)?.key || ''
          requestRerender()
          return
        case 'jumpToLatest':
          instance.jumpToLatest()
          return
        case 'newChat':
          await instance.newChat()
          return
        case 'openProviderDocs':
          await openExternalUrl(providerDocsUrl)
          return
        case 'openUpgradePage':
          await openExternalUrl(upgradeUrl)
          return
        case 'openUsagePage':
          await openExternalUrl(usageUrl)
          return
        case 'refreshAccount':
          await instance.refreshAccount()
          return
        case 'sendPermissionFeedback':
          await sendPermissionFeedback()
          return
        case 'sendPlanFeedback':
          await sendPlanFeedback()
          return
        case showOlderMessagesName:
          instance.showOlderMessages()
          return
        case 'showUsage':
          await instance.showUsage()
          return
        case 'signIn':
          await instance.signIn('subscription')
          return
        case 'signInConsole':
          await instance.signIn('console')
          return
        case 'stop':
          await instance.stop()
          return
        case 'submit':
          await instance.submit(true)
          return
        case 'submitQuestion':
          await instance.submitQuestion()
          return
        case 'toggleAddMenu':
          instance.toggleAddMenu()
          return
        case toggleArchivedSessionsName:
          instance.toggleArchivedSessions()
          return
        case 'toggleBookmark':
          instance.toggleBookmark()
          return
        case 'toggleHistory':
          instance.toggleHistory()
          return
        case 'toggleModelMenu':
          instance.toggleModelMenu()
          return
        case 'togglePermissionMenu':
          instance.togglePermissionMenu()
          return
        case 'togglePermissionScope':
          instance.togglePermissionScope()
          return
        case 'togglePinnedTodos':
          instance.togglePinnedTodos()
          return
        case 'usagePeriod:day':
          instance.selectUsagePeriod('day')
          return
        case 'usagePeriod:week':
          instance.selectUsagePeriod('week')
          return
        default:
          await handleClickWithArgument(name)
      }
    },
    // A click in the plan body. Only clicks on its blocks select lines; links
    // in the plan handle their own clicks.
    handlePlanLineClick(name: unknown): void {
      const range = typeof name === 'string' ? parsePlanLineName(name) : undefined
      if (!range || !state.plan || state.plan.submitting) {
        return
      }
      state.plan = selectPlanLines(state.plan, range)
      if (state.plan.selection) {
        requestFocus(planCommentSelector)
      }
      requestRerender()
    },
    handlePromptFocus(id: unknown, offsetTop: unknown): void {
      if (!promptFocusId || id !== promptFocusId || typeof offsetTop !== 'number' || !state.promptNavigation) {
        return
      }
      promptFocusId = ''
      // The focus scrolls the prompt into view only as far as needed; the turn
      // of the prompt goes to the top of the transcript, like in the Claude
      // Code VS Code extension. The transcript stops following new output.
      state.promptNavigation = { ...state.promptNavigation, scrollTop: offsetTop }
      state.transcriptScrolledUp = true
      transcriptScroller.scrollTo(offsetTop)
    },
    handlePromptSelectionChange(value: unknown, start: unknown, end: unknown): void {
      if (typeof value !== 'string' || typeof start !== 'number' || typeof end !== 'number') {
        return
      }
      promptSelection = { end, start, value }
    },
    handleTranscriptScroll(scrollTop: unknown, scrollHeight: unknown, clientHeight: unknown): void {
      if (typeof scrollTop !== 'number' || typeof scrollHeight !== 'number' || typeof clientHeight !== 'number') {
        return
      }
      state.transcriptEdgeFade = getTranscriptEdgeFade(scrollTop, scrollHeight, clientHeight)
      state.transcriptScrolledUp = !isScrolledToBottom(scrollTop, scrollHeight, clientHeight)
      state.transcriptNewOutput = getTranscriptNewOutput(state.transcriptNewOutput, state.transcriptScrolledUp, Boolean(state.activeRunId), false)
    },
    insertFileMention(path: string): void {
      if (!path) {
        return
      }
      setPromptWithMention(insertMention(state.prompt, path), path)
      // The prompt field may have the focus, see promptRevision.
      state.promptRevision++
      instance.focusInput()
    },
    insertPromptLineBreak(): void {
      const result = insertLineBreak(state.prompt, promptSelection)
      updatePrompt(result.prompt)
      // The prompt field has the focus, see promptRevision.
      state.promptRevision++
      promptCaret = Math.min(result.caret, state.prompt.length)
      promptSelection = { end: promptCaret, start: promptCaret, value: state.prompt }
      requestRerender()
    },
    // Shows the turn of a bookmarked answer at the top of the transcript, like
    // goToPrompt. Its prompt gets the focus, see handlePromptFocus.
    jumpToBookmark(entryId: string): void {
      const index = state.entries.findIndex((item) => item.id === entryId)
      if (index === -1) {
        return
      }
      state.responseBookmarksVisible = false
      // A turn behind Show older messages is shown first.
      if (index < getFirstShownEntry(state.entries.length, state.firstShownEntry)) {
        state.firstShownEntry = index
      }
      state.promptNavigation = { entryId, scrollTop: -1 }
      promptFocusId = getPromptElementId(index)
      requestFocus(`#${promptFocusId}`)
      requestRerender()
    },
    jumpToLatest(): void {
      state.transcriptScrolledUp = false
      state.transcriptNewOutput = false
      state.promptNavigation = null
      transcriptScroller.scrollToBottom()
    },
    async keepPlanning(): Promise<void> {
      if (state.plan?.commentFocused) {
        cancelPlanComment()
        return
      }
      const option = findPlanOption('keepPlanning')
      if (option) {
        await choosePlan(option)
      }
    },
    async logout(): Promise<void> {
      await logout()
    },
    async mentionFile(): Promise<void> {
      await pickFile('Mention a file', (path) => {
        setPromptWithMention(insertMention(state.prompt, path), path)
      })
    },
    moveAddMenuSelection(delta: number): void {
      if (!state.addMenu.visible) {
        return
      }
      state.addMenu = {
        ...state.addMenu,
        selectedIndex: moveAddMenuSelection(state.addMenu.selectedIndex, delta),
      }
      requestRerender()
    },
    // Like the dialogs of the Claude Code VS Code extension, Tab after the last
    // control of a dialog focuses its first control, and Shift+Tab before the
    // first one its last control, so the focus stays in the dialog.
    moveDialogFocus(delta: number): void {
      const name = getNextFocusName(getDialogFocusableNames(state), focusedName, delta)
      if (!name) {
        return
      }
      // The next Tab can come before the focus event of this one.
      focusedName = name
      requestFocus(getDialogControlSelector(name))
      requestRerender()
    },
    moveHistorySelection(delta: number): void {
      if (!state.historyVisible) {
        return
      }
      state.historySelectedIndex = moveHistorySelection(state.historySelectedIndex, delta, getVisibleHistoryIds().length)
      requestRerender()
    },
    moveMentionSelection(delta: number): void {
      if (!isMentionMenuOpen(state)) {
        return
      }
      state.mentionMenu = {
        ...state.mentionMenu,
        selectedIndex: moveMentionSelection(state.mentionMenu.selectedIndex, delta, getMentionMenuItems(state).length),
      }
      requestRerender()
    },
    moveMessageMenuSelection(delta: number): void {
      if (!state.messageMenu.entryId) {
        return
      }
      state.messageMenu = {
        ...state.messageMenu,
        selectedIndex: moveMessageMenuSelection(state.messageMenu.selectedIndex, delta),
      }
      requestRerender()
    },
    moveModelMenuSelection(delta: number): void {
      if (!state.modelMenu.visible) {
        return
      }
      const items = getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode)
      state.modelMenu = {
        ...state.modelMenu,
        selectedIndex: moveModelMenuRow(items, state.modelMenu.selectedIndex, delta),
      }
      requestRerender()
    },
    moveOutputStyleSelection(delta: number): void {
      if (!state.outputStyleMenu.visible) {
        return
      }
      const count = getOutputStyleMenuItems(state.outputStyles, state.selectedOutputStyle, state.cliOutputStyle).length
      state.outputStyleMenu = {
        ...state.outputStyleMenu,
        selectedIndex: (((state.outputStyleMenu.selectedIndex + delta) % count) + count) % count,
      }
      requestRerender()
    },
    movePermissionFocus(delta: number): void {
      if (!state.permission) {
        return
      }
      state.permission = {
        ...state.permission,
        focusIndex: moveQuestionFocus(state.permission.focusIndex, delta, getShownPermissionOptions().length),
      }
      requestRerender()
    },
    movePermissionSelection(delta: number): void {
      if (!state.permissionMenu.visible) {
        return
      }

      state.permissionMenu = {
        ...state.permissionMenu,
        selectedIndex: movePermissionSelection(state.permissionMenu.selectedIndex, delta),
      }
      requestRerender()
    },
    movePlanFocus(delta: number): void {
      if (!state.plan) {
        return
      }
      state.plan = { ...state.plan, focusIndex: moveQuestionFocus(state.plan.focusIndex, delta, planOptions.length) }
      requestRerender()
    },
    moveQuestionFocus(delta: number): void {
      if (!state.question) {
        return
      }
      const count = getQuestionFocusItems(state.question.pending.questions).length
      state.question = { ...state.question, focusIndex: moveQuestionFocus(state.question.focusIndex, delta, count) }
      requestRerender()
    },
    // Moves the effort slider of the highlighted Effort row of the / menu one
    // level up or down. The menu stays open, like in the Claude Code VS Code
    // extension.
    moveSlashEffort(delta: number): void {
      if (!isSlashEffortSelected(state)) {
        return
      }
      state.selectedEffort = getNextEffort(state.selectedEffort, delta)
      requestRerender()
    },
    moveSlashSelection(delta: number): void {
      if (!isSlashMenuOpen(state)) {
        return
      }
      state.slashMenu = {
        ...state.slashMenu,
        selectedIndex: moveSlashSelection(state.slashMenu.selectedIndex, delta, getSlashMenuItems(state).length),
      }
      requestRerender()
    },
    async newChat(): Promise<void> {
      // A running turn of the open chat keeps running, see showChat.
      await loadSettings()
      // Every new chat flips the toggle, so the context change requests focus
      // for the prompt on each click, even when nothing else changed.
      newChatFocusToggle = !newChatFocusToggle
      // Skills and commands can change between chats.
      if (commandsLoad === 'loaded') {
        commandsLoad = 'idle'
      }
      // The previous chat stays available in the session history.
      showChat(
        {
          bookmarked: false,
          bookmarkedResponses: [],
          chatId: '',
          chatUpdatedAt: 0,
          entries: [],
          forkSource: null,
          sessionId: '',
          title: '',
        },
        archiveCurrentChat(),
      )
      useInitialPermissionMode()
      await loadAccount()
      // The empty state lists the recent sessions, which can include sessions
      // started outside of the view meanwhile.
      void loadSessions()
    },
    async openAdjacentChat(delta: number): Promise<void> {
      const id = getAdjacentChatId(state.history, getCurrentChat(state), delta)
      if (id) {
        await instance.openChat(id)
      }
    },
    openAgentTranscript(toolId: string): void {
      if (!toolId || state.expandedTools.includes(toolId)) {
        return
      }
      state.expandedTools = [...state.expandedTools, toolId]
      requestRerender()
    },
    async openChat(id: string): Promise<void> {
      if (id === currentChatId || id === state.chatId) {
        state.historyVisible = false
        requestRerender()
        return
      }
      if (id.startsWith(savedSessionIdPrefix)) {
        await openSavedSession(id)
        return
      }
      const chat = state.history.find((item) => item.id === id)
      // A prompt that is still starting would be added to the wrong chat.
      if (!chat || state.starting) {
        return
      }
      // The chat is open again, so Reopen Closed Session skips it.
      closedChatIds = closedChatIds.filter((item) => item !== id)
      // A running turn of the open chat keeps running, see showChat. A
      // follow-up prompt resumes the Claude session of the chat.
      showChat(
        {
          bookmarked: chat.bookmarked,
          bookmarkedResponses: chat.bookmarkedResponses || [],
          chatId: chat.id,
          chatUpdatedAt: chat.updatedAt,
          entries: chat.entries,
          forkSource: chat.forkSource || null,
          sessionId: chat.sessionId,
          title: chat.title || '',
        },
        removeChat(archiveCurrentChat(), chat.id),
      )
    },
    async openErrorLogs(entryId: string): Promise<void> {
      const entry = state.entries.find((item) => item.id === entryId)
      if (entry) {
        await showErrorLogs(entry)
      }
    },
    // Opens the file of a file reference in a reply, such as src/a.ts:12:5 or
    // math.js#L3, at its line. A missing file or a file outside of the
    // workspace folder is shown as an error in the view.
    async openFileLink(target: string): Promise<void> {
      const reference = parseFileReference(target)
      if (!reference) {
        return
      }
      try {
        const problem = await openFileReference(reference)
        if (problem) {
          showError(new Error(problem))
        }
      } catch (error) {
        showError(error)
      }
    },
    openModelMenu(group: ModelMenuGroup = 'model'): void {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.permissionMenu = closedPermissionMenu
      // The checked row of the group is highlighted first, so Enter keeps the
      // choice.
      const items = getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode)
      state.modelMenu = {
        selectedIndex: Math.max(
          0,
          items.findIndex((item) => item.checked && item.group === group),
        ),
        visible: true,
      }
      requestRerender()
    },
    // Opens the Output style menu, which lists the output styles of the CLI.
    openOutputStyleMenu(): void {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      const items = getOutputStyleMenuItems(state.outputStyles, state.selectedOutputStyle, state.cliOutputStyle)
      state.outputStyleMenu = {
        selectedIndex: Math.max(
          0,
          items.findIndex((item) => item.checked),
        ),
        visible: true,
      }
      requestRerender()
    },
    openPermissionMenu(): void {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = {
        selectedIndex: getInitialPermissionIndex(state.selectedPermissionMode),
        visible: true,
      }
      requestRerender()
    },
    // Opens the file of a Read, Edit, MultiEdit or Write card, or the plan
    // file of the "Claude's plan" row of an ExitPlanMode call. A missing file
    // is shown as an error in the view.
    async openToolCallFile(blockId: string): Promise<void> {
      const block = state.entries.flatMap((entry) => entry.blocks).find((item): item is ToolBlock => item.type === 'tool' && item.id === blockId)
      const target = block ? getToolFileTarget(block.name, block.input) : undefined
      const planPath = block ? getPlanRows(state.entries, state.plan?.pending)[block.id]?.path : undefined
      if (!target && !planPath) {
        return
      }
      try {
        // A plan file is in the home folder, outside of the workspace.
        const problem = target && !isPlanFilePath(target.path) ? await openToolFile(target) : await openPlanFile(target?.path || planPath || '')
        if (problem) {
          showError(new Error(problem))
        }
      } catch (error) {
        showError(error)
      }
    },
    async refreshAccount(): Promise<void> {
      await loadAccount()
    },
    removeAttachment(index: number): void {
      state.attachments = removeAttachment(state.attachments, index)
      requestRerender()
    },
    // The removed prompt is never sent.
    removeQueuedPrompt(index: number): void {
      state.queuedPrompts = withoutQueuedPromptAt(state.queuedPrompts, index)
      requestRerender()
    },
    render(): readonly VirtualDomNode[] {
      transcriptScroller.handleRender()
      return render(state, Date.now(), codeHighlighter.highlight)
    },
    renderFocus(oldContext: Readonly<Record<string, boolean>>, newContext: Readonly<Record<string, boolean>>): string {
      // Like the Claude Code VS Code extension, opening the view, such as from
      // the activity bar, focuses the prompt.
      return getFocusSelector(
        oldContext,
        newContext,
        messageMenuReturnFocus,
        questionInputSelector,
        focusRequest.selector,
        clientState.focusOnOpen ? inputSelector : '',
      )
    },
    renderScrollPosition(): readonly [] | readonly [string, number] {
      return transcriptScroller.renderScrollPosition(state.transcriptScrolledUp)
    },
    // Puts the caret of the prompt field after a line break that Alt+Enter
    // inserted. Other renders keep the caret where it is.
    renderSelections(): readonly ViewSelection[] {
      if (promptCaret === -1) {
        return []
      }
      const caret = promptCaret
      promptCaret = -1
      return [{ end: caret, name: promptFieldName, start: caret }]
    },
    async reopenClosedChat(): Promise<void> {
      const id = getClosedChatToReopen(closedChatIds, state.history, state.chatId)
      if (id) {
        await instance.openChat(id)
      }
    },
    // Forgets all chats, for example when tests use new mock data.
    async reset(): Promise<void> {
      followedRunId = ''
      modelChoiceRun = { choice: '', runId: '' }
      modelCommandRun = { model: '', runId: '' }
      answeredQuestions.clear()
      answeredPlans.clear()
      answeredPermissions.clear()
      // Sessions and commands read for the previous mock data are not shown.
      sessionsRequest++
      commandsRequest++
      signInRequest++
      // A prompt that is starting for the previous mock data is not shown.
      startRequest++
      pendingStart?.cancel()
      pendingStart = undefined
      startingComposerPrompt = ''
      commandsLoad = 'idle'
      // The history starts empty, so its chat ids are used again.
      closedChatIds = []
      await loadSettings()
      // Starting a new chat keeps the chosen mode, like the Modes picker of
      // the Claude Code VS Code extension.
      const returned = getReturnedComposerState(state.queuedPrompts)
      state = {
        ...createInitialState(),
        activeFile: state.activeFile,
        activeSelectionEnd: state.activeSelectionEnd,
        activeSelectionStart: state.activeSelectionStart,
        attachments: returned.attachments,
        cwd: state.cwd,
        prompt: returned.prompt,
        selectedEffort: state.selectedEffort,
        selectedFastMode: state.selectedFastMode,
        selectedModel: state.selectedModel,
        selectedPermissionMode: state.selectedPermissionMode,
        selectedThinking: state.selectedThinking,
        selectedUltracode: state.selectedUltracode,
        settings: state.settings,
      }
      transcriptScroller.scrollToBottom()
      useInitialPermissionMode()
      schedulePromptCacheRerender()
      requestRerender()
      await Promise.all([loadAccount(), loadSessions()])
    },
    /**
    Sends the prompt of a failed turn again, with its attachments, in the
    session of the chat. The retry is a new turn, so a failure shows its own
    error and Try again.
    */
    async retryEntry(entryId: string): Promise<void> {
      const entry = state.entries.find((candidate) => candidate.id === entryId)
      if (!entry || !canRetryEntry(entry) || isMessageActionBusy(state)) {
        return
      }
      await startPrompt(entry.prompt, entry.attachments || [], false)
    },
    async runMessageAction(action: MessageActionId, entryId: string): Promise<void> {
      state.messageMenu = closedMessageMenu
      const index = state.entries.findIndex((entry) => entry.id === entryId)
      const entry = getItemAt(state.entries, index)
      if (!entry || !isMessageActionEnabled(action, state.entries, index, isMessageActionBusy(state))) {
        requestRerender()
        return
      }
      if (action !== 'fork' && !(await rewindCode(entry))) {
        return
      }
      if (action === 'rewind') {
        return
      }
      // The chat can change while code is rewound.
      const forkIndex = state.entries.indexOf(entry)
      const forkSource = getForkSource(state.entries, forkIndex)
      if (forkIndex === -1 || forkSource === undefined) {
        return
      }
      const { info } = state
      forkChat(forkIndex, forkSource)
      state.info = info
    },
    async selectAddMenuItem(id: AddMenuItemId): Promise<void> {
      await (id === 'mentionFile' ? instance.mentionFile() : instance.attachFile())
    },
    // Replaces the @ being typed with a mention of the file, like Enter in the
    // picker. The prompt is not sent.
    selectMentionFile(path: string): void {
      if (!getMentionMenuItems(state).includes(path)) {
        return
      }
      setPromptWithMention(applyMentionCompletion(state.prompt, path), path)
      state.mentionMenu = closedMentionMenu
      // The file list is read again for the next @.
      state.mentionFiles = undefined
      // The prompt field may have the focus, see promptRevision.
      state.promptRevision++
      instance.focusInput()
      requestRerender()
    },
    // Chooses a model or effort level of the Model menu, or toggles Ultracode.
    // The menu closes, like the Mode menu.
    selectModelOption(group: ModelMenuGroup, value: string): void {
      if (group === 'model' && (value === '' || findClaudeModel(value))) {
        state.selectedModel = value
      } else if (group === 'effort' && (value === '' || findClaudeEffort(value))) {
        state.selectedEffort = value
      } else if (group === 'ultracode' && value === 'on') {
        state.selectedUltracode = !state.selectedUltracode
      }
      state.modelMenu = closedModelMenu
      // Like Escape, choosing an option returns the focus to the prompt.
      instance.focusInput()
    },
    // Chooses an output style of the Output style menu. The next prompts use it.
    selectOutputStyle(name: string): void {
      const items = getOutputStyleMenuItems(state.outputStyles, state.selectedOutputStyle, state.cliOutputStyle)
      if (items.some((item) => item.name === name)) {
        state.selectedOutputStyle = name
      }
      state.outputStyleMenu = closedOutputStyleMenu
      requestRerender()
      // Like Escape, choosing an option returns the focus to the prompt.
      instance.focusInput()
    },
    selectPermissionMode(id: string): void {
      if (findPermissionMode(id)) {
        state.selectedPermissionMode = id
      }
      state.permissionMenu = closedPermissionMenu
      state.modelMenu = closedModelMenu
      requestRerender()
    },
    selectQuestionOption(questionIndex: number, optionIndex: number): void {
      const form = state.question
      if (!form || form.submitting) {
        return
      }
      const next = toggleQuestionOption(form, questionIndex, optionIndex)
      const focusIndex = getQuestionFocusItems(form.pending.questions).findIndex(
        (item) => item.questionIndex === questionIndex && item.optionIndex === optionIndex,
      )
      state.question = { ...next, focusIndex: focusIndex === -1 ? form.focusIndex : focusIndex }
      // A chosen Other option shows a text field for the answer, which gets
      // the focus.
      const otherChosen = isOtherOption(form, questionIndex, optionIndex) && getItemAt(next.selected, questionIndex)?.includes(optionIndex)
      if (otherChosen && !getItemAt(form.selected, questionIndex)?.includes(optionIndex)) {
        questionInputSelector = getOtherInputSelector(questionIndex)
        questionInputFocusToggle = !questionInputFocusToggle
      }
      requestRerender()
    },
    // Removes the slash command being typed from the prompt and runs the
    // command, such as Attach file, which opens the file picker. Text before
    // the slash command stays in the prompt. Commands of the Claude CLI are
    // sent as a prompt.
    async selectSlashCommand(id: string): Promise<void> {
      if (id.startsWith(cliCommandPrefix)) {
        await selectCliCommand(id.slice(cliCommandPrefix.length))
        return
      }
      const command = slashCommands.find((candidate) => candidate.id === id)
      if (!command) {
        return
      }
      const promptBefore = state.prompt
      state.prompt = replaceSlashQuery(state.prompt, '')
      state.promptMentions = updateMentionRanges(promptBefore, state.prompt, state.promptMentions)
      state.slashMenu = closedSlashMenu
      requestRerender()
      await runSlashAction(command.id)
    },
    // A click on a step of the effort slider of the / menu chooses its level.
    // The menu stays open and the prompt keeps the focus, so the keys of the
    // menu keep working.
    selectSlashEffort(value: string): void {
      if (value === '' || findClaudeEffort(value)) {
        state.selectedEffort = value
      }
      instance.focusInput()
    },
    selectUsagePeriod(period: UsagePeriodId): void {
      state.usagePanel = { ...state.usagePanel, period }
      requestRerender()
    },
    setComponentState(newState: Readonly<ClaudeViewState>): void {
      // The ids of closed chats belong to the replaced history.
      closedChatIds = []
      // A saved login state can be stale, so keep the current one and read it
      // again. Saved state from before the Modes picker lacks its fields.
      state = {
        ...createInitialState(),
        ...newState,
        account: state.account,
        // The active editor can have changed; see refreshActiveFile.
        activeFile: state.activeFile,
        activeFileDismissed: false,
        activeSelectionEnd: state.activeSelectionEnd,
        activeSelectionStart: state.activeSelectionStart,
        addMenu: closedAddMenu,
        // Files added with Add to Claude before the saved state arrived stay
        // attached. Saved state from before attachments lacks them.
        attachments: addAttachments({ ...createInitialState(), ...newState }.attachments, state.attachments),
        // The commands of the CLI can be stale, so the current ones are kept.
        cliCommands: state.cliCommands,
        composerButtonFocus: '',
        composerFocused: false,
        composerTooltipDismissed: false,
        // The context usage changes with each prompt, so the dialog reads it
        // again when it opens.
        contextDialog: closedContextDialog,
        // The export dialog holds the text of the chat when it opened.
        exportDialog: closedExportDialog,
        historyVisible: false,
        // The hooks can be outdated, so the dialog reads them again when it
        // opens.
        hooksDialog: closedHooksDialog,
        info: '',
        loadingSessions: false,
        // The MCP servers can be outdated, so the dialog reads them again when
        // it opens.
        mcpDialog: closedMcpDialog,
        messageMenu: closedMessageMenu,
        modelMenu: closedModelMenu,
        // The run reports its questions again when it is followed.
        permission: null,
        permissionMenu: closedPermissionMenu,
        pickingFile: false,
        question: null,
        // Queued prompts are not restored: their run is no longer followed.
        queuedPrompts: [],
        rewinding: false,
        // Saved settings can be stale; they are read again below.
        settings: state.settings,
        // The run of a side question is not followed after a restore.
        sideQuestion: null,
        slashMenu: closedSlashMenu,
        // A start or stop that was waiting when the state was saved does not
        // answer this view, so it must not keep the view busy.
        starting: false,
        // The status can be outdated, so the panel reads it again when it
        // opens.
        statusPanel: closedStatusPanel,
        stopping: false,
        // A restored chat opens at its latest output.
        transcriptEdgeFade: noTranscriptEdgeFade,
        transcriptNewOutput: false,
        transcriptScrolledUp: false,
        unavailable: state.unavailable,
        // The usage can be outdated, so the panel reads it again when it opens.
        usagePanel: closedUsagePanel,
      }
      transcriptScroller.scrollToBottom()
      restored = true
      if (state.activeRunId && state.activeRunId !== followedRunId) {
        void followRun(state.activeRunId)
      }
      // Turns of other chats that were running are followed again, or marked
      // as failed when their run no longer exists.
      for (const chat of state.history) {
        const runningId = getRunningEntryId(chat.entries)
        if (runningId) {
          void followBackgroundRun(chat.id, runningId)
        }
      }
      schedulePromptCacheRerender()
      void loadAccount()
      void loadSettings()
      // Saved state from before session titles has no title.
      if (!state.title && state.sessionId && !state.activeRunId) {
        void loadSessionTitle()
      }
    },
    // Opens the Context usage dialog, like the /context command of the Claude
    // Code VS Code extension. Before the first prompt the chat has no session,
    // so the dialog shows an empty state instead of reading the context usage.
    async showContextUsage(): Promise<void> {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      if (state.usagePanel.visible) {
        usageRequest++
        state.usagePanel = { ...state.usagePanel, loading: false, visible: false }
      }
      if (state.hooksDialog.visible) {
        hooksRequest++
        state.hooksDialog = { ...state.hooksDialog, loading: false, visible: false }
      }
      if (state.mcpDialog.visible) {
        hideMcpDialog()
      }
      hideStatusPanel()
      const noSession = !state.sessionId
      contextRequest++
      state.contextDialog = { error: '', loading: !noSession, noSession, usage: null, visible: true }
      requestRerender()
      if (!noSession) {
        await loadContextUsage()
      }
    },
    // Opens the Hooks dialog, like the /hooks command of the Claude Code VS
    // Code extension, and reads the hooks of the Claude CLI again.
    async showHooks(): Promise<void> {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      if (state.usagePanel.visible) {
        usageRequest++
        state.usagePanel = { ...state.usagePanel, loading: false, visible: false }
      }
      if (state.mcpDialog.visible) {
        hideMcpDialog()
      }
      if (state.contextDialog.visible) {
        hideContextDialog()
      }
      hideStatusPanel()
      state.hooksDialog = { ...state.hooksDialog, error: '', loading: true, visible: true }
      requestRerender()
      await loadHooks()
    },
    async showLogs(): Promise<void> {
      await showLogs()
    },
    // Opens the MCP servers dialog, like the /mcp command of the Claude Code VS
    // Code extension, and reads the MCP servers of the Claude CLI again.
    async showMcpServers(): Promise<void> {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      if (state.usagePanel.visible) {
        usageRequest++
        state.usagePanel = { ...state.usagePanel, loading: false, visible: false }
      }
      if (state.hooksDialog.visible) {
        hooksRequest++
        state.hooksDialog = { ...state.hooksDialog, loading: false, visible: false }
      }
      if (state.contextDialog.visible) {
        hideContextDialog()
      }
      hideStatusPanel()
      // Servers that were read stay visible while they are read again, but an
      // earlier error is not shown again.
      const listing = state.mcpDialog.listing?.error ? null : state.mcpDialog.listing
      state.mcpDialog = { ...state.mcpDialog, error: '', listing, loading: true, visible: true }
      requestRerender()
      await loadMcpStatus()
    },
    showNewerPrompt(): void {
      showRecalledPrompt(recallPromptHistoryDown(promptHistory))
    },
    // The older turns are added above the shown ones. A transcript that was
    // scrolled up keeps its position, so the oldest turns that were added
    // are shown, below the button while there are more of them.
    showOlderMessages(): void {
      const firstShownEntry = getOlderFirstShownEntry(state.entries.length, state.firstShownEntry)
      if (firstShownEntry === state.firstShownEntry) {
        return
      }
      state.firstShownEntry = firstShownEntry
      requestRerender()
    },
    showOlderPrompt(): void {
      showRecalledPrompt(recallPromptHistoryUp(promptHistory, state.prompt))
    },
    // Opens the Status panel, like the /status command of the Claude Code VS
    // Code extension, and reads the login and the status of the Claude CLI
    // again. The files attached in the composer stay attached.
    async showStatus(): Promise<void> {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      if (state.usagePanel.visible) {
        usageRequest++
        state.usagePanel = { ...state.usagePanel, loading: false, visible: false }
      }
      if (state.hooksDialog.visible) {
        hooksRequest++
        state.hooksDialog = { ...state.hooksDialog, loading: false, visible: false }
      }
      if (state.mcpDialog.visible) {
        hideMcpDialog()
      }
      if (state.contextDialog.visible) {
        hideContextDialog()
      }
      state.statusPanel = { ...state.statusPanel, error: '', loading: true, visible: true }
      requestRerender()
      await Promise.all([loadAccount(), loadStatus()])
    },
    // Opens the Account & Usage panel, like the /usage command of the Claude
    // Code VS Code extension, and reads the login and plan usage again. The
    // files attached in the composer stay attached for the next prompt.
    async showUsage(): Promise<void> {
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      hideStatusPanel()
      if (state.hooksDialog.visible) {
        hooksRequest++
        state.hooksDialog = { ...state.hooksDialog, loading: false, visible: false }
      }
      if (state.mcpDialog.visible) {
        hideMcpDialog()
      }
      if (state.contextDialog.visible) {
        hideContextDialog()
      }
      state.usagePanel = { ...state.usagePanel, error: '', loading: true, visible: true }
      requestRerender()
      await Promise.all([loadAccount(), loadUsage()])
    },
    async signIn(method: LoginMethod): Promise<void> {
      await signIn(method)
    },
    stepModelMenuEffort(delta: number): void {
      if (!state.modelMenu.visible) {
        return
      }
      const items = getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode)
      const selectedIndex = stepModelMenuEffort(items, state.modelMenu.selectedIndex, delta)
      const item = items[selectedIndex]
      if (item.group !== 'effort') {
        return
      }
      // Like the effort slider of the Claude Code VS Code extension, the level
      // changes right away and the menu stays open.
      state.selectedEffort = item.value
      state.modelMenu = { ...state.modelMenu, selectedIndex }
      requestRerender()
    },
    async stop(): Promise<void> {
      const runId = state.activeRunId
      if (!runId && state.starting) {
        requestFocus(inputSelector)
        cancelStart()
        return
      }
      if (!runId || state.stopping) {
        return
      }
      state.stopping = true
      // Like the Claude Code VS Code extension, the prompt has the focus after
      // Stop or Escape, for example in place of the removed Stop button.
      requestFocus(inputSelector)
      requestRerender()
      try {
        const client = await getClient()
        applySnapshot(await client.stopRun(runId))
      } catch (error) {
        state.error = getErrorMessage(error)
        state.stopping = false
      }
      requestRerender()
    },
    async submit(fromButton = false): Promise<void> {
      const prompt = state.prompt.trim()
      // A side question of /btw is answered in a side card, also while Claude
      // works. /btw without a question opens the menu action, see below.
      const sideQuestion = getSideQuestionPrompt(prompt)
      if (sideQuestion) {
        state.prompt = ''
        state.promptMentions = []
        state.slashMenu = closedSlashMenu
        await askSideQuestion(sideQuestion)
        return
      }
      // Like the Claude Code VS Code extension, commands such as /usage and
      // /clear run their action instead of asking Claude, also while Claude
      // works. /clear starts a new session; the previous chat stays in the
      // session history.
      const promptCommand = findPromptCommand(prompt, state.cliCommands)
      if (promptCommand) {
        state.prompt = ''
        state.promptMentions = []
        state.slashMenu = closedSlashMenu
        requestRerender()
        await runSlashAction(promptCommand.id)
        return
      }
      if (state.rewinding) {
        return
      }
      if (isBusy(state)) {
        // The prompt that is starting is not queued a second time.
        if (prompt && prompt !== startingComposerPrompt) {
          // The prompt has the focus after the Queue button too.
          focusPromptAfterButton(fromButton)
          queueComposerPrompt(prompt)
        }
        return
      }
      // A blank prompt, such as Enter in the empty composer, does nothing. The
      // Send button is disabled for it too.
      if (isPromptBlank(prompt)) {
        return
      }
      if (isSignInRequired(state.account, state.settings)) {
        // The login may have changed outside of the editor, so read it again
        // before asking to sign in. The prompt stays in the composer.
        await Promise.all([loadSettings(), loadAccount()])
        if (isSignInRequired(state.account, state.settings)) {
          showError(new Error(signInRequiredMessage))
          return
        }
        if (isBusy(state)) {
          return
        }
      }
      focusPromptAfterButton(fromButton)
      // The file of the chip that the user sees is sent, also when the active
      // editor changed since the last poll.
      await startPrompt(prompt, addAttachment(state.attachments, getActiveContextFile(state)), true)
    },
    async submitPermission(): Promise<void> {
      if (!state.permission) {
        return
      }
      if (state.permission.feedbackFocused) {
        await sendPermissionFeedback()
        return
      }
      const option = getItemAt(getShownPermissionOptions(), state.permission.focusIndex)
      if (option) {
        await choosePermission(option)
      }
    },
    async submitPlan(): Promise<void> {
      if (!state.plan) {
        return
      }
      if (state.plan.commentFocused) {
        addCommentToPlan()
        return
      }
      if (state.plan.feedbackFocused) {
        await sendPlanFeedback()
        return
      }
      const option = getItemAt(planOptions, state.plan.focusIndex)
      if (option) {
        await choosePlan(option)
      }
    },
    // Enter chooses the highlighted option while no answer can be submitted
    // yet, and submits the answers once they can be.
    async submitQuestion(): Promise<void> {
      const form = state.question
      const pick = form && !canSubmitQuestion(form) ? getQuestionEnterPick(form) : undefined
      if (pick) {
        instance.selectQuestionOption(pick.questionIndex, pick.optionIndex)
        return
      }
      await answerQuestion(false)
    },
    toggleAddMenu(): void {
      if (state.addMenu.visible) {
        instance.closeAddMenu()
        return
      }
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.permissionMenu = closedPermissionMenu
      state.modelMenu = closedModelMenu
      state.addMenu = openedAddMenu
      requestRerender()
    },
    toggleArchivedSessions(): void {
      state.archivedSessionsExpanded = !state.archivedSessionsExpanded
      requestRerender()
    },
    toggleBookmark(): void {
      state.bookmarked = !state.bookmarked
      requestRerender()
    },
    toggleFocusedQuestionOption(): void {
      if (!state.question) {
        return
      }
      const item = getItemAt(getQuestionFocusItems(state.question.pending.questions), state.question.focusIndex)
      if (item) {
        instance.selectQuestionOption(item.questionIndex, item.optionIndex)
      }
    },
    toggleHistory(): void {
      state.historyVisible = !state.historyVisible
      if (state.historyVisible) {
        // Each opening starts with all sessions and the first one highlighted.
        state.historyFilter = ''
        state.historySelectedIndex = 0
        state.addMenu = closedAddMenu
        state.messageMenu = closedMessageMenu
        state.permissionMenu = closedPermissionMenu
        state.modelMenu = closedModelMenu
        // Opening moves the focus from the prompt to the search field, see
        // getFocusSelector, so the keys of the session history work at once,
        // before the focus event of the field arrives.
        state.composerFocused = false
        // Sessions can be started outside of the view at any time.
        void loadSessions()
      }
      requestRerender()
    },
    toggleMessageMenu(entryId: string): void {
      if (!entryId || state.messageMenu.entryId === entryId) {
        instance.closeMessageMenu()
        return
      }
      if (state.entries.every((entry) => entry.id !== entryId)) {
        return
      }
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.permissionMenu = closedPermissionMenu
      state.modelMenu = closedModelMenu
      state.messageMenu = { entryId, selectedIndex: noMessageActionSelected }
      messageMenuReturnFocus = getMessageMenuTriggerSelector(entryId)
      requestRerender()
    },
    toggleModelMenu(): void {
      if (state.modelMenu.visible) {
        instance.closeModelMenu()
      } else {
        instance.openModelMenu()
      }
    },
    togglePermissionDiff(): void {
      toggleDiffCollapsed()
    },
    togglePermissionMenu(): void {
      if (state.permissionMenu.visible) {
        instance.closePermissionMenu()
      } else {
        instance.openPermissionMenu()
      }
    },
    togglePermissionScope(): void {
      toggleScopeMenu()
    },
    togglePinnedTodos(): void {
      state.pinnedTodosCollapsed = !state.pinnedTodosCollapsed
      requestRerender()
    },
    toggleQuestionCollapsed(): void {
      if (!state.question) {
        return
      }
      state.question = { ...state.question, collapsed: !state.question.collapsed }
      requestRerender()
    },
    toggleResponseBookmark(entryId: string): void {
      const entry = state.entries.find((item) => item.id === entryId)
      // Only a finished answer with text has the bookmark button, see canCopyResponse.
      if (!entry || !canCopyResponse(entry)) {
        return
      }
      state.bookmarkedResponses = toggleResponseBookmark(state.bookmarkedResponses, entryId)
      requestRerender()
    },
    toggleResponseBookmarks(): void {
      state.responseBookmarksVisible = !state.responseBookmarksVisible
      if (state.responseBookmarksVisible) {
        // The Bookmarks list replaces the session history.
        state.historyVisible = false
      }
      requestRerender()
    },
    // The / button opens the / menu as if a slash was typed: an empty prompt
    // becomes "/", so that typing filters the commands. A prompt with text
    // keeps it, and the menu lists the commands of a bare slash. The prompt
    // gets the focus, so that the arrow keys, Enter and Escape work in the menu.
    toggleSlashMenu(): void {
      if (isSlashMenuOpen(state)) {
        instance.closeSlashMenu()
        return
      }
      state.addMenu = closedAddMenu
      state.historyVisible = false
      state.messageMenu = closedMessageMenu
      state.modelMenu = closedModelMenu
      state.permissionMenu = closedPermissionMenu
      if (isMentionMenuOpen(state)) {
        state.mentionMenu = { ...state.mentionMenu, dismissedPrompt: state.prompt }
      }
      if (state.prompt) {
        state.slashMenu = { dismissedPrompt: '', openedByButton: true, selectedIndex: 0 }
      } else {
        state.prompt = '/'
        state.promptMentions = []
        state.slashMenu = closedSlashMenu
        // The prompt field may have the focus, see promptRevision.
        state.promptRevision++
      }
      void loadCommands()
      instance.focusInput()
    },
    toggleTool(toolId: string): void {
      if (!toolId) {
        return
      }
      state.expandedTools = state.expandedTools.includes(toolId)
        ? state.expandedTools.filter((id) => id !== toolId)
        : [...state.expandedTools, toolId]
      requestRerender()
    },
    toggleUserMessage(entryId: string): void {
      if (!entryId) {
        return
      }
      state.expandedUserMessages = state.expandedUserMessages.includes(entryId)
        ? state.expandedUserMessages.filter((id) => id !== entryId)
        : [...state.expandedUserMessages, entryId]
      requestRerender()
    },
  }

  activeInstances.add(instance)
  const loadInitialSettings = async (): Promise<void> => {
    await loadSettings()
    // Saved state shows an earlier chat, which keeps its mode.
    if (!restored && state.entries.length === 0) {
      useInitialPermissionMode()
    }
  }
  // Include the login state and settings in the first render when they are
  // quick to read. A rerender requested before the view is registered would be
  // lost.
  // The saved sessions are listed on the empty state. The models of the CLI
  // name the Model button and menu before the first prompt.
  await Promise.race([
    Promise.all([loadAccount(), loadInitialSettings(), refreshActiveFile(), loadSessions(), loadCommands()]),
    delay(initialAccountTimeout),
  ])
  scheduleActiveFileRefresh(activeFilePollDelay)
  return instance
}
