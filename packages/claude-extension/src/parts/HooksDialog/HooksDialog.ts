import type { HooksListing } from '../ClaudeTypes/ClaudeTypes.ts'

// The Hooks dialog of the /hooks command, like the dialog of the Claude Code
// VS Code extension: the hooks of the settings of the Claude CLI, grouped by
// event.

export interface HooksDialogState {
  // Why the hooks could not be read, or an empty string.
  readonly error: string
  // The hooks of the Claude CLI, or null before they were read.
  readonly listing: HooksListing | null
  // Whether the hooks are being read. The previous hooks stay visible
  // meanwhile.
  readonly loading: boolean
  readonly visible: boolean
}

export const closedHooksDialog: HooksDialogState = {
  error: '',
  listing: null,
  loading: false,
  visible: false,
}

export const hooksDialogTitle = 'Hooks'

export const hooksEmptyTitle = 'No hooks configured'

export const hooksEmptyText =
  'Hooks run your commands, prompts, or HTTP calls in response to Claude Code events like tool calls and prompt submission.'

export const hooksDocsLabel = 'Learn more about hooks'

export const hooksDocsUrl = 'https://code.claude.com/docs/en/hooks'

export const hooksDialogContextKey = 'claude.hooksDialogFocus'

export const hooksDialogFocusSelector = '.ClaudeHooksDialog'
