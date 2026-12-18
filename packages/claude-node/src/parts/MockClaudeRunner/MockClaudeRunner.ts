/* eslint-disable unicorn/consistent-class-member-order */
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type {
  AccountStatus,
  CommandList,
  ErrorKind,
  MockClaudeData,
  RewindFilesOptions,
  RunSnapshot,
  RunStatus,
  SessionEntry,
  SessionSummary,
  StartRunOptions,
  UsageReport,
} from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockRunOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { classifyRunError } from '../ClassifyRunError/ClassifyRunError.ts'
import { getClaudeArgs, getRewindFilesArgs } from '../ClaudeArgs/ClaudeArgs.ts'
import { createStreamState } from '../CreateStreamState/CreateStreamState.ts'
import { getCommandsErrorList, getCommandsResponse } from '../GetCommandsResponse/GetCommandsResponse.ts'
import { commandsRequestId, getInitializeRequest } from '../GetInitializeRequest/GetInitializeRequest.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import { getMockCommandsOutput } from '../GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getMockRewindOutput, getMockRunOutput } from '../GetMockRunOutput/GetMockRunOutput.ts'
import { getMockTranscript } from '../GetMockTranscript/GetMockTranscript.ts'
import { getMockUsageOutput } from '../GetMockUsageOutput/GetMockUsageOutput.ts'
import { getNotInstalledMessage } from '../GetNotInstalledMessage/GetNotInstalledMessage.ts'
import { getPromptCacheInfo } from '../GetPromptCacheInfo/GetPromptCacheInfo.ts'
import { getPromptInput } from '../GetPromptInput/GetPromptInput.ts'
import { getRewindError } from '../GetRewindError/GetRewindError.ts'
import { getSessionEntries } from '../GetSessionEntries/GetSessionEntries.ts'
import { getSessionTitle } from '../GetSessionTitle/GetSessionTitle.ts'
import { handleClaudeEvent } from '../HandleClaudeEvent/HandleClaudeEvent.ts'
import { JsonLineDecoder } from '../JsonLineDecoder/JsonLineDecoder.ts'
import { parseAccountStatus } from '../ParseAccountStatus/ParseAccountStatus.ts'
import { getUsageErrorReport, parseUsageOutput } from '../ParseUsageOutput/ParseUsageOutput.ts'

// Runs the mock Claude CLI output in memory instead of in a child process.
// It does not use node APIs, so tests can use it where no node process is
// available, for example in the extension worker on the web. It reports runs
// in the same way as ClaudeRunner with the mock CLI.

interface MockRun {
  error: string
  errorDetail: string
  errorKind: ErrorKind
  readonly id: string
  readonly promptId: string
  status: RunStatus
  stream: StreamState
  version: number
  readonly waiters: Set<() => void>
}

const maximumFinishedRuns = 20
const defaultWaitTimeout = 10_000
const mockExecutable = 'claude'

const delay = async (ms: number): Promise<void> => {
  const { promise, resolve } = Promise.withResolvers<void>()
  globalThis.setTimeout(resolve, ms)
  await promise
}

export class MockClaudeRunner {
  private data: Readonly<MockClaudeData>
  private nextRunId = 1
  private readonly runs = new Map<string, MockRun>()

  constructor(data: Readonly<MockClaudeData> = {}) {
    this.data = data
  }

  useMockData(data: Readonly<MockClaudeData> = {}): void {
    this.stopAll()
    this.data = data
  }

  private snapshot(run: Readonly<MockRun>): RunSnapshot {
    return {
      blocks: run.stream.blocks,
      error: run.error,
      errorDetail: run.errorDetail,
      errorKind: run.errorKind,
      id: run.id,
      messageId: run.stream.lastMessageId,
      output: run.stream.output,
      promptCache: getPromptCacheInfo(run.stream, Date.now()),
      promptId: run.promptId,
      rateLimit: run.stream.rateLimit,
      sessionId: run.stream.sessionId,
      status: run.status,
      version: run.version,
    }
  }

  private notify(run: MockRun): void {
    run.version++
    const waiters = [...run.waiters]
    run.waiters.clear()
    for (const waiter of waiters) {
      waiter()
    }
  }

  private finish(run: MockRun, status: RunStatus, error = '', errorKind: ErrorKind = '', errorDetail = ''): void {
    if (run.status !== 'running') {
      return
    }
    run.status = status
    run.error = error
    run.errorKind = error ? errorKind || 'unknown' : ''
    run.errorDetail = errorDetail
    this.notify(run)
    this.pruneRuns()
  }

  private pruneRuns(): void {
    const finished = this.runs
      .values()
      .filter((run) => run.status !== 'running')
      .toArray()
    const excess = finished.slice(0, Math.max(0, finished.length - maximumFinishedRuns))
    for (const run of excess) {
      this.runs.delete(run.id)
    }
  }

  private getRun(runId: string): MockRun {
    const run = this.runs.get(runId)
    if (!run) {
      throw new Error(`Unknown Claude run: ${runId}`)
    }
    return run
  }

