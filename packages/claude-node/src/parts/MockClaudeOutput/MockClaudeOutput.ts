import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'

// The output of the mock `claude` CLI used by tests. It contains the same
// stream-json events as `claude -p --output-format stream-json --verbose
// --include-partial-messages`, and the output of `claude auth status --json`.
// It does not use node APIs, so the node mock CLI process and the in-memory
// mock in the extension worker (for example on the web) share it.

export interface MockOutputLine {
  /**
  Milliseconds to wait before writing the line.
  */
  readonly delayMs: number
  readonly line: string
}

export interface MockRunOutput {
  readonly exitCode: number
  /**
  The CLI keeps running after writing its output.
  */
  readonly hang: boolean
  readonly lines: readonly MockOutputLine[]
  readonly stderr: string
}

export interface MockAuthStatusOutput {
  readonly exitCode: number
  readonly stdout: string
}

const defaultSessionId = 'mock-session-1'

export const getResumedSessionId = (args: readonly string[]): string => {
  const index = args.indexOf('--resume')
  return index === -1 ? '' : args[index + 1] || ''
}

export const isAuthStatus = (args: readonly string[]): boolean =>
  args[0] === 'auth' && args[1] === 'status'

export const getMockAuthStatus = (
  data: Readonly<MockClaudeData>,
): MockAuthStatusOutput => {
  const account = data.account || {}
  const loggedIn = account.loggedIn ?? true
  const subscriptionType =
    account.subscriptionType === undefined ? 'pro' : account.subscriptionType
  const authMethod = account.authMethod ?? (loggedIn ? 'claude.ai' : 'none')
  // Matches the fields printed by `claude auth status --json`.
  const status = {
    apiProvider: 'firstParty',
    authMethod,
    loggedIn,
    ...(loggedIn && subscriptionType !== null && { subscriptionType }),
  }
  return {
    exitCode: loggedIn ? 0 : 1,
    stdout: `${JSON.stringify(status)}\n`,
  }
}

const getScriptedLines = (
  events: readonly unknown[],
  sessionId: string,
  delayMs: number,
): readonly MockOutputLine[] => {
  const lines: MockOutputLine[] = []
  for (const event of events) {
    if (typeof event === 'string') {
      lines.push({ delayMs, line: event })
    } else if (event && typeof event === 'object') {
      lines.push({
        delayMs,
        line: JSON.stringify({ session_id: sessionId, ...event }),
      })
    } else {
      // The original CLI waits before skipping an unknown event.
      lines.push({ delayMs, line: '' })
    }
  }
  return lines
}

const getTextStreamLines = (
  chunks: readonly string[],
  sessionId: string,
  delayMs: number,
): readonly MockOutputLine[] => {
  const messageId = 'mock-message-1'
  return [
    {
      delayMs: 0,
      line: JSON.stringify({
        event: { message: { id: messageId }, type: 'message_start' },
        session_id: sessionId,
        type: 'stream_event',
      }),
    },
    {
      delayMs: 0,
      line: JSON.stringify({
        event: {
          content_block: { text: '', type: 'text' },
          index: 0,
          type: 'content_block_start',
        },
        session_id: sessionId,
        type: 'stream_event',
      }),
    },
    ...chunks.map((chunk) => ({
      delayMs,
      line: JSON.stringify({
        event: {
          delta: { text: chunk, type: 'text_delta' },
          index: 0,
          type: 'content_block_delta',
        },
        session_id: sessionId,
        type: 'stream_event',
      }),
    })),
  ]
}

/**
Returns what the mock CLI writes for a prompt run.
*/
export const getMockRunOutput = (
  data: Readonly<MockClaudeData>,
  cliArgs: readonly string[],
  input: string,
): MockRunOutput => {
  const prompt = input.trim()
  const resumed = getResumedSessionId(cliArgs)
  const sessionId = resumed || data.sessionId || defaultSessionId
  const chunks = data.chunks || [
    ...(resumed ? [`[resumed ${resumed}] `] : []),
    'Mock Claude received: ',
    prompt,
  ]
  const delayMs = data.delayMs ?? 0
  const lines: MockOutputLine[] = [
    {
      delayMs: 0,
      line: JSON.stringify({
        session_id: sessionId,
        subtype: 'init',
        type: 'system',
      }),
    },
    ...(data.events
      ? getScriptedLines(data.events, sessionId, delayMs)
      : getTextStreamLines(chunks, sessionId, delayMs)),
  ]
  const hang = Boolean(data.hang)
  const exitCode = data.exitCode || 0
  if (!hang && !exitCode && !data.events) {
    lines.push({
      delayMs: 0,
      line: JSON.stringify({
        is_error: Boolean(data.isError),
        result: data.resultText ?? chunks.join(''),
        session_id: sessionId,
        subtype: data.isError ? 'error_during_execution' : 'success',
        type: 'result',
      }),
    })
  }
  return {
    exitCode: hang ? 0 : exitCode,
    hang,
    lines,
    stderr: data.stderr || '',
  }
}
