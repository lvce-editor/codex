// cspell:ignore ultracode

import type { ClaudeViewState } from '../Render/Render.ts'
import { closedAddMenu } from '../Attachments/Attachments.ts'
import { closedModelMenu } from '../ClaudeModels/ClaudeModels.ts'
import { defaultSettings } from '../ClaudeSettings/ClaudeSettings.ts'
import { closedContextDialog } from '../ContextDialog/ContextDialog.ts'
import { closedExportDialog } from '../ExportDialog/ExportDialog.ts'
import { closedFeedbackDialog } from '../FeedbackDialog/FeedbackDialog.ts'
import { noTranscriptEdgeFade } from '../GetTranscriptEdgeFade/GetTranscriptEdgeFade.ts'
import { closedHooksDialog } from '../HooksDialog/HooksDialog.ts'
import { closedMcpDialog } from '../McpDialog/McpDialog.ts'
import { closedMentionMenu } from '../MentionMenu/MentionMenu.ts'
import { closedMessageMenu } from '../MessageActions/MessageActions.ts'
import { idleSignIn } from '../Notices/Notices.ts'
import { closedOutputStyleMenu } from '../OutputStyles/OutputStyles.ts'
import { closedSlashMenu } from '../SlashCommands/SlashCommands.ts'
import { closedStatusPanel } from '../StatusPanel/StatusPanel.ts'
import { closedUsagePanel } from '../UsagePanel/UsagePanel.ts'

export const createInitialState = (): ClaudeViewState => ({
  account: null,
  activeFile: '',
  activeFileDismissed: false,
  activeRunId: '',
  activeSelectionEnd: 0,
  activeSelectionStart: 0,
  addMenu: closedAddMenu,
  archivedSessionsExpanded: false,
  attachments: [],
  bookmarked: false,
  bookmarkedResponses: [],
  chatId: '',
  chatUpdatedAt: 0,
  cliCommands: [],
  cliOutputStyle: '',
  composerButtonFocus: '',
  composerFocused: false,
  composerTooltipDismissed: false,
  contextDialog: closedContextDialog,
  cwd: '',
  dismissedErrors: [],
  dismissedUsageWarning: '',
  entries: [],
  error: '',
  expandedTools: [],
  expandedUserMessages: [],
  exportDialog: closedExportDialog,
  feedbackDialog: closedFeedbackDialog,
  firstShownEntry: 0,
  forkSource: null,
  history: [],
  historyFilter: '',
  historySelectedIndex: 0,
  historyVisible: false,
  hooksDialog: closedHooksDialog,
  info: '',
  loadingSessions: false,
  mcpDialog: closedMcpDialog,
  mentionFiles: undefined,
  mentionMenu: closedMentionMenu,
  messageMenu: closedMessageMenu,
  modelMenu: closedModelMenu,
  outputStyleMenu: closedOutputStyleMenu,
  outputStyles: [],
  permission: null,
  permissionMenu: { selectedIndex: 0, visible: false },
  pickingFile: false,
  pinnedTodosCollapsed: false,
  plan: null,
  prompt: '',
  promptCacheExpiresAt: 0,
  promptCacheTtlSeconds: 0,
  promptHistoryTitle: '',
  promptMentions: [],
  promptNavigation: null,
  promptRevision: 0,
  question: null,
  queuedPrompts: [],
  rateLimit: null,
  resolvedModels: {},
  responseBookmarksVisible: false,
  rewinding: false,
  savedSessions: [],
  selectedEffort: '',
  selectedFastMode: false,
  selectedModel: '',
  selectedOutputStyle: '',
  selectedPermissionMode: '',
  selectedThinking: true,
  selectedUltracode: false,
  sessionId: '',
  settings: defaultSettings,
  sideQuestion: null,
  signIn: idleSignIn,
  slashMenu: closedSlashMenu,
  starting: false,
  statusPanel: closedStatusPanel,
  stopping: false,
  title: '',
  transcriptEdgeFade: noTranscriptEdgeFade,
  transcriptNewOutput: false,
  transcriptScrolledUp: false,
  unavailable: '',
  usagePanel: closedUsagePanel,
})
