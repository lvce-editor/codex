import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockRunOutput, MockOutputLine } from '../MockClaudeOutput/MockClaudeOutput.ts'
import { getMockModelId } from '../GetMockModelId/GetMockModelId.ts'
import { getMockTurnData } from '../GetMockTurnData/GetMockTurnData.ts'
import { getPromptFromInput } from '../GetPromptFromInput/GetPromptFromInput.ts'
import { getResumedSessionId } from '../GetResumedSessionId/GetResumedSessionId.ts'
import { getScriptedLines } from '../GetScriptedLines/GetScriptedLines.ts'
import { getTextStreamLines } from '../GetTextStreamLines/GetTextStreamLines.ts'
import { defaultSessionId, mockMessageId } from '../MockClaudeOutput/MockClaudeOutput.ts'

const getArgument = (args: readonly string[], name: string): string => {
  const index = args.indexOf(name)
  return index === -1 ? '' : args[index + 1] || ''
}

/**
The fast_mode_state of the init event of the mock CLI, like the Claude CLI
reports it when fast mode is chosen in its settings, or an empty string.
*/
const getMockFastModeState = (data: Readonly<MockClaudeData>, args: readonly string[]): string => {
  const settings = getArgument(args, '--settings')
  if (!settings.includes('"fastMode":true')) {
    return ''
  }
  return data.fastModeUnsupported ? 'off' : 'on'
}

// The init event of the mock CLI, which reports its model and fast mode like the
// Claude CLI.
const getMockInitEvent = (model: string, fastModeState: string, sessionId: string): Readonly<Record<string, string>> => ({
  ...(fastModeState && { fast_mode_state: fastModeState }),
  ...(model && { model }),
  session_id: sessionId,
  subtype: 'init',
  type: 'system',
})

/**
The stderr that the mock CLI writes. Without stderrCharacters, it writes
stderr as given.
*/
const getMockStderr = (data: Readonly<MockClaudeData>): string => data.stderr || (data.stderrCharacters ? 'x'.repeat(data.stderrCharacters) : '')

const getResumeLabel = (resumed: string, resumeSessionAt: string, forked: boolean): string => {
  if (!resumed) {
    return ''
  }
  if (!forked) {
    return `[resumed ${resumed}] `
  }
  return resumeSessionAt ? `[forked ${resumed} at ${resumeSessionAt}] ` : `[forked ${resumed}] `
}

/**
The uuid of the assistant message that answers a prompt of the mock CLI.
*/
export const getMockReplyId = (promptId: string): string => `mock-reply-${promptId || '1'}`

/**
The session of a mock CLI process with the given arguments. A process that
neither resumes nor forks a session starts the given new session.
*/
export const getMockSessionId = (data: Readonly<MockClaudeData>, cliArgs: readonly string[], newSessionId = ''): string => {
  const resumed = getResumedSessionId(cliArgs)
  // A fork continues in a new session.
  const forked = cliArgs.includes('--fork-session')
  return (resumed && (forked ? `${resumed}-fork` : resumed)) || newSessionId || data.sessionId || defaultSessionId
}

/**
Which prompt of its process the mock CLI answers. The CLI process stays alive
between the prompts of a session.
*/
export interface MockTurnInfo {
  // 1 for the first prompt of the process.
  readonly promptNumber: number
  // The session of the process, see getMockSessionId.
  readonly sessionId: string
}

const getPromptLabel = (cliArgs: readonly string[], turn: Readonly<MockTurnInfo>): string => {
  if (turn.promptNumber > 1) {
    return `[session ${turn.sessionId}, prompt ${turn.promptNumber}] `
  }
  return getResumeLabel(getResumedSessionId(cliArgs), getArgument(cliArgs, '--resume-session-at'), cliArgs.includes('--fork-session'))
}

const isResultEvent = (event: unknown): boolean =>
  typeof event === 'object' && event !== null && 'type' in event && (event as { readonly type: unknown }).type === 'result'

/**
The output style of the `--settings` option of the CLI args, or an empty string.
*/
const getOutputStyleSetting = (args: readonly string[]): string => {
  const index = args.indexOf('--settings')
  if (index === -1) {
    return ''
  }
  try {
    const settings: unknown = JSON.parse(args[index + 1] ?? '')
    return typeof settings === 'object' && settings !== null && 'outputStyle' in settings && typeof settings.outputStyle === 'string'
      ? settings.outputStyle
      : ''
  } catch {
    return ''
  }
}

