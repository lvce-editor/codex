import type { ClaudeViewState } from '../Render/Render.ts'

export const createInitialState = (): ClaudeViewState => ({
  account: null,
  activeRunId: '',
  cwd: '',
  dismissedUsageWarning: '',
  entries: [],
  error: '',
  permissionMenu: { selectedIndex: 0, visible: false },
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
