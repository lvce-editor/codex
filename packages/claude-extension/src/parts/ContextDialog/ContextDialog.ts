import type { ContextUsage } from '../ClaudeTypes/ClaudeTypes.ts'

// The Context usage dialog of the /context command, like the dialog of the
// Claude Code VS Code extension: how much of the context window of the chat is
// used, by category, with a button to compact the conversation.

export interface ContextDialogState {
  // Why the context usage could not be read, or an empty string.
  readonly error: string
  // Whether the context usage is being read.
  readonly loading: boolean
  // Whether the chat has no session yet, so there is no context usage to read.
  readonly noSession: boolean
  // The context usage of the chat, or null before it was read.
  readonly usage: ContextUsage | null
  readonly visible: boolean
}

export const closedContextDialog: ContextDialogState = {
  error: '',
  loading: false,
  noSession: false,
  usage: null,
  visible: false,
}

export const contextDialogTitle = 'Context usage'

export const contextLoadingText = 'Loading context usage…'

export const contextEmptyTitle = 'No context usage yet'

export const contextEmptyText = 'Send a message to start a session. Its context usage is shown here.'

// The error of the dialog is this prefix followed by the reason, like the
// errors of the other dialogs.
export const contextLoadErrorPrefix = 'Couldn’t load context usage: '

export const contextRetryLabel = 'Try again'

export const contextRetryName = 'retryContextUsage'

export const contextCompactLabel = 'Compact'

export const contextCompactName = 'compactContext'

// The prompt that the Compact button sends: the /compact command of the CLI.
export const compactPrompt = '/compact'

export const contextDialogCloseName = 'closeContextDialog'

export const contextDialogContextKey = 'claude.contextDialogFocus'

export const contextDialogFocusSelector = '.ClaudeContextDialog'
