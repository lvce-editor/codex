import { decodeMockData } from '../DecodeMockData/DecodeMockData.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import {
  getMockRewindOutput,
  getMockRunOutput,
} from '../GetMockRunOutput/GetMockRunOutput.ts'
import { isAuthStatus } from '../IsAuthStatus/IsAuthStatus.ts'
import { readStdin } from '../ReadStdin/ReadStdin.ts'
import { sleep } from '../Sleep/Sleep.ts'

export const runMockClaude = async (args: readonly string[]): Promise<void> => {
  const data = decodeMockData(args[0])
  const cliArgs = args.slice(1)
  if (isAuthStatus(cliArgs)) {
    const status = getMockAuthStatus(data)
    process.stdout.write(status.stdout)
    if (status.exitCode) {
      process.exitCode = status.exitCode
    }
    return
  }
  const rewindIndex = cliArgs.indexOf('--rewind-files')
  if (rewindIndex !== -1) {
    const rewind = getMockRewindOutput(data, cliArgs[rewindIndex + 1] || '')
    process.stdout.write(rewind.stdout)
    if (rewind.exitCode) {
      process.exitCode = rewind.exitCode
    }
    return
  }
  const input = await readStdin()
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