/**
A run with an output style setting names it first, so that the e2e tests can
see which style the next request uses.
*/
const getOutputStyleChunks = (args: readonly string[]): readonly string[] => {
  const outputStyle = getOutputStyleSetting(args)
  return outputStyle ? [`Output style: ${outputStyle}. `] : []
}

/**
A run with a `--thinking` option names its mode, so that the e2e tests can see
whether the next request turns thinking off.
*/
const getThinkingChunks = (args: readonly string[]): readonly string[] => {
  const thinking = getArgument(args, '--thinking')
  return thinking ? [`Thinking: ${thinking}. `] : []
}

/**
Returns what the mock CLI writes for a prompt. Without turn information, the
prompt is the first one of its process.
*/
export const getMockRunOutput = (
  mockData: Readonly<MockClaudeData>,
  cliArgs: readonly string[],
  input: string,
  turnInfo?: Readonly<MockTurnInfo>,
): MockRunOutput => {
  const turn = turnInfo || { promptNumber: 1, sessionId: getMockSessionId(mockData, cliArgs) }
  const { prompt, promptId } = cliArgs.includes('--input-format') ? getPromptFromInput(input) : { prompt: input.trim(), promptId: '' }
  const data = getMockTurnData(mockData, prompt)
  const { sessionId } = turn
  // The events of the nth prompt of a process come from promptEvents, so that
  // a retry of a failed prompt can succeed.
  const events = data.promptEvents?.[turn.promptNumber - 1] ?? data.events
  const promptLabel = getPromptLabel(cliArgs, turn)
  const chunks = data.chunks || [
    ...getOutputStyleChunks(cliArgs),
    ...getThinkingChunks(cliArgs),
    ...(promptLabel ? [promptLabel] : []),
    'Mock Claude received: ',
    prompt,
  ]
  const delayMs = data.delayMs ?? 0
  // A run whose prompt contains failingPrompt exits with an error, like a CLI
  // that fails, while the other runs still succeed.
  const failed = Boolean(data.failingPrompt && prompt.includes(data.failingPrompt))
  const alias = getArgument(cliArgs, '--model')
  const model = alias ? getMockModelId(alias) : mockData.defaultModel || ''
  const lines: MockOutputLine[] = [
    {
      delayMs: 0,
      line: JSON.stringify(getMockInitEvent(model, getMockFastModeState(mockData, cliArgs), sessionId)),
    },
    ...(events ? getScriptedLines(events, sessionId, delayMs) : getTextStreamLines(chunks, sessionId, delayMs)),
  ]
  const hang = Boolean(data.hang)
  const exitCode = failed ? 1 : data.exitCode || 0
  if (!hang && !exitCode && !events) {
    // The complete message follows its streamed parts, with the uuid that it
    // has in the session.
    lines.push(
      {
        delayMs: 0,
        line: JSON.stringify({
          message: {
            content: [{ text: chunks.join(''), type: 'text' }],
            id: mockMessageId,
            role: 'assistant',
            type: 'message',
          },
          parent_tool_use_id: null,
          session_id: sessionId,
          type: 'assistant',
          uuid: getMockReplyId(promptId),
        }),
      },
      {
        delayMs: 0,
        line: JSON.stringify({
          is_error: Boolean(data.isError),
          result: data.resultText ?? chunks.join(''),
          session_id: sessionId,
          subtype: data.isError ? 'error_during_execution' : 'success',
          type: 'result',
        }),
      },
    )
  }
  const hasResult = events ? events.some(isResultEvent) : !hang && !exitCode
  return {
    exitCode: hang ? 0 : exitCode,
    hang,
    hasResult,
    lines,
    stderr: failed ? getMockStderr(data) || 'The mock CLI failed.' : getMockStderr(data),
  }
}

/**
Returns what the mock CLI writes for `--rewind-files`. Like the CLI, it writes
errors to stdout.
*/
export const getMockRewindOutput = (data: Readonly<MockClaudeData>, promptId: string): { readonly exitCode: number; readonly stdout: string } =>
  data.rewindError
    ? { exitCode: 1, stdout: `Error: Failed to rewind: ${data.rewindError}\n` }
    : { exitCode: 0, stdout: `Files rewound to state at message ${promptId}\n` }
