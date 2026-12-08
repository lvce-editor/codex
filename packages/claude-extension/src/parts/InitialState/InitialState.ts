import type { ClaudeViewState } from '../Render/Render.ts'

export const createInitialState = (): ClaudeViewState => ({
  account: null,
  activeRunId: '',
  cwd: '',
  entries: [],
  error: '',
  prompt: '',
  rateLimit: null,
  sessionId: '',
  starting: false,
  stopping: false,
  unavailable: '',
})
