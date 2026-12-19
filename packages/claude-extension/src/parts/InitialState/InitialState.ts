import type { ClaudeViewState } from '../Render/Render.ts'
import { closedAddMenu } from '../Attachments/Attachments.ts'
import { closedModelMenu } from '../ClaudeModels/ClaudeModels.ts'
import { defaultSettings } from '../ClaudeSettings/ClaudeSettings.ts'
import { closedMessageMenu } from '../MessageActions/MessageActions.ts'
import { closedSlashMenu } from '../SlashCommands/SlashCommands.ts'
import { closedUsagePanel } from '../UsagePanel/UsagePanel.ts'

export const createInitialState = (): ClaudeViewState => ({
  account: null,
  activeRunId: '',
  addMenu: closedAddMenu,
  attachments: [],
  bookmarked: false,
  chatId: '',
  chatUpdatedAt: 0,
  cliCommands: [],
  composerFocused: false,
  cwd: '',
  dismissedUsageWarning: '',
  entries: [],
  error: '',
  expandedTools: [],
  forkSource: null,
  history: [],
  historyVisible: false,
  info: '',
  loadingSessions: false,
  messageMenu: closedMessageMenu,
  modelMenu: closedModelMenu,
  permissionMenu: { selectedIndex: 0, visible: false },
  pickingFile: false,
  plan: null,
  prompt: '',
  promptCacheExpiresAt: 0,
  promptCacheTtlSeconds: 0,
  question: null,
  queuedPrompts: [],
  rateLimit: null,
  rewinding: false,
  savedSessions: [],
  selectedEffort: '',
  selectedModel: '',
  selectedPermissionMode: '',
  sessionId: '',
  settings: defaultSettings,
  slashMenu: closedSlashMenu,
  starting: false,
  stopping: false,
  title: '',
  transcriptScrolledUp: false,
  unavailable: '',
  usagePanel: closedUsagePanel,
})
