import type { ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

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

const messages: Readonly<Record<ErrorKind, string>> = {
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
const apiErrorKinds: Readonly<Record<string, ErrorKind>> = {
  authentication_failed: 'notLoggedIn',
  billing_error: 'billing',
  no_credential: 'notLoggedIn',
  overloaded: 'overloaded',
  rate_limit: 'usageLimit',
}

const getStreamErrorKind = (stream: Readonly<StreamState>): ErrorKind => {
  const kind =
    apiErrorKinds[stream.apiError] || apiErrorKinds[stream.resultApiError]
  if (kind) {
    return kind
  }
  if (stream.rateLimit?.status === 'rejected') {
    return 'usageLimit'
  }
  return 'unknown'
}

const withDetail = (
  kind: ErrorKind,
  message: string,
  detail: string,
): RunError => ({
  detail: detail && detail !== message ? detail : '',
  kind,
  message: message || detail,
})

/**
Returns why a finished run failed, or undefined when it succeeded.
*/
export const classifyRunError = (
  stream: Readonly<StreamState>,
  exit: Readonly<ExitInfo>,
): RunError | undefined => {
  if (stream.isError || stream.apiError) {
    const kind = getStreamErrorKind(stream)
    const detail = stream.error || 'Claude reported an error'
    return withDetail(kind, messages[kind], detail)
  }
  if (exit.code === 0) {
    if (stream.hasResult) {
      return undefined
    }
    const detail =
      exit.invalidLineCount > 0
        ? `Received ${exit.invalidLineCount} line(s) that are not stream-json.`
        : 'The CLI exited without reporting a result.'
    return withDetail('malformedOutput', messages.malformedOutput, detail)
  }
  const stderr = exit.stderr.trim()
  const reason = exit.signal ?? `code ${exit.code ?? 'unknown'}`
  return withDetail('exitCode', stderr || `Claude exited with ${reason}`, '')
}
