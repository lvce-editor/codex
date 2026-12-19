/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockAuthStatusOutput, MockRunOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'
import { decodeMockData } from '../DecodeMockData/DecodeMockData.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import { getMockCommandsOutput } from '../GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getMockControlResult } from '../GetMockControlResult/GetMockControlResult.ts'
import { getMockInterruptedEvents } from '../GetMockInterruptedEvents/GetMockInterruptedEvents.ts'
import { getMockRewindOutput, getMockRunOutput, getMockSessionId } from '../GetMockRunOutput/GetMockRunOutput.ts'
import { getMockUsageOutput } from '../GetMockUsageOutput/GetMockUsageOutput.ts'
import { isAuthStatus } from '../IsAuthStatus/IsAuthStatus.ts'
import { isPromptLine } from '../IsPromptLine/IsPromptLine.ts'
import { isUsageCommand } from '../IsUsageCommand/IsUsageCommand.ts'
import { MockCliInput } from '../MockCliInput/MockCliInput.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { parseJsonLine } from '../ParseJsonLine/ParseJsonLine.ts'
import { StdinLines } from '../StdinLines/StdinLines.ts'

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
Reads stdin up to the prompt. Without a prompt, such as for the initialize
request that lists the commands, it reads until stdin ends.
*/
const readInput = async (stdin: StdinLines): Promise<string> => {
  let input = ''
  let line = await stdin.next()
  while (line !== undefined) {
    input += `${line}\n`
    if (isPromptLine(line)) {
      break
    }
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
Writes the output of one prompt. Like the Claude CLI, it waits for the
response to each control request and writes the tool result that follows from
it. Returns whether the turn was interrupted.
*/
/**
Writes a line of a turn. After a control request, it waits for the response
and writes the tool result that follows from it.
*/
const playLine = async (input: MockCliInput, line: string, sessionId: string, interrupts: number): Promise<void> => {
  writeLine(`${line}\n`)
  const event = parseJsonLine(line)
  const request = parseControlRequest(event)
  if (!request) {
    return
  }
  const response = await input.waitForResponse(request.requestId, interrupts)
  if (input.interrupts > interrupts) {
    return
  }
  const result = getMockControlResult(event, response, sessionId)
  if (response && result) {
    writeEvent(result)
  }
}

const playTurn = async (input: MockCliInput, output: Readonly<MockRunOutput>, sessionId: string): Promise<boolean> => {
  const { interrupts } = input
  const isInterrupted = (): boolean => input.interrupts > interrupts
  for (const { delayMs, line } of output.lines) {
    if (delayMs) {
      await input.sleep(delayMs, interrupts)
    }
    if (isInterrupted()) {
      return true
    }
    if (line) {
      await playLine(input, line, sessionId, interrupts)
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
  const firstInput = await readInput(stdin)
  // An initialize control request without a prompt lists the commands.
  const firstPrompt = firstInput.trim().split('\n').at(-1) || ''
  if (!isPromptLine(firstPrompt)) {
    process.stdout.write(getMockCommandsOutput(data, firstInput) || '')
    stdin.close()
    return
  }
  // Like the Claude CLI, the mock CLI answers prompts until stdin ends.
  const input = new MockCliInput(stdin, writeLine)
  input.start()
  const sessionId = getMockSessionId(data, cliArgs)
  let promptLine: string | undefined = firstPrompt
  let promptNumber = 0
  while (promptLine !== undefined) {
    promptNumber++
    const output = getMockRunOutput(data, cliArgs, `${promptLine}\n`, { promptNumber, sessionId })
    if (output.stderr) {
      process.stderr.write(output.stderr)
    }
    const interrupted = await playTurn(input, output, sessionId)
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
