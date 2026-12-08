import type { ClaudeViewState } from '../Render/Render.ts'

export const createInitialState = (): ClaudeViewState => ({
  activeRunId: '',
  cwd: '',
  entries: [],
  error: '',
  prompt: '',
  sessionId: '',
  starting: false,
  stopping: false,
})
