/* eslint-disable unicorn/consistent-class-member-order */
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
// cspell:ignore CHECKPOINTING

import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  AccountStatus,
  ClaudeRunnerOptions,
  CommandList,
  CommandOptions,
  ErrorKind,
  ConfigureOptions,
  ExecutableResolution,
  HooksListing,
  HooksOptions,
  McpServerListing,
  McpStatusOptions,
  ContextUsage,
  ContextUsageOptions,
  LogoutResult,
  MockClaudeData,
  PermissionDecision,
  PlanDecision,
  PluginListing,
  QuestionAnswers,
  RewindFilesOptions,
  RunSnapshot,
  RunStatus,
  SpawnProcess,
  StartRunOptions,
  StatusOptions,
  StatusReport,
  UsageOptions,
  UsageReport,
} from '../ClaudeTypes/ClaudeTypes.ts'
import type { PermissionRequest, PlanRequest, QuestionRequest } from '../HandleControlRequest/HandleControlRequest.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { appendLog, appendLogLine } from '../AppendLog/AppendLog.ts'
import { classifyRunError } from '../ClassifyRunError/ClassifyRunError.ts'
import { getClaudeArgs, getCommandsArgs, getContextUsageArgs, getRewindFilesArgs, getUsageArgs } from '../ClaudeArgs/ClaudeArgs.ts'
import { createResolveEnvironment } from '../CreateResolveEnvironment/CreateResolveEnvironment.ts'
import { createStreamState } from '../CreateStreamState/CreateStreamState.ts'
import { getCommandsErrorList, getCommandsResponse } from '../GetCommandsResponse/GetCommandsResponse.ts'
import { getContextUsageInfo } from '../GetContextUsageInfo/GetContextUsageInfo.ts'
import { contextUsageRequestId, getContextUsageRequest } from '../GetContextUsageRequest/GetContextUsageRequest.ts'
import { getContextUsageError, getContextUsageResponse } from '../GetContextUsageResponse/GetContextUsageResponse.ts'
import { getControlErrorResponse, getControlResponse } from '../GetControlResponse/GetControlResponse.ts'
import { getExecutableEnvironment } from '../GetExecutableEnvironment/GetExecutableEnvironment.ts'
import { generateSessionTitleRequestId, getGenerateSessionTitleRequest } from '../GetGenerateSessionTitleRequest/GetGenerateSessionTitleRequest.ts'
import {
  getGenerateSessionTitleErrorResult,
  getGenerateSessionTitleResponse,
} from '../GetGenerateSessionTitleResponse/GetGenerateSessionTitleResponse.ts'
import { getHooksListingRequest, hooksRequestId } from '../GetHooksListingRequest/GetHooksListingRequest.ts'
import { getHooksErrorListing, getHooksResponse } from '../GetHooksResponse/GetHooksResponse.ts'
import { commandsRequestId, getInitializeRequest } from '../GetInitializeRequest/GetInitializeRequest.ts'
import { getInterruptRequest } from '../GetInterruptRequest/GetInterruptRequest.ts'
import { getLogoutError } from '../GetLogoutError/GetLogoutError.ts'
import { getMcpStatusRequest, mcpStatusRequestId } from '../GetMcpStatusRequest/GetMcpStatusRequest.ts'
import { getMcpErrorListing, getMcpStatusResponse } from '../GetMcpStatusResponse/GetMcpStatusResponse.ts'
import { assertPermissionAnswer, assertPermissionDecision, getPermissionResponse } from '../GetPermissionResponse/GetPermissionResponse.ts'
import { assertPlanDecision, getPlanResponse } from '../GetPlanResponse/GetPlanResponse.ts'
import { getPromptCacheInfo } from '../GetPromptCacheInfo/GetPromptCacheInfo.ts'
import { getPromptInput } from '../GetPromptInput/GetPromptInput.ts'
import { getQuestionResponse } from '../GetQuestionResponse/GetQuestionResponse.ts'
import { getRewindError } from '../GetRewindError/GetRewindError.ts'
import { canReuseSession, getSessionConfig, maximumIdleSessions } from '../GetSessionConfig/GetSessionConfig.ts'
import { getSpawnError } from '../GetSpawnError/GetSpawnError.ts'
import { getSpawnErrorKind } from '../GetSpawnErrorKind/GetSpawnErrorKind.ts'
import { getStatusMcpRequest, statusInitializeRequestId, statusMcpRequestId } from '../GetStatusRequest/GetStatusRequest.ts'
import { getControlResult, getStatusErrorReport, parseInitializeStatus, parseMcpStatus } from '../GetStatusResponse/GetStatusResponse.ts'
import { getString } from '../GetString/GetString.ts'
import { handleClaudeEvent } from '../HandleClaudeEvent/HandleClaudeEvent.ts'
import { handleControlRequest } from '../HandleControlRequest/HandleControlRequest.ts'
import { isNotFound } from '../IsNotFound/IsNotFound.ts'
import { JsonLineDecoder } from '../JsonLineDecoder/JsonLineDecoder.ts'
import { parseAccountStatus } from '../ParseAccountStatus/ParseAccountStatus.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { parsePlugins } from '../ParsePlugins/ParsePlugins.ts'
import { getUsageErrorReport, parseUsageOutput } from '../ParseUsageOutput/ParseUsageOutput.ts'
import { resolveClaudeExecutable } from '../ResolveClaudeExecutable/ResolveClaudeExecutable.ts'
import { resolveCwd } from '../ResolveCwd/ResolveCwd.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
A Claude CLI process with `--input-format stream-json`. Like the Claude Code
VS Code extension, the process of a chat keeps running between prompts: each
prompt is written to its stdin, and Stop interrupts the turn instead of ending
the process.
*/
export interface Session {
  readonly child: ChildProcessWithoutNullStreams
  // The process exited or is ending; it gets no more prompts.
  closed: boolean
  // See getSessionConfig.
  readonly config: string
  readonly decoder: JsonLineDecoder
  // When the last turn ended, so that the processes idle longest end first.
  idleSince: number
  // Ends a process whose interrupted turn does not end.
  interruptTimer: ReturnType<typeof setTimeout> | undefined
  sessionId: string
  // The stderr since the last result.
  stderr: string
  // Turns whose result has not arrived yet, oldest first. The CLI writes the
  // output of the oldest one.
  turns: Run[]
}

