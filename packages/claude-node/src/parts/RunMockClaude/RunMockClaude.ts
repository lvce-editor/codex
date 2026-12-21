/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { MockClaudeData, PermissionRule } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockAuthStatusOutput, MockRunOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'
import type { ControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { decodeMockData } from '../DecodeMockData/DecodeMockData.ts'
import { getAllowedRules, isAllowResponse } from '../GetAllowedRules/GetAllowedRules.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import { getMockCommandsOutput } from '../GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getMockContextUsageOutput } from '../GetMockContextUsageOutput/GetMockContextUsageOutput.ts'
import { getMockControlResult } from '../GetMockControlResult/GetMockControlResult.ts'
import { getMockHooksOutput } from '../GetMockHooksOutput/GetMockHooksOutput.ts'
import { getMockInterruptedEvents } from '../GetMockInterruptedEvents/GetMockInterruptedEvents.ts'
import { getMockMcpOutput } from '../GetMockMcpOutput/GetMockMcpOutput.ts'
import { getMockRewindOutput, getMockRunOutput, getMockSessionId } from '../GetMockRunOutput/GetMockRunOutput.ts'
import { getMockUsageOutput } from '../GetMockUsageOutput/GetMockUsageOutput.ts'
import { getToolResultIds, hasOnlyToolResultsOf } from '../GetToolResultIds/GetToolResultIds.ts'
import { isAuthStatus } from '../IsAuthStatus/IsAuthStatus.ts'
import { isPromptLine } from '../IsPromptLine/IsPromptLine.ts'
import { isUsageCommand } from '../IsUsageCommand/IsUsageCommand.ts'
import { matchesPermissionRule } from '../MatchesPermissionRule/MatchesPermissionRule.ts'
import { MockCliInput } from '../MockCliInput/MockCliInput.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { parseJsonLine } from '../ParseJsonLine/ParseJsonLine.ts'
import { StdinLines } from '../StdinLines/StdinLines.ts'

// The outputs of the control requests that the mock CLI answers without a
// prompt: initialize lists the commands, get_hooks_listing the hooks,
// mcp_status the MCP servers and get_context_usage the context usage.
const controlOutputs = [getMockCommandsOutput, getMockHooksOutput, getMockMcpOutput, getMockContextUsageOutput]

const getMockControlRequestOutput = (data: Readonly<MockClaudeData>, line: string): string =>
  controlOutputs.map((getOutput) => getOutput(data, line) || '').join('')

const writeOutput = (output: Readonly<MockAuthStatusOutput>): void => {
  process.stdout.write(output.stdout)
  if (output.exitCode) {
    process.exitCode = output.exitCode
  }
}

/**
The output of a command of the mock CLI that is not a prompt run, such as
`claude auth status`, or undefined for a prompt run.
*/
const getCommandOutput = (data: Readonly<MockClaudeData>, cliArgs: readonly string[]): MockAuthStatusOutput | undefined => {
  if (isAuthStatus(cliArgs)) {
    return getMockAuthStatus(data)
  }
  if (isUsageCommand(cliArgs)) {
    return getMockUsageOutput(data)
  }
  const rewindIndex = cliArgs.indexOf('--rewind-files')
  if (rewindIndex !== -1) {
    return getMockRewindOutput(data, cliArgs[rewindIndex + 1] || '')
  }
  return undefined
}

/**
Reads stdin up to the prompt. Like the Claude CLI, control requests before
it, such as the initialize request that lists the commands, are answered
right away. Without a prompt, it reads until stdin ends.
*/
const readInput = async (stdin: StdinLines, data: Readonly<MockClaudeData>): Promise<string> => {
  let input = ''
  let line = await stdin.next()
  while (line !== undefined) {
    input += `${line}\n`
    if (isPromptLine(line)) {
      break
    }
    process.stdout.write(getMockControlRequestOutput(data, line))
    line = await stdin.next()
  }
  return input
}

const writeLine = (line: string): void => {
  process.stdout.write(line)
}

const writeEvent = (event: unknown): void => {
  writeLine(`${JSON.stringify(event)}\n`)
}

/**
What the mock CLI keeps while it plays a turn: the allow rules saved during the
session, the tool calls that the turn has a scripted tool result for, and the
scripted results that a denied call replaces.
*/
interface MockTurnContext {
  readonly allowedRules: PermissionRule[]
  readonly interrupts: number
  readonly scriptedResultIds: ReadonlySet<string>
  readonly sessionId: string
  readonly skippedResultIds: Set<string>
}

const isAllowedByRules = (rules: readonly PermissionRule[], request: Readonly<ControlRequest>): boolean =>
  request.subtype === 'can_use_tool' && rules.some((rule) => matchesPermissionRule(rule, request.toolName, request.input))