  private async play(run: MockRun, output: Readonly<MockRunOutput>): Promise<void> {
    // Like the output of a child process, the output arrives after start
    // returns.
    await delay(0)
    const decoder = new JsonLineDecoder()
    for (const { delayMs, line } of output.lines) {
      if (delayMs) {
        await delay(delayMs)
      }
      if (run.status !== 'running') {
        return
      }
      if (!line) {
        continue
      }
      for (const event of decoder.push(`${line}\n`)) {
        run.stream = handleClaudeEvent(run.stream, event)
      }
      this.notify(run)
    }
    if (output.hang || run.status !== 'running') {
      return
    }
    const error = classifyRunError(run.stream, {
      code: output.exitCode,
      invalidLineCount: decoder.invalidLineCount,
      signal: null,
      stderr: output.stderr,
    })
    if (error) {
      this.finish(run, 'failed', error.message, error.kind, error.detail)
      return
    }
    this.finish(run, 'completed')
  }

  private async failNotInstalled(run: MockRun): Promise<void> {
    await delay(0)
    this.finish(run, 'failed', getNotInstalledMessage(mockExecutable), 'notInstalled')
  }

  start(options: Readonly<StartRunOptions>): RunSnapshot {
    const prompt = options.prompt.trim()
    if (!prompt) {
      throw new Error('Enter a prompt for Claude.')
    }
    const runNumber = this.nextRunId++
    const run: MockRun = {
      error: '',
      errorDetail: '',
      errorKind: '',
      id: `run-${runNumber}`,
      // The uuid that the CLI would keep for the prompt in the session.
      promptId: `mock-prompt-${runNumber}`,
      status: 'running',
      stream: createStreamState(),
      version: 0,
      waiters: new Set(),
    }
    this.runs.set(run.id, run)
    if (this.data.notInstalled) {
      void this.failNotInstalled(run)
    } else {
      const output = getMockRunOutput(this.data, getClaudeArgs(options), getPromptInput(prompt, run.promptId))
      void this.play(run, output)
    }
    return this.snapshot(run)
  }

  async getAccount(): Promise<AccountStatus> {
    if (this.data.notInstalled) {
      return {
        authMethod: '',
        email: '',
        error: getNotInstalledMessage(mockExecutable),
        installed: false,
        loggedIn: false,
        organization: '',
        subscriptionType: '',
      }
    }
    return parseAccountStatus(getMockAuthStatus(this.data).stdout)
  }

  async getUsage(): Promise<UsageReport> {
    if (this.data.notInstalled) {
      return getUsageErrorReport(getNotInstalledMessage(mockExecutable))
    }
    const delayMs = this.data.delayMs ?? 0
    if (delayMs) {
      await delay(delayMs)
    }
    return parseUsageOutput(getMockUsageOutput(this.data).stdout)
  }

  // Like listCommands of ClaudeRunner, the commands are read from the control
  // response of the mock CLI.
  async listCommands(): Promise<CommandList> {
    if (this.data.notInstalled) {
      return getCommandsErrorList(getNotInstalledMessage(mockExecutable))
    }
    const output = getMockCommandsOutput(this.data, getInitializeRequest(commandsRequestId)) || ''
    const events = new JsonLineDecoder().push(output)
    for (const event of events) {
      const list = getCommandsResponse(event, commandsRequestId)
      if (list) {
        return list
      }
    }
    return getCommandsErrorList('The Claude CLI did not list its commands.')
  }

  async rewindFiles(options: Readonly<RewindFilesOptions>): Promise<void> {
    getRewindFilesArgs(options.sessionId, options.promptId)
    const output = getMockRewindOutput(this.data, options.promptId)
    if (output.exitCode) {
      throw new Error(getRewindError(output.stdout))
    }
  }

  async listFiles(): Promise<readonly string[]> {
    return this.data.files || []
  }

  // Like listSessions, the sessions are read from their transcripts.
  async listSessions(): Promise<readonly SessionSummary[]> {
    const sessions: SessionSummary[] = []
    const mockSessions = this.data.sessions || []
    for (const session of mockSessions) {
      const title = getSessionTitle(getMockTranscript(session))
      if (title) {
        sessions.push({
          ageMs: session.ageMs || 0,
          sessionId: session.sessionId,
          title,
        })
      }
    }
    return sessions.toSorted((a, b) => a.ageMs - b.ageMs)
  }

  async readSession(sessionId: string): Promise<readonly SessionEntry[]> {
    const session = this.data.sessions?.find((candidate) => candidate.sessionId === sessionId)
    if (!session) {
      throw new Error(`The Claude session ${sessionId} was not found.`)
    }
    return getSessionEntries(getMockTranscript(session), sessionId)
  }

  async read(runId: string, afterVersion = -1, timeout = defaultWaitTimeout): Promise<RunSnapshot> {
    const run = this.getRun(runId)
    if (run.version > afterVersion || run.status !== 'running') {
      return this.snapshot(run)
    }
    const { promise, resolve } = Promise.withResolvers<void>()
    const timer = globalThis.setTimeout(resolve, timeout)
    run.waiters.add(resolve)
    await promise
    globalThis.clearTimeout(timer)
    run.waiters.delete(resolve)
    return this.snapshot(run)
  }

  stop(runId: string): RunSnapshot {
    const run = this.getRun(runId)
    this.finish(run, 'stopped')
    return this.snapshot(run)
  }

  stopAll(): void {
    for (const run of this.runs.values()) {
      if (run.status === 'running') {
        this.stop(run.id)
      }
    }
  }
}