export interface Run {
  error: string
  errorDetail: string
  errorKind: ErrorKind
  readonly id: string
  // Tool calls that wait for the permission of the user, oldest first.
  permissions: readonly PermissionRequest[]
  // Plans of the ExitPlanMode tool that wait for the approval, oldest first.
  plans: readonly PlanRequest[]
  readonly promptId: string
  // Questions of the AskUserQuestion tool that wait for the user, oldest first.
  questions: readonly QuestionRequest[]
  session: Session | undefined
  status: RunStatus
  stream: StreamState
  version: number
  readonly waiters: Set<() => void>
}

export { parseAccountStatus } from '../ParseAccountStatus/ParseAccountStatus.ts'

export { getClaudeArgs } from '../ClaudeArgs/ClaudeArgs.ts'

export const maximumErrorCharacters = 16_000

// Answers the control requests of a turn after it was stopped.
export const stoppedMessage = 'The user stopped Claude.'

export const maximumFinishedRuns = 20

export const defaultWaitTimeout = 10_000

// The CLI ends an interrupted turn right away. A process whose turn does not
// end is stopped, and the next prompt resumes its session in a new process.
export const interruptTimeout = 10_000

// A process whose stdin ended exits after saving its session.
export const endSessionTimeout = 5000

export const accountTimeout = 15_000

// `claude auth logout` removes the saved credentials, which takes a moment.
export const logoutTimeout = 30_000

export const maximumAccountOutput = 64_000

// The output of `claude plugin list --json`, which is read in full up to this
// size.
export const maximumPluginsOutput = 1_000_000

export const rewindTimeout = 60_000

// The CLI reads the usage from the server and the local sessions, which takes
// a few seconds.
export const usageTimeout = 60_000

// The CLI starts its MCP servers and reads the skills on disk before it lists
// its commands, which usually takes about a second.
export const commandsTimeout = 30_000

// The commands with their descriptions, which can be long for many skills.
export const maximumCommandsOutput = 4_000_000

// The CLI connects its MCP servers, such as the connectors of claude.ai, in
// the background, which usually takes about a second. The Status panel asks
// again until they settle, and then shows the servers that still connect as
// pending.
export const mcpStatusTimeout = 5000

export const mcpStatusPollDelay = 250

const statusTimeoutMessage = 'The Claude CLI did not report its status.'

// A control request of requestControl, such as the initialize request that
// lists the commands of the CLI.
interface ControlRequestOptions<T> {
  // The arguments of the CLI, getCommandsArgs by default.
  readonly args?: readonly string[]
  readonly getError: (error: string) => T
  // The result of the control response to the request, or undefined for other
  // output.
  readonly getResponse: (event: unknown) => T | undefined
  // The error when the CLI exits or times out without answering.
  readonly noAnswer: string
  readonly request: string
  // The error when the CLI writes more than maximumCommandsOutput.
  readonly tooLong: string
}

/**
Lets the CLI save the files before each prompt changes them, so code can be
rewound to a prompt. The Claude Agent SDK enables it in the same way.
*/
export const checkpointEnvironment: Readonly<Record<string, string>> = {
  CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: '1',
}

export const sourceIsTypeScript = import.meta.url.endsWith('.ts')

export const mockClaudePath = fileURLToPath(new URL(sourceIsTypeScript ? '../../mockClaude.ts' : './mockClaude.js', import.meta.url))

// A path that does not exist, used to test a missing Claude CLI.
export const missingExecutable = join(tmpdir(), 'lvce-claude-not-installed', 'claude-not-installed')

export class ClaudeRunner {
  private environment: Readonly<Record<string, string>> = {}
  private executable: string
  private readonly interruptTimeout: number
  // The stderr of the CLI processes, for the Show Logs command.
  private log = ''
  private nextRequestId = 1
  private nextRunId = 1
  private prefixArgs: readonly string[] = []
  private readonly resolveExecutable: (executable: string) => ExecutableResolution
  private readonly runs = new Map<string, Run>()
  private readonly sessions = new Set<Session>()
  private readonly spawnProcess: SpawnProcess

  constructor(options: Readonly<ClaudeRunnerOptions> = {}) {
    this.executable = options.executable || 'claude'
    this.interruptTimeout = options.interruptTimeout ?? interruptTimeout
    this.resolveExecutable =
      options.resolveExecutable || ((executable): ExecutableResolution => resolveClaudeExecutable(executable, createResolveEnvironment()))
    this.spawnProcess = options.spawn || spawn
  }

