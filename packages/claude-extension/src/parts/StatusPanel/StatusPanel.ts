import type { StatusReport } from '../ClaudeTypes/ClaudeTypes.ts'

// The Status panel of the /status command, like the panel of the Claude Code
// VS Code extension: the session, the login and the environment of the
// Claude CLI.

export interface StatusPanelState {
  // Why the status could not be read, or an empty string.
  readonly error: string
  // Whether the status is being read. The previous report stays visible
  // meanwhile.
  readonly loading: boolean
  readonly report: StatusReport | null
  readonly visible: boolean
}

export const closedStatusPanel: StatusPanelState = {
  error: '',
  loading: false,
  report: null,
  visible: false,
}

export const statusPanelTitle = 'Status'

export const statusPanelCloseName = 'closeStatusPanel'

export const statusPanelContextKey = 'claude.statusPanelFocus'

export const statusPanelFocusSelector = '.ClaudeStatusPanel'
