import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockAuthStatusOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'
import { decodeMockData } from '../DecodeMockData/DecodeMockData.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import { getMockCommandsOutput } from '../GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getMockRewindOutput, getMockRunOutput } from '../GetMockRunOutput/GetMockRunOutput.ts'
import { getMockUsageOutput } from '../GetMockUsageOutput/GetMockUsageOutput.ts'
import { isAuthStatus } from '../IsAuthStatus/IsAuthStatus.ts'
import { isUsageCommand } from '../IsUsageCommand/IsUsageCommand.ts'
import { readStdin } from '../ReadStdin/ReadStdin.ts'
import { sleep } from '../Sleep/Sleep.ts'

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

export const runMockClaude = async (args: readonly string[]): Promise<void> => {
  const data = decodeMockData(args[0])
  const cliArgs = args.slice(1)
  const commandOutput = getCommandOutput(data, cliArgs)
  if (commandOutput) {
    writeOutput(commandOutput)
    return
  }
  const input = await readStdin()
  // An initialize control request without a prompt lists the commands.
  const commandsOutput = getMockCommandsOutput(data, input)
  if (commandsOutput !== undefined) {
    process.stdout.write(commandsOutput)
    return
  }
  const output = getMockRunOutput(data, cliArgs, input)
  if (output.stderr) {
    process.stderr.write(output.stderr)
  }
  for (const { delayMs, line } of output.lines) {
    if (delayMs) {
      await sleep(delayMs)
    }
    if (line) {
      process.stdout.write(`${line}\n`)
    }
  }
  if (output.hang) {
    setInterval(() => {}, 1000)
    return
  }
  if (output.exitCode) {
    process.exitCode = output.exitCode
  }
}