  configure({ executable = 'claude' }: Readonly<ConfigureOptions> = {}): void {
    this.stopAll()
    this.executable = executable || 'claude'
    this.prefixArgs = []
    this.environment = {}
  }

  useMockData(data: Readonly<MockClaudeData> = {}): void {
    this.stopAll()
    if (data.notInstalled) {
      this.executable = missingExecutable
      this.prefixArgs = []
      this.environment = {}
      return
    }
    this.executable = process.execPath
    this.prefixArgs = [mockClaudePath, Buffer.from(JSON.stringify(data)).toString('base64url')]
    this.environment = { ELECTRON_RUN_AS_NODE: '1' }
  }

  private snapshot(run: Readonly<Run>): RunSnapshot {
    return {
      backgroundAgentIds: run.status === 'running' ? run.stream.backgroundAgentIds : [],
      blocks: run.stream.blocks,
      contextUsage: getContextUsageInfo(run.stream),
      error: run.error,
      errorDetail: run.errorDetail,
      errorKind: run.errorKind,
      fastModeState: run.stream.fastModeState,
      id: run.id,
      messageId: run.stream.lastMessageId,
      model: run.stream.model,
      output: run.stream.output,
      permission: run.permissions.at(0)?.permission || null,
      plan: run.plans.at(0)?.plan || null,
      promptCache: getPromptCacheInfo(run.stream, Date.now()),
      promptId: run.promptId,
      question: run.questions.at(0)?.question || null,
      rateLimit: run.stream.rateLimit,
      sessionId: run.stream.sessionId,
      status: run.status,
      version: run.version,
    }
  }

  private notify(run: Run): void {
    run.version++
    const waiters = [...run.waiters]
    run.waiters.clear()
    for (const waiter of waiters) {
      waiter()
    }
  }

