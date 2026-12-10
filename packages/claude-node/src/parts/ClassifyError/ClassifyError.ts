import type { ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'

export interface RunError {
  readonly detail: string
  readonly kind: ErrorKind
  readonly message: string
}

export interface ExitInfo {
  readonly code: number | null
  readonly invalidLineCount: number
  readonly signal: string | null
  readonly stderr: string
}

export const notLoggedInMessage =
  'Claude Code is not logged in. Run "claude auth login" in a terminal, then try again.'

export const messages: Readonly<Record<ErrorKind, string>> = {
  '': '',
  billing:
    'Your Claude account cannot use Claude Code right now. Check your plan or credit balance.',
  exitCode: '',
  malformedOutput:
    'Claude ended without a result because its output could not be read. Check that the claude.path setting points to Claude Code.',
  notInstalled: '',
  notLoggedIn: notLoggedInMessage,
  overloaded: 'Claude is overloaded right now. Try again in a moment.',
  unknown: '',
  usageLimit: "You've hit your Claude usage limit.",
}

// Error codes of synthetic API error messages, see SDKAssistantMessageError
// in @anthropic-ai/claude-agent-sdk.
export const apiErrorKinds: Readonly<Record<string, ErrorKind>> = {
  authentication_failed: 'notLoggedIn',
  billing_error: 'billing',
  no_credential: 'notLoggedIn',
  overloaded: 'overloaded',
  rate_limit: 'usageLimit',
}
