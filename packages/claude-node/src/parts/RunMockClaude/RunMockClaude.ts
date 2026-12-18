/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockAuthStatusOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'
import { decodeMockData } from '../DecodeMockData/DecodeMockData.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import { getMockCommandsOutput } from '../GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getMockControlResult } from '../GetMockControlResult/GetMockControlResult.ts'
import { getMockRewindOutput, getMockRunOutput } from '../GetMockRunOutput/GetMockRunOutput.ts'
import { getMockUsageOutput } from '../GetMockUsageOutput/GetMockUsageOutput.ts'
import { getString } from '../GetString/GetString.ts'
import { isAuthStatus } from '../IsAuthStatus/IsAuthStatus.ts'
import { isPromptLine } from '../IsPromptLine/IsPromptLine.ts'
import { isUsageCommand } from '../IsUsageCommand/IsUsageCommand.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { sleep } from '../Sleep/Sleep.ts'
import { StdinLines } from '../StdinLines/StdinLines.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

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

const parseLine = (line: string): unknown => {
  try {
    return JSON.parse(line)
  } catch {
    return undefined
  }
}

/**
Waits for the control response to a request, or undefined when stdin ended.
*/
const readControlResponse = async (stdin: StdinLines, requestId: string): Promise<unknown> => {
  let line = await stdin.next()
  while (line !== undefined) {
    const event = parseLine(line)
    if (
      isRecord(event) &&
      getString(event, 'type') === 'control_response' &&
      isRecord(event.response) &&
      getString(event.response, 'request_id') === requestId
    ) {
      return event
    }
    line = await stdin.next()
  }
  return undefined
}

/**
Like the Claude CLI, waits for the response to a control request, and writes
the tool result that follows from it.
*/
const answerControlRequest = async (stdin: StdinLines, line: string, sessionId: string): Promise<void> => {
  const event = parseLine(line)
  const request = parseControlRequest(event)
  if (!request) {
    return
  }
  const response = await readControlResponse(stdin, request.requestId)
  const result = getMockControlResult(event, response, sessionId)
  if (response && result) {
    process.stdout.write(`${JSON.stringify(result)}\n`)
  }
}

const getSessionId = (lines: readonly { readonly line: string }[]): string => {
  const init = parseLine(lines[0]?.line || '')
  return isRecord(init) ? getString(init, 'session_id') : ''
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
  const input = await readInput(stdin)
  // An initialize control request without a prompt lists the commands.
  const commandsOutput = isPromptLine(input.trim().split('\n').at(-1) || '') ? undefined : getMockCommandsOutput(data, input)
  if (commandsOutput !== undefined) {
    process.stdout.write(commandsOutput)
    stdin.close()
    return
  }
  const output = getMockRunOutput(data, cliArgs, input)
  const sessionId = getSessionId(output.lines)
  if (output.stderr) {
    process.stderr.write(output.stderr)
  }
  for (const { delayMs, line } of output.lines) {
    if (delayMs) {
      await sleep(delayMs)
    }
    if (!line) {
      continue
    }

    process.stdout.write(`${line}\n`)
    await answerControlRequest(stdin, line, sessionId)
  }
  if (output.hang) {
    setInterval(() => {}, 1000)
    return
  }
  // The CLI waits for more prompts until stdin ends; the mock CLI exits after
  // one prompt.
  stdin.close()
  if (output.exitCode) {
    process.exitCode = output.exitCode
  }
}