  private finish(run: Run, status: RunStatus, error = '', errorKind: ErrorKind = '', errorDetail = ''): void {
    if (run.status !== 'running') {
      return
    }
    run.status = status
    run.error = error
    run.errorKind = error ? errorKind || 'unknown' : ''
    run.errorDetail = errorDetail
    run.permissions = []
    run.plans = []
    run.questions = []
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

  private getRun(runId: string): Run {
    const run = this.runs.get(runId)
    if (!run) {
      throw new Error(`Unknown Claude run: ${runId}`)
    }
    return run
  }

  start(options: Readonly<StartRunOptions>): RunSnapshot {
    const prompt = options.prompt.trim()
    if (!prompt) {
      throw new Error('Enter a prompt for Claude.')
    }
    const cwd = resolveCwd(options.cwd)
    const config = getSessionConfig(options, cwd || '')
    // Checks the options before a process of the session is reused.
    const args = getClaudeArgs(options)
    const run: Run = {
      error: '',
      errorDetail: '',
      errorKind: '',
      id: `run-${this.nextRunId++}`,
      permissions: [],
      plans: [],
      promptId: randomUUID(),
      questions: [],
      session: undefined,
      status: 'running',
      stream: createStreamState(),
      version: 0,
      waiters: new Set(),
    }
    this.runs.set(run.id, run)
    let session = canReuseSession(options) ? this.findSession(options.sessionId || '', config) : undefined
    if (session) {
      run.stream = { ...run.stream, sessionId: session.sessionId }
    } else {
      try {
        session = this.spawnSession(options, args, cwd, config)
      } catch (error) {
        this.finish(run, 'failed', getSpawnError(this.executable, error), getSpawnErrorKind(error))
        return this.snapshot(run)
      }
    }
    run.session = session
    session.turns.push(run)
    this.write(session, getPromptInput(prompt, run.promptId))
    return this.snapshot(run)
  }

  /**
  The running CLI process of a session, which a follow-up prompt with the same
  options continues. A process with other options ends, and the session
  continues in a new process.
  */
  private findSession(sessionId: string, config: string): Session | undefined {
    for (const session of this.sessions) {
      if (session.closed || session.sessionId !== sessionId) {
        continue
      }
      if (session.config === config) {
        return session
      }
      this.killSession(session)
    }
    return undefined
  }

  private spawnSession(options: Readonly<StartRunOptions>, args: readonly string[], cwd: string | undefined, config: string): Session {
    const { executable } = this
    const resolution = this.resolveExecutable(executable)
    const child = this.spawnProcess(resolution.command, [...this.prefixArgs, ...args], {
      ...(cwd && { cwd }),
      env: getExecutableEnvironment(resolution, {
        ...process.env,
        // The claude.environmentVariables setting can override the environment
        // of the editor, but not the variables that the runner depends on.
        ...options.environmentVariables,
        ...checkpointEnvironment,
        ...this.environment,
      }),
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const session: Session = {
      child,
      closed: false,
      config,
      decoder: new JsonLineDecoder(),
      idleSince: Date.now(),
      interruptTimer: undefined,
      // A fork continues in a new session, which the CLI reports.
      sessionId: options.forkSession ? '' : options.sessionId || '',
      stderr: '',
      turns: [],
    }
    this.sessions.add(session)
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      this.handleOutput(session, chunk)
    })
    child.stderr.on('data', (chunk: string) => {
      session.stderr = `${session.stderr}${chunk}`.slice(-maximumErrorCharacters)
      this.log = appendLog(this.log, chunk)
    })
    child.stdin.on('error', () => {
      // The exit or error handler reports why the process stopped reading.
    })
    child.on('error', (error) => {
      this.closeSession(session)
      for (const turn of session.turns.splice(0)) {
        this.finish(turn, 'failed', getSpawnError(executable, error), getSpawnErrorKind(error))
      }
    })
    child.on('close', (code, signal) => {
      this.closeSession(session)
      if (code) {
        this.log = appendLogLine(this.log, `Claude Code process exited with code ${code}.`)
      }
      // The turns that did not end fail with the output they have so far. The
      // next prompt of the chat resumes the session in a new process.
      for (const turn of session.turns.splice(0)) {
        const error = classifyRunError(turn.stream, {
          code,
          invalidLineCount: session.decoder.invalidLineCount,
          signal,
          stderr: session.stderr,
        })
        if (error) {
          this.finish(turn, 'failed', error.message, error.kind, error.detail)
        } else {
          this.finish(turn, 'completed')
        }
      }
    })
    return session
  }

  private write(session: Readonly<Session>, line: string): void {
    if (!session.closed && session.child.stdin.writable) {
      session.child.stdin.write(line)
    }
  }

  private handleOutput(session: Session, chunk: string): void {
    const changed = new Set<Run>()
    for (const event of session.decoder.push(chunk)) {
      const sessionId = isRecord(event) ? getString(event, 'session_id') : ''
      if (sessionId) {
        session.sessionId = sessionId
      }
      const turn = session.turns.at(0)
      if (turn?.status === 'running') {
        turn.stream = handleClaudeEvent(turn.stream, event)
        this.handleControlEvent(turn, session, event)
        changed.add(turn)
      } else {
        // The output of a stopped turn until its result is not shown.
        this.rejectControlRequest(session, event)
      }
      if (isRecord(event) && event.type === 'result') {
        this.endTurn(session)
      }
    }
    for (const run of changed) {
      this.notify(run)
    }
  }

  // The result ends the oldest turn; the process waits for the next prompt.
  private endTurn(session: Session): void {
    const turn = session.turns.shift()
    session.stderr = ''
    globalThis.clearTimeout(session.interruptTimer)
    session.interruptTimer = undefined
    if (turn?.status === 'running') {
      const error = classifyRunError(turn.stream, {
        code: 0,
        invalidLineCount: session.decoder.invalidLineCount,
        signal: null,
        stderr: '',
      })
      if (error) {
        this.finish(turn, 'failed', error.message, error.kind, error.detail)
      } else {
        this.finish(turn, 'completed')
      }
    }
    const next = session.turns.at(0)
    if (next && next.status !== 'running') {
      // A prompt that was stopped before its turn started.
      this.interrupt(session)
    }
    if (session.turns.length > 0) {
      return
    }

    session.idleSince = Date.now()
    this.pruneSessions()
  }

  private handleControlEvent(run: Run, session: Readonly<Session>, event: unknown): void {
    const action = handleControlRequest(event)
    if (!action) {
      return
    }
    if (action.kind === 'question') {
      run.questions = [...run.questions, action.request]
      return
    }
    if (action.kind === 'plan') {
      run.plans = [...run.plans, action.request]
      return
    }
    if (action.kind === 'permission') {
      run.permissions = [...run.permissions, action.request]
      return
    }
    this.write(session, action.response)
  }

  // Control requests of a stopped turn are not shown; the CLI gets an answer,
  // so that the turn can end.
  private rejectControlRequest(session: Readonly<Session>, event: unknown): void {
    const request = parseControlRequest(event)
    if (!request) {
      return
    }
    this.write(
      session,
      request.subtype === 'can_use_tool'
        ? getControlResponse(request.requestId, { behavior: 'deny', message: stoppedMessage })
        : getControlErrorResponse(request.requestId, stoppedMessage),
    )
  }

  private interrupt(session: Session): void {
    this.write(session, getInterruptRequest(`interrupt-${this.nextRequestId++}`))
    globalThis.clearTimeout(session.interruptTimer)
    session.interruptTimer = globalThis.setTimeout(() => {
      this.killSession(session)
    }, this.interruptTimeout)
    session.interruptTimer.unref()
  }

  // The process gets no more prompts.
  private closeSession(session: Session): void {
    session.closed = true
    this.sessions.delete(session)
    globalThis.clearTimeout(session.interruptTimer)
    session.interruptTimer = undefined
  }

  private killSession(session: Session): void {
    for (const turn of session.turns) {
      this.finish(turn, 'stopped')
    }
    this.closeSession(session)
    const { child } = session
    if (child.exitCode === null && child.signalCode === null && !child.killed) {
      child.kill()
    }
  }

  // Like at the end of a chat, stdin ends and the CLI exits after saving the
  // session.
  private endSessionProcess(session: Session): void {
    for (const turn of session.turns) {
      this.finish(turn, 'stopped')
    }
    this.closeSession(session)
    const { child } = session
    child.stdin.end()
    const timer = globalThis.setTimeout(() => {
      if (child.exitCode === null && child.signalCode === null && !child.killed) {
        child.kill()
      }
    }, endSessionTimeout)
    timer.unref()
    child.once('close', () => {
      globalThis.clearTimeout(timer)
    })
  }

  private pruneSessions(): void {
    const idle = this.sessions
      .values()
      .filter((session) => session.turns.length === 0)
      .toArray()
      .toSorted((a, b) => a.idleSince - b.idleSince)
    const excess = idle.slice(0, Math.max(0, idle.length - maximumIdleSessions))
    for (const session of excess) {
      this.endSessionProcess(session)
    }
  }

  /**
  Ends the CLI process of a session, for example when a new chat starts. A
  later prompt of the session resumes it in a new process.
  */
  endSession(sessionId: string): void {
    if (!sessionId) {
      return
    }
    for (const session of this.sessions) {
      if (session.sessionId === sessionId) {
        this.endSessionProcess(session)
      }
    }
  }

  /**
  Sends the answers to questions of the AskUserQuestion tool to the Claude CLI,
  which reports them to Claude as the result of the tool. Without answers, the
  questions are cancelled and Claude continues without them.
  */
  answerQuestion(runId: string, requestId: string, answers: QuestionAnswers | null): RunSnapshot {
    const run = this.getRun(runId)
    const request = run.questions.find((item) => item.question.requestId === requestId)
    if (!request) {
      throw new Error('The question was already answered.')
    }
    run.questions = run.questions.filter((item) => item !== request)
    if (run.session) {
      this.write(run.session, getQuestionResponse(requestId, request.input, answers))
    }
    this.notify(run)
    return this.snapshot(run)
  }

  /**
  Sends the decision about a tool call that needs a permission, such as an
  Edit or a Bash command, to the Claude CLI. Allowing all edits also switches
  the session to the accept edits mode, so that later edits need no permission,
  and "don't ask again" saves the rules that the CLI suggested. A denied call
  can say what Claude should do instead.
  */
  answerPermission(runId: string, requestId: string, decision: PermissionDecision, feedback = '', scope = ''): RunSnapshot {
    assertPermissionDecision(decision)
    const run = this.getRun(runId)
    const request = run.permissions.find((item) => item.permission.requestId === requestId)
    if (!request) {
      throw new Error('The permission was already answered.')
    }
    const answer = assertPermissionAnswer(request, decision, feedback, scope)
    run.permissions = run.permissions.filter((item) => item !== request)
    if (run.session) {
      this.write(run.session, getPermissionResponse(requestId, request, answer))
    }
    this.notify(run)
    return this.snapshot(run)
  }

  /**
  Sends the decision about a plan of the ExitPlanMode tool to the Claude CLI.
  An approved plan switches the permission mode of the session and Claude
  continues; otherwise Claude keeps planning.
  */
  answerPlan(runId: string, requestId: string, decision: Readonly<PlanDecision>): RunSnapshot {
    const checked = assertPlanDecision(decision)
    const run = this.getRun(runId)
    const request = run.plans.find((item) => item.plan.requestId === requestId)
    if (!request) {
      throw new Error('The plan was already answered.')
    }
    run.plans = run.plans.filter((item) => item !== request)
    if (run.session) {
      this.write(run.session, getPlanResponse(requestId, request.input, checked))
    }
    this.notify(run)
    return this.snapshot(run)
  }

  /**
  Reads the login state with `claude auth status --json`.
  */
  async getAccount(timeout = accountTimeout): Promise<AccountStatus> {
    const { executable } = this
    const { promise, resolve } = Promise.withResolvers<AccountStatus>()
    let child: ChildProcessWithoutNullStreams
    const fail = (error: unknown): AccountStatus => ({
      authMethod: '',
      email: '',
      error: getSpawnError(executable, error),
      installed: !isNotFound(error),
      loggedIn: false,
      organization: '',
      subscriptionType: '',
    })
    try {
      const resolution = this.resolveExecutable(executable)
      child = this.spawnProcess(resolution.command, [...this.prefixArgs, 'auth', 'status', '--json'], {
        env: getExecutableEnvironment(resolution, {
          ...process.env,
          ...this.environment,
        }),
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      return fail(error)
    }
    let stdout = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve({
        ...fail(new Error('"claude auth status" did not respond.')),
        installed: true,
      })
    }, timeout)
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      stdout = `${stdout}${chunk}`.slice(0, maximumAccountOutput)
    })
    child.stderr.resume()
    child.stdin.on('error', () => {})
    child.stdin.end()
    child.on('error', (error) => {
      resolve(fail(error))
    })
    child.on('close', () => {
      // The CLI exits with code 1 when logged out but still prints JSON.
      resolve(parseAccountStatus(stdout))
    })
    const result = await promise
    clearTimeout(timer)
    return result
  }

  /**
  Logs out with `claude auth logout`, which removes the saved credentials of
  the CLI. Its stderr is also written to the log.
  */
  async logout(timeout = logoutTimeout): Promise<LogoutResult> {
    const { executable } = this
    let child: ChildProcessWithoutNullStreams
    try {
      const resolution = this.resolveExecutable(executable)
      child = this.spawnProcess(resolution.command, [...this.prefixArgs, 'auth', 'logout'], {
        env: getExecutableEnvironment(resolution, {
          ...process.env,
          ...this.environment,
        }),
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      return { error: getSpawnError(executable, error) }
    }
    const { promise, resolve } = Promise.withResolvers<LogoutResult>()
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve({ error: '"claude auth logout" did not respond.' })
    }, timeout)
    child.stdout.resume()
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', (chunk: string) => {
      stderr = `${stderr}${chunk}`.slice(-maximumErrorCharacters)
      this.log = appendLog(this.log, chunk)
    })
    child.stdin.on('error', () => {})
    child.stdin.end()
    child.on('error', (error) => {
      resolve({ error: getSpawnError(executable, error) })
    })
    child.on('close', (code, signal) => {
      resolve({ error: getLogoutError(code, signal, stderr) })
    })
    const result = await promise
    clearTimeout(timer)
    return result
  }

  /**
  The stderr of the CLI processes so far, newest last, for the Show Logs
  command.
  */
  getLogs(): string {
    return this.log
  }

  /**
  Reads the plan usage with the /usage command of the Claude CLI, like the
  Account & Usage panel of the Claude Code VS Code extension. The CLI answers
  it without asking the model.
  */
  async getUsage(options: Readonly<UsageOptions>, timeout = usageTimeout): Promise<UsageReport> {
    const { executable } = this
    const cwd = resolveCwd(options.cwd)
    let child: ChildProcessWithoutNullStreams
    try {
      const resolution = this.resolveExecutable(executable)
      child = this.spawnProcess(resolution.command, [...this.prefixArgs, ...getUsageArgs()], {
        ...(cwd && { cwd }),
        env: getExecutableEnvironment(resolution, {
          ...process.env,
          ...options.environmentVariables,
          ...this.environment,
        }),
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      return getUsageErrorReport(getSpawnError(executable, error))
    }
    const { promise, resolve } = Promise.withResolvers<UsageReport>()
    let stdout = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve(getUsageErrorReport('"claude /usage" did not respond.'))
    }, timeout)
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      stdout = `${stdout}${chunk}`.slice(0, maximumAccountOutput)
    })
    child.stderr.resume()
    child.stdin.on('error', () => {})
    child.stdin.end()
    child.on('error', (error) => {
      resolve(getUsageErrorReport(getSpawnError(executable, error)))
    })
    child.on('close', () => {
      resolve(parseUsageOutput(stdout))
    })
    const result = await promise
    clearTimeout(timer)
    return result
  }

  /**
  Lists the commands of the Claude CLI, its skills and custom commands, with
  the initialize control request that the Claude Agent SDK sends when it
  starts the CLI. The CLI answers it without asking the model.
  */
  async listCommands(options: Readonly<CommandOptions>, timeout = commandsTimeout): Promise<CommandList> {
    return this.requestControl(options, timeout, {
      getError: getCommandsErrorList,
      getResponse: (event) => getCommandsResponse(event, commandsRequestId),
      noAnswer: 'The Claude CLI did not list its commands.',
      request: getInitializeRequest(commandsRequestId),
      tooLong: 'The Claude CLI listed too many commands.',
    })
  }

  /**
  Lists the installed plugins with `claude plugin list --json`. The CLI does
  not ask the model.
  */
  async listPlugins(timeout = accountTimeout): Promise<PluginListing> {
    const { executable } = this
    const fail = (error: unknown): PluginListing => ({ error: getSpawnError(executable, error), plugins: [] })
    let child: ChildProcessWithoutNullStreams
    try {
      const resolution = this.resolveExecutable(executable)
      child = this.spawnProcess(resolution.command, [...this.prefixArgs, 'plugin', 'list', '--json'], {
        env: getExecutableEnvironment(resolution, {
          ...process.env,
          ...this.environment,
        }),
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      return fail(error)
    }
    const { promise, resolve } = Promise.withResolvers<PluginListing>()
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve({ error: '"claude plugin list" did not respond.', plugins: [] })
    }, timeout)
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      stdout = `${stdout}${chunk}`.slice(0, maximumPluginsOutput)
    })
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', (chunk: string) => {
      stderr = `${stderr}${chunk}`.slice(-maximumErrorCharacters)
      this.log = appendLog(this.log, chunk)
    })
    child.stdin.on('error', () => {})
    child.stdin.end()
    child.on('error', (error) => {
      resolve(fail(error))
    })
    child.on('close', (code) => {
      if (code !== 0) {
        resolve({ error: stderr.trim() || `"claude plugin list" exited with code ${code}.`, plugins: [] })
        return
      }
      resolve(parsePlugins(stdout))
    })
    const result = await promise
    clearTimeout(timer)
    return result
  }

  /**
  Lists the hooks of the settings of the Claude CLI, grouped by event, with
  the get_hooks_listing control request that the Claude Code VS Code extension
  sends for its Hooks dialog. The CLI answers it without asking the model.
  */
  async getHooks(options: Readonly<HooksOptions>, timeout = commandsTimeout): Promise<HooksListing> {
    return this.requestControl(options, timeout, {
      getError: getHooksErrorListing,
      getResponse: (event) => getHooksResponse(event, hooksRequestId),
      noAnswer: 'The Claude CLI did not list its hooks.',
      request: getHooksListingRequest(hooksRequestId),
      tooLong: 'The Claude CLI listed too many hooks.',
    })
  }

  /**
  Lists the MCP servers of the Claude CLI with their status and tools, with
  the mcp_status control request that the Claude Code VS Code extension sends
  for its MCP servers dialog. The CLI answers it without asking the model.
  */
  async getMcpStatus(options: Readonly<McpStatusOptions>, timeout = commandsTimeout): Promise<McpServerListing> {
    return this.requestControl(options, timeout, {
      getError: getMcpErrorListing,
      getResponse: (event) => getMcpStatusResponse(event, mcpStatusRequestId),
      noAnswer: 'The Claude CLI did not list its MCP servers.',
      request: getMcpStatusRequest(mcpStatusRequestId),
      tooLong: 'The Claude CLI listed too many MCP servers.',
    })
  }

  /**
  Reads how much of the context window of a session is used, with the
  get_context_usage control request that the Claude Code VS Code extension
  sends for its Context usage dialog. The CLI resumes the session without
  saving it and answers without asking the model.
  */
  async getContextUsage(options: Readonly<ContextUsageOptions>, timeout = commandsTimeout): Promise<ContextUsage> {
    let args: readonly string[]
    try {
      args = getContextUsageArgs(options)
    } catch (error) {
      return getContextUsageError(error instanceof Error ? error.message : String(error))
    }
    return this.requestControl(options, timeout, {
      args,
      getError: getContextUsageError,
      getResponse: (event) => getContextUsageResponse(event, contextUsageRequestId),
      noAnswer: 'The Claude CLI did not report its context usage.',
      request: getContextUsageRequest(contextUsageRequestId),
      tooLong: 'The Claude CLI reported too much context usage.',
    })
  }

  /**
  Asks the Claude CLI for a short title for a chat, given its first prompt,
  with the generate_session_title control request. The CLI answers without a
  turn of the model. Resolves with an empty string when the CLI generates no
  title, and rejects when the request fails.
  */
  async generateSessionTitle(description: string, options: Readonly<CommandOptions>, timeout = commandsTimeout): Promise<string> {
    const text = description.trim()
    if (!text) {
      return ''
    }
    const result = await this.requestControl(options, timeout, {
      getError: getGenerateSessionTitleErrorResult,
      getResponse: (event) => getGenerateSessionTitleResponse(event, generateSessionTitleRequestId),
      noAnswer: 'The Claude CLI did not generate a session title.',
      request: getGenerateSessionTitleRequest(generateSessionTitleRequestId, text),
      tooLong: 'The Claude CLI wrote too much for a session title.',
    })
    if (result.error) {
      throw new Error(result.error)
    }
    return result.title
  }

  /**
  Starts the Claude CLI with stream-json input, writes one control request and
  resolves with its control response. A CLI that does not answer, for example
  an older version that does not know the request, resolves with an error.
  */
  private async requestControl<T>(options: Readonly<CommandOptions>, timeout: number, control: Readonly<ControlRequestOptions<T>>): Promise<T> {
    const { executable } = this
    const cwd = resolveCwd(options.cwd)
    let child: ChildProcessWithoutNullStreams
    try {
      const resolution = this.resolveExecutable(executable)
      child = this.spawnProcess(resolution.command, [...this.prefixArgs, ...(control.args ?? getCommandsArgs())], {
        ...(cwd && { cwd }),
        env: getExecutableEnvironment(resolution, {
          ...process.env,
          ...options.environmentVariables,
          ...this.environment,
        }),
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      return control.getError(getSpawnError(executable, error))
    }
    const { promise, resolve } = Promise.withResolvers<T>()
    const decoder = new JsonLineDecoder()
    let outputLength = 0
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve(control.getError(control.noAnswer))
    }, timeout)
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      outputLength += chunk.length
      if (outputLength > maximumCommandsOutput) {
        child.kill()
        resolve(control.getError(control.tooLong))
        return
      }
      for (const event of decoder.push(chunk)) {
        const result = control.getResponse(event)
        if (result) {
          resolve(result)
        }
      }
    })
    child.stderr.on('data', (chunk: string) => {
      stderr = `${stderr}${chunk}`.slice(-maximumErrorCharacters)
      this.log = appendLog(this.log, chunk)
    })
    child.stdin.on('error', () => {})
    child.stdin.end(control.request)
    child.on('error', (error) => {
      resolve(control.getError(getSpawnError(executable, error)))
    })
    child.on('close', () => {
      clearTimeout(timer)
      // Older versions of the CLI do not answer the request.
      resolve(control.getError(stderr.trim() || control.noAnswer))
    })
    return promise
  }

  /**
  Reads what the Status panel of the /status command shows, like the Claude
  Code VS Code extension: the version and models of the initialize control
  request, then the MCP servers of mcp_status control requests. The CLI
  answers them without asking the model or saving a session.
  */
  async getStatus(
    options: Readonly<StatusOptions>,
    timeout = commandsTimeout,
    mcpTimeout = mcpStatusTimeout,
    pollDelay = mcpStatusPollDelay,
  ): Promise<StatusReport> {
    const { executable } = this
    const cwd = resolveCwd(options.cwd)
    let child: ChildProcessWithoutNullStreams
    try {
      const resolution = this.resolveExecutable(executable)
      child = this.spawnProcess(resolution.command, [...this.prefixArgs, ...getCommandsArgs()], {
        ...(cwd && { cwd }),
        env: getExecutableEnvironment(resolution, {
          ...process.env,
          ...options.environmentVariables,
          ...this.environment,
        }),
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      return getStatusErrorReport(getSpawnError(executable, error))
    }
    const { promise, resolve } = Promise.withResolvers<StatusReport>()
    const decoder = new JsonLineDecoder()
    let initialize: Pick<StatusReport, 'models' | 'version'> | undefined
    let mcpServers: StatusReport['mcpServers'] = []
    let mcpDeadline = 0
    let pollTimer: ReturnType<typeof setTimeout> | undefined
    let finished = false
    let outputLength = 0
    let stderr = ''
    const getReport = (error: string): StatusReport => (initialize ? { error: '', mcpServers, ...initialize } : getStatusErrorReport(error))
    const timer = setTimeout(() => {
      child.kill()

      finish(getReport(statusTimeoutMessage))
    }, timeout)
    const finish = (report: Readonly<StatusReport>): void => {
      if (finished) {
        return
      }
      finished = true
      clearTimeout(timer)
      clearTimeout(pollTimer)
      // Without more requests, the CLI exits when stdin ends.
      child.stdin.end()
      resolve(report)
    }
    const requestMcpStatus = (): void => {
      if (!finished) {
        child.stdin.write(getStatusMcpRequest(statusMcpRequestId))
      }
    }
    const handleEvent = (event: unknown): void => {
      const initializeResult = getControlResult(event, statusInitializeRequestId)
      if (initializeResult) {
        if (initializeResult.error) {
          finish(getStatusErrorReport(initializeResult.error))
          return
        }
        initialize = parseInitializeStatus(initializeResult.response)
        mcpDeadline = Date.now() + mcpTimeout
        requestMcpStatus()
        return
      }
      const mcpResult = initialize ? getControlResult(event, statusMcpRequestId) : undefined
      if (!mcpResult) {
        return
      }
      if (mcpResult.error) {
        // Older versions of the CLI do not know the request.
        finish(getReport(''))
        return
      }
      const mcpStatus = parseMcpStatus(mcpResult.response)
      mcpServers = mcpStatus.servers
      if (mcpStatus.pending && Date.now() + pollDelay < mcpDeadline) {
        pollTimer = setTimeout(requestMcpStatus, pollDelay)
        return
      }
      finish(getReport(''))
    }
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      outputLength += chunk.length
      if (outputLength > maximumCommandsOutput) {
        child.kill()
        finish(getReport('The Claude CLI reported too much output.'))
        return
      }
      for (const event of decoder.push(chunk)) {
        handleEvent(event)
      }
    })
    child.stderr.on('data', (chunk: string) => {
      stderr = `${stderr}${chunk}`.slice(-maximumErrorCharacters)
    })
    child.stdin.on('error', () => {})
    child.stdin.write(getInitializeRequest(statusInitializeRequestId))
    child.on('error', (error) => {
      finish(getReport(getSpawnError(executable, error)))
    })
    child.on('close', () => {
      finish(getReport(stderr.trim() || statusTimeoutMessage))
    })
    return promise
  }

  /**
  Restores the files that Claude changed since a prompt with
  `claude -p --resume <session> --rewind-files <prompt>`.
  */
  async rewindFiles(options: Readonly<RewindFilesOptions>, timeout = rewindTimeout): Promise<void> {
    const args = getRewindFilesArgs(options.sessionId, options.promptId)
    const { executable } = this
    const cwd = resolveCwd(options.cwd)
    const resolution = this.resolveExecutable(executable)
    const child = this.spawnProcess(resolution.command, [...this.prefixArgs, ...args], {
      ...(cwd && { cwd }),
      env: getExecutableEnvironment(resolution, {
        ...process.env,
        // The claude.environmentVariables setting can override the environment
        // of the editor, but not the variables that the runner depends on.
        ...options.environmentVariables,
        ...checkpointEnvironment,
        ...this.environment,
      }),
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const { promise, reject, resolve } = Promise.withResolvers<void>()
    let output = ''
    const append = (chunk: string): void => {
      output = `${output}${chunk}`.slice(-maximumErrorCharacters)
    }
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error('Rewinding code did not finish.'))
    }, timeout)
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', append)
    child.stderr.on('data', append)
    child.stdin.on('error', () => {})
    child.stdin.end()
    child.on('error', (error) => {
      reject(new Error(getSpawnError(executable, error)))
    })
    child.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(getRewindError(output)))
      }
    })
    try {
      await promise
    } finally {
      clearTimeout(timer)
    }
  }

  async read(runId: string, afterVersion = -1, timeout = defaultWaitTimeout): Promise<RunSnapshot> {
    const run = this.getRun(runId)
    if (run.version > afterVersion || run.status !== 'running') {
      return this.snapshot(run)
    }
    const { promise, resolve } = Promise.withResolvers<void>()
    const timer = setTimeout(resolve, timeout)
    run.waiters.add(resolve)
    await promise
    clearTimeout(timer)
    run.waiters.delete(resolve)
    return this.snapshot(run)
  }

  /**
  Stops a turn with an interrupt control request, like the Claude Code VS Code
  extension. The CLI process keeps running for the next prompt of the chat.
  */
  stop(runId: string): RunSnapshot {
    const run = this.getRun(runId)
    const wasRunning = run.status === 'running'
    this.finish(run, 'stopped')
    const { session } = run
    // A prompt that waits for an earlier turn is interrupted when its turn
    // starts.
    if (wasRunning && session && !session.closed && session.turns[0] === run) {
      this.interrupt(session)
    }
    return this.snapshot(run)
  }

  stopAll(): void {
    for (const run of this.runs.values()) {
      if (run.status === 'running') {
        this.finish(run, 'stopped')
      }
    }
    for (const session of this.sessions) {
      this.killSession(session)
    }
  }
}
