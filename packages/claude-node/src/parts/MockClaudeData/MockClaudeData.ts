import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'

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

const write = (event: Readonly<Record<string, unknown>>): void => {
  process.stdout.write(`${JSON.stringify(event)}\n`)
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const getResumedSessionId = (args: readonly string[]): string => {
  const index = args.indexOf('--resume')
  return index === -1 ? '' : args[index + 1] || ''
}

export const runMockClaude = async (args: readonly string[]): Promise<void> => {
  const data = decodeMockData(args[0])
  const input = await readStdin()
  const prompt = input.trim()
  const resumed = getResumedSessionId(args)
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
  if (data.hang) {
    setInterval(() => {}, 1000)
    return
  }
  if (data.exitCode) {
    process.exitCode = data.exitCode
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
