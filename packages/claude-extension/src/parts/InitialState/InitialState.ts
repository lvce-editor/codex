import type { ClaudeViewState } from '../Render/Render.ts'
import { closedAddMenu } from '../Attachments/Attachments.ts'
import { closedMessageMenu } from '../MessageActions/MessageActions.ts'

export const createInitialState = (): ClaudeViewState => ({
  account: null,
  activeRunId: '',
  addMenu: closedAddMenu,
  attachments: [],
  bookmarked: false,
  chatId: '',
  chatUpdatedAt: 0,
  cwd: '',
  dismissedUsageWarning: '',
  entries: [],
  error: '',
  forkSource: null,
  history: [],
  historyVisible: false,
  info: '',
  messageMenu: closedMessageMenu,
  permissionMenu: { selectedIndex: 0, visible: false },
  pickingFile: false,
  prompt: '',
  promptCacheExpiresAt: 0,
  promptCacheTtlSeconds: 0,
  rateLimit: null,
  rewinding: false,
  selectedPermissionMode: '',
  sessionId: '',
  starting: false,
  stopping: false,
  unavailable: '',
})
