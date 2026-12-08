import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import {
  getMockAuthStatus,
  getMockRunOutput,
  isAuthStatus,
} from '../MockClaudeOutput/MockClaudeOutput.ts'

// A stand-in for the `claude` CLI used by tests. It writes the output of
// MockClaudeOutput, which the in-memory mock in the extension worker shares.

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

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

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
