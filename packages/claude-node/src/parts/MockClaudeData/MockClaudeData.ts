import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'

// A stand-in for the `claude` CLI used by tests. It writes the same
// stream-json events as `claude -p --output-format stream-json --verbose
// --include-partial-messages`, and answers `claude auth status --json`.

const defaultSessionId = 'mock-session-1'

export const decodeMockData = (value: string | undefined): MockClaudeData => {
  if (!value) {
    return {}
  }
  return JSON.parse(
    Buffer.from(value, 'base64url').toString('utf8'),
  ) as MockClaudeData
}

const readStdin = async (): Promise<string> => {
  let input = ''
  process.stdin.setEncoding('utf8')
  for await (const chunk of process.stdin) {
    input += chunk
  }
  return input
}

const writeLine = (line: string): void => {
  process.stdout.write(`${line}\n`)
}

const write = (event: unknown): void => {
  writeLine(JSON.stringify(event))
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const getResumedSessionId = (args: readonly string[]): string => {
  const index = args.indexOf('--resume')
  return index === -1 ? '' : args[index + 1] || ''
}

const isAuthStatus = (args: readonly string[]): boolean =>
  args[0] === 'auth' && args[1] === 'status'

const writeAuthStatus = (data: Readonly<MockClaudeData>): void => {
  const account = data.account || {}
  const loggedIn = account.loggedIn ?? true
  const subscriptionType =
    account.subscriptionType === undefined ? 'pro' : account.subscriptionType
  const authMethod = account.authMethod ?? (loggedIn ? 'claude.ai' : 'none')
  // Matches the fields printed by `claude auth status --json`.
  write({
    apiProvider: 'firstParty',
    authMethod,
    loggedIn,
    ...(loggedIn && subscriptionType !== null && { subscriptionType }),
  })
  if (!loggedIn) {
    process.exitCode = 1
  }
}

const writeScriptedEvents = async (
  events: readonly unknown[],
  sessionId: string,
  delayMs: number,
): Promise<void> => {
  for (const event of events) {
    if (delayMs) {
      await sleep(delayMs)
    }
    if (typeof event === 'string') {
      writeLine(event)
    } else if (event && typeof event === 'object') {
      write({ session_id: sessionId, ...event })
    }
  }
}

const writeTextStream = async (
  chunks: readonly string[],
  sessionId: string,
  delayMs: number,
): Promise<void> => {
  const messageId = 'mock-message-1'
  write({
    event: { message: { id: messageId }, type: 'message_start' },
    session_id: sessionId,
    type: 'stream_event',
  })
  write({
    event: {
      content_block: { text: '', type: 'text' },
      index: 0,
      type: 'content_block_start',
    },
    session_id: sessionId,
    type: 'stream_event',
  })
  for (const chunk of chunks) {
    if (delayMs) {
      await sleep(delayMs)
    }
    write({
      event: {
        delta: { text: chunk, type: 'text_delta' },
        index: 0,
        type: 'content_block_delta',
      },
      session_id: sessionId,
      type: 'stream_event',
    })
  }
}

export const runMockClaude = async (args: readonly string[]): Promise<void> => {
  const data = decodeMockData(args[0])
  const cliArgs = args.slice(1)
  if (isAuthStatus(cliArgs)) {
    writeAuthStatus(data)
    return
  }
  const input = await readStdin()
  const prompt = input.trim()
  const resumed = getResumedSessionId(cliArgs)
  const sessionId = resumed || data.sessionId || defaultSessionId
  const chunks = data.chunks || [
    ...(resumed ? [`[resumed ${resumed}] `] : []),
    'Mock Claude received: ',
    prompt,
  ]
  const delayMs = data.delayMs ?? 0
  if (data.stderr) {
    process.stderr.write(data.stderr)
  }
  write({ session_id: sessionId, subtype: 'init', type: 'system' })
  if (data.events) {
    await writeScriptedEvents(data.events, sessionId, delayMs)
  } else {
    await writeTextStream(chunks, sessionId, delayMs)
  }
  if (data.hang) {
    setInterval(() => {}, 1000)
    return
  }
  if (data.exitCode) {
    process.exitCode = data.exitCode
    return
  }
  if (data.events) {
    return
  }
  write({
    is_error: Boolean(data.isError),
    result: data.resultText ?? chunks.join(''),
    session_id: sessionId,
    subtype: data.isError ? 'error_during_execution' : 'success',
    type: 'result',
  })
}