const getAllowResponse = (request: Readonly<ControlRequest>): unknown => ({
  response: { request_id: request.requestId, response: { behavior: 'allow', updatedInput: request.input }, subtype: 'success' },
  type: 'control_response',
})

/**
Writes the tool result that follows from the response to a control request.
An allowed tool call with a scripted result, such as the output of a Bash
command, keeps that result; a denied one gets the denial instead.
*/
const writeControlResult = (event: unknown, request: Readonly<ControlRequest>, response: unknown, context: Readonly<MockTurnContext>): void => {
  const result = getMockControlResult(event, response, context.sessionId)
  if (!result) {
    return
  }
  if (context.scriptedResultIds.has(request.toolUseId)) {
    if (isAllowResponse(response)) {
      return
    }
    context.skippedResultIds.add(request.toolUseId)
  }
  writeEvent(result)
}

/**
Writes a line of a turn. After a control request, it waits for the response
and writes the tool result that follows from it. Like the Claude CLI, it asks
for no permission that a rule saved with "don't ask again" grants.
*/
const playLine = async (input: MockCliInput, line: string, context: Readonly<MockTurnContext>): Promise<void> => {
  const event = parseJsonLine(line)
  const request = parseControlRequest(event)
  if (request && isAllowedByRules(context.allowedRules, request)) {
    writeControlResult(event, request, getAllowResponse(request), context)
    return
  }
  // The scripted result of a denied tool call is replaced by the denial.
  if (!request && hasOnlyToolResultsOf(event, [...context.skippedResultIds])) {
    return
  }
  writeLine(`${line}\n`)
  if (!request) {
    return
  }
  const response = await input.waitForResponse(request.requestId, context.interrupts)
  if (!response || input.interrupts > context.interrupts) {
    return
  }

  context.allowedRules.push(...getAllowedRules(response))
  writeControlResult(event, request, response, context)
}

/**
Writes the output of one prompt. Returns whether the turn was interrupted.
*/
const playTurn = async (
  input: MockCliInput,
  output: Readonly<MockRunOutput>,
  sessionId: string,
  allowedRules: PermissionRule[],
): Promise<boolean> => {
  const { interrupts } = input
  const context: MockTurnContext = {
    allowedRules,
    interrupts,
    scriptedResultIds: getToolResultIds(output.lines.map((item) => item.line)),
    sessionId,
    skippedResultIds: new Set(),
  }
  const isInterrupted = (): boolean => input.interrupts > interrupts
  for (const { delayMs, line } of output.lines) {
    if (delayMs) {
      await input.sleep(delayMs, interrupts)
    }
    if (isInterrupted()) {
      return true
    }
    if (line) {
      await playLine(input, line, context)
    }
  }
  if (output.hang) {
    await input.waitForInterrupt(interrupts)
  }
  return isInterrupted()
}

export const runMockClaude = async (args: readonly string[]): Promise<void> => {
  const data = decodeMockData(args[0])
  const cliArgs = args.slice(1)
  const commandOutput = getCommandOutput(data, cliArgs)
  if (commandOutput) {
    writeOutput(commandOutput)
    return
  }
  const stdin = new StdinLines()
  const firstInput = await readInput(stdin, data)
  // Control requests without a prompt, such as the initialize request that
  // lists the commands, were answered while stdin was read.
  const firstPrompt = firstInput.trim().split('\n').at(-1) || ''
  if (!isPromptLine(firstPrompt)) {
    stdin.close()
    return
  }
  // Like the Claude CLI, the mock CLI answers prompts until stdin ends.
  const input = new MockCliInput(stdin, writeLine)
  input.start()
  const sessionId = getMockSessionId(data, cliArgs)
  let promptLine: string | undefined = firstPrompt
  let promptNumber = 0
  // Allow rules that "don't ask again" saved during the session.
  const allowedRules: PermissionRule[] = []
  while (promptLine !== undefined) {
    promptNumber++
    const output = getMockRunOutput(data, cliArgs, `${promptLine}\n`, { promptNumber, sessionId })
    if (output.stderr) {
      process.stderr.write(output.stderr)
    }
    const interrupted = await playTurn(input, output, sessionId, allowedRules)
    if (interrupted) {
      for (const event of getMockInterruptedEvents(sessionId)) {
        writeEvent(event)
      }
    } else if (output.exitCode || !output.hasResult) {
      // A CLI that fails, or ends a turn without a result, exits.
      input.close()
      process.exitCode = output.exitCode
      return
    }
    promptLine = await input.nextPrompt()
  }
  input.close()
}
