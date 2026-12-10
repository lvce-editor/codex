import type { ClaudeViewState } from '../Render/Render.ts'
import { closedAddMenu } from '../Attachments/Attachments.ts'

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
  history: [],
  historyVisible: false,
  permissionMenu: { selectedIndex: 0, visible: false },
  pickingFile: false,
  prompt: '',
  promptCacheExpiresAt: 0,
  promptCacheTtlSeconds: 0,
  rateLimit: null,
  selectedPermissionMode: '',
  sessionId: '',
  starting: false,
  stopping: false,
  unavailable: '',
})
