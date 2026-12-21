/* eslint-disable unicorn/consistent-class-member-order */
/* eslint-disable @typescript-eslint/prefer-readonly-parameter-types */
import type {
  AccountStatus,
  CommandList,
  ErrorKind,
  ContextUsage,
  HooksListing,
  McpServerListing,
  LoginOptions,
  LoginResult,
  LogoutResult,
  MockClaudeData,
  PluginListing,
  PermissionDecision,
  PermissionRule,
  PlanDecision,
  QuestionAnswers,
  RewindFilesOptions,
  RunSnapshot,
  RunStatus,
  SessionEntry,
  SessionSummary,
  StartRunOptions,
  StatusReport,
  UsageReport,
} from '../ClaudeTypes/ClaudeTypes.ts'
import type { PermissionRequest, PlanRequest, QuestionRequest } from '../HandleControlRequest/HandleControlRequest.ts'
import type { MockRunOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { appendLog, appendLogLine } from '../AppendLog/AppendLog.ts'
import { classifyRunError } from '../ClassifyRunError/ClassifyRunError.ts'
import { getClaudeArgs, getRewindFilesArgs } from '../ClaudeArgs/ClaudeArgs.ts'
import { createStreamState } from '../CreateStreamState/CreateStreamState.ts'
import { getAllowedRules, isAllowResponse } from '../GetAllowedRules/GetAllowedRules.ts'
import { getCommandsErrorList, getCommandsResponse } from '../GetCommandsResponse/GetCommandsResponse.ts'
import { getContextUsageInfo } from '../GetContextUsageInfo/GetContextUsageInfo.ts'
import { contextUsageRequestId, getContextUsageRequest } from '../GetContextUsageRequest/GetContextUsageRequest.ts'
import { getContextUsageError, getContextUsageResponse } from '../GetContextUsageResponse/GetContextUsageResponse.ts'
import { getControlResponse } from '../GetControlResponse/GetControlResponse.ts'
import { getHooksListingRequest, hooksRequestId } from '../GetHooksListingRequest/GetHooksListingRequest.ts'
import { getHooksErrorListing, getHooksResponse } from '../GetHooksResponse/GetHooksResponse.ts'
import { commandsRequestId, getInitializeRequest } from '../GetInitializeRequest/GetInitializeRequest.ts'
import { getMcpStatusRequest, mcpStatusRequestId } from '../GetMcpStatusRequest/GetMcpStatusRequest.ts'
import { getMcpErrorListing, getMcpStatusResponse } from '../GetMcpStatusResponse/GetMcpStatusResponse.ts'
import { getMockAuthStatus } from '../GetMockAuthStatus/GetMockAuthStatus.ts'
import { getMockCommandsOutput } from '../GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getMockContextUsageOutput } from '../GetMockContextUsageOutput/GetMockContextUsageOutput.ts'
import { getMockControlResult } from '../GetMockControlResult/GetMockControlResult.ts'
import { getMockHooksOutput } from '../GetMockHooksOutput/GetMockHooksOutput.ts'
import { getMockMcpOutput } from '../GetMockMcpOutput/GetMockMcpOutput.ts'
import { getMockRewindOutput, getMockRunOutput, getMockSessionId } from '../GetMockRunOutput/GetMockRunOutput.ts'
import { getMockTranscript } from '../GetMockTranscript/GetMockTranscript.ts'
import { getMockUsageOutput } from '../GetMockUsageOutput/GetMockUsageOutput.ts'
import { getNotInstalledMessage } from '../GetNotInstalledMessage/GetNotInstalledMessage.ts'
import { assertPermissionAnswer, assertPermissionDecision, getPermissionResponse } from '../GetPermissionResponse/GetPermissionResponse.ts'
import { assertPlanDecision, getPlanResponse } from '../GetPlanResponse/GetPlanResponse.ts'
import { getPromptCacheInfo } from '../GetPromptCacheInfo/GetPromptCacheInfo.ts'
import { getPromptInput } from '../GetPromptInput/GetPromptInput.ts'
import { getQuestionResponse } from '../GetQuestionResponse/GetQuestionResponse.ts'
import { getRenameTitle } from '../GetRenameTitle/GetRenameTitle.ts'
import { getResumedSessionId } from '../GetResumedSessionId/GetResumedSessionId.ts'
import { getRewindError } from '../GetRewindError/GetRewindError.ts'
import { canReuseSession, getSessionConfig, maximumIdleSessions } from '../GetSessionConfig/GetSessionConfig.ts'
import { getSessionEntries } from '../GetSessionEntries/GetSessionEntries.ts'
import { getGeneratedSessionTitle, getSessionTitle } from '../GetSessionTitle/GetSessionTitle.ts'
import { getStatusMcpRequest, statusInitializeRequestId, statusMcpRequestId } from '../GetStatusRequest/GetStatusRequest.ts'
import { getControlResult, getStatusErrorReport, parseInitializeStatus, parseMcpStatus } from '../GetStatusResponse/GetStatusResponse.ts'
import { getToolResultIds, hasOnlyToolResultsOf } from '../GetToolResultIds/GetToolResultIds.ts'
import { handleClaudeEvent } from '../HandleClaudeEvent/HandleClaudeEvent.ts'
import { handleControlRequest } from '../HandleControlRequest/HandleControlRequest.ts'
import { JsonLineDecoder } from '../JsonLineDecoder/JsonLineDecoder.ts'
import { matchesPermissionRule } from '../MatchesPermissionRule/MatchesPermissionRule.ts'
import { parseAccountStatus } from '../ParseAccountStatus/ParseAccountStatus.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { getUsageErrorReport, parseUsageOutput } from '../ParseUsageOutput/ParseUsageOutput.ts'

// Runs the mock Claude CLI output in memory instead of in a child process.
// It does not use node APIs, so tests can use it where no node process is
// available, for example in the extension worker on the web. It reports runs
// in the same way as ClaudeRunner with the mock CLI.

interface MockQuestion {
  readonly request: QuestionRequest
  // Receives the control response line with the answers.
  readonly respond: (response: string) => void
}

interface MockPlan {
  readonly request: PlanRequest
  // Receives the control response line with the decision.
  readonly respond: (response: string) => void
}

interface MockPermission {
  readonly request: PermissionRequest
  // Receives the control response line with the decision.
  readonly respond: (response: string) => void
}

/**
Like a CLI process of ClaudeRunner, a mock session answers the prompts of a
chat one after another until it ends.
*/
interface MockSession {
  // Allow rules that "don't ask again" saved during the session.
  readonly allowedRules: PermissionRule[]
  readonly args: readonly string[]
  closed: boolean
  readonly config: string
  // Like the stdout of a CLI process, the output of all turns.
  readonly decoder: JsonLineDecoder
  idleSince: number
  playing: boolean
  promptCount: number
  readonly sessionId: string
  // Turns that did not end yet, oldest first.
  turns: MockRun[]
}

/**
What a mock session keeps while it plays a turn: the allow rules saved during
the session, the tool calls that the turn has a scripted tool result for, and
the scripted results that a denied call replaces.
*/
interface MockTurn {
  readonly allowedRules: PermissionRule[]
  readonly scriptedResultIds: ReadonlySet<string>
  readonly skippedResultIds: Set<string>
}

interface MockRun {
  // Resolved when the run is no longer running.
  readonly ended: PromiseWithResolvers<void>
  error: string
  errorDetail: string
  errorKind: ErrorKind
  readonly id: string
  // Tool calls that wait for the permission of the user.
  permissions: readonly MockPermission[]
  // Plans of the ExitPlanMode tool that wait for the approval.
  plans: readonly MockPlan[]
  readonly prompt: string
  readonly promptId: string
  // The stream-json line of the prompt.
  readonly promptInput: string
  // Questions of the AskUserQuestion tool that wait for the user.
  questions: readonly MockQuestion[]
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
  // The stderr of the mock CLI, for the Show Logs command.
  private log = ''
  private generatedTitleRequests = 0
  private newSessionCount = 0
  private nextRunId = 1
  // Sessions that received a prompt, which the CLI gives a title.
  private readonly promptedSessionIds = new Set<string>()
  // The names that /rename gave sessions, by session id.
  private readonly renamedSessions = new Map<string, string>()
  private readonly runs = new Map<string, MockRun>()
  private readonly sessions = new Set<MockSession>()

  constructor(data: Readonly<MockClaudeData> = {}) {
    this.data = data
  }

  useMockData(data: Readonly<MockClaudeData> = {}): void {
    this.stopAll()
    this.generatedTitleRequests = 0
    this.promptedSessionIds.clear()
    this.renamedSessions.clear()
    this.log = ''
    this.data = data
  }

  private snapshot(run: Readonly<MockRun>): RunSnapshot {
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
      permission: run.permissions.at(0)?.request.permission || null,
      plan: run.plans.at(0)?.request.plan || null,
      promptCache: getPromptCacheInfo(run.stream, Date.now()),
      promptId: run.promptId,
      question: run.questions.at(0)?.request.question || null,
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
    // The play loop ends once the run stopped.
    for (const pending of [...run.questions, ...run.plans, ...run.permissions]) {
      pending.respond('')
    }
    run.permissions = []
    run.plans = []
    run.questions = []
    run.ended.resolve()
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

  /**
  The session of a prompt: the running session that it continues, or a new
  one, like a new CLI process.
  */
  private getSession(options: Readonly<StartRunOptions>): MockSession {
    const config = getSessionConfig(options, options.cwd || '')
    if (canReuseSession(options)) {
      for (const session of this.sessions) {
        if (session.sessionId !== options.sessionId) {
          continue
        }
        if (session.config === config) {
          return session
        }
        this.closeSession(session)
      }
    }
    const args = getClaudeArgs(options)
    let newSessionId = ''
    if (!getResumedSessionId(args)) {
      this.newSessionCount++
      if (this.newSessionCount > 1) {
        newSessionId = `${this.data.sessionId || 'mock-session'}-${this.newSessionCount}`
      }
    }
    const session: MockSession = {
      allowedRules: [],
      args,
      closed: false,
      config,
      decoder: new JsonLineDecoder(),
      idleSince: Date.now(),
      playing: false,
      promptCount: 0,
      sessionId: getMockSessionId(this.data, args, newSessionId),
      turns: [],
    }
    this.sessions.add(session)
    return session
  }

  // Ends the session; its turns that did not end are stopped.
  private closeSession(session: MockSession): void {
    session.closed = true
    this.sessions.delete(session)
    for (const turn of session.turns.splice(0)) {
      this.finish(turn, 'stopped')
    }
  }

  private pruneSessions(): void {
    const idle = this.sessions
      .values()
      .filter((session) => session.turns.length === 0)
      .toArray()
      .toSorted((a, b) => a.idleSince - b.idleSince)
    const excess = idle.slice(0, Math.max(0, idle.length - maximumIdleSessions))
    for (const session of excess) {
      this.closeSession(session)
    }
  }

  // Answers the prompts of a session one after another, like the mock CLI.
  private async playSession(session: MockSession): Promise<void> {
    if (session.playing) {
      return
    }
    session.playing = true
    // Like the output of a child process, the output arrives after start
    // returns.
    await delay(0)
    while (!session.closed && session.turns.length > 0) {
      const [run] = session.turns
      if (run.status === 'running') {
        session.promptCount++
        this.promptedSessionIds.add(session.sessionId)
        const renameTitle = getRenameTitle(run.prompt)
        if (renameTitle) {
          this.renamedSessions.set(session.sessionId, renameTitle)
        }
        const output = getMockRunOutput(this.data, session.args, run.promptInput, {
          promptNumber: session.promptCount,
          sessionId: session.sessionId,
        })
        const exited = await this.playTurn(run, session, output)
        if (exited) {
          this.exitSession(session, output)
          break
        }
      }
      session.turns = session.turns.filter((turn) => turn !== run)
    }
    session.playing = false
    if (session.turns.length > 0) {
      return
    }

    session.idleSince = Date.now()
    this.pruneSessions()
  }

  // Reports the events of a line of the output, like the mock CLI.
  private async playLine(run: MockRun, decoder: JsonLineDecoder, line: string, turn: MockTurn): Promise<void> {
    for (const event of decoder.push(`${line}\n`)) {
      // The scripted result of a denied tool call is replaced by the denial.
      if (hasOnlyToolResultsOf(event, [...turn.skippedResultIds])) {
        continue
      }
      run.stream = handleClaudeEvent(run.stream, event)
      await this.handleControlEvent(run, event, turn)
    }
  }

  /**
  Plays the output of a prompt. Returns whether the mock CLI exits after it,
  because it failed or wrote no result.
  */
  private async playTurn(run: MockRun, session: MockSession, output: Readonly<MockRunOutput>): Promise<boolean> {
    const { decoder } = session
    const turn: MockTurn = {
      allowedRules: session.allowedRules,
      scriptedResultIds: getToolResultIds(output.lines.map((item) => item.line)),
      skippedResultIds: new Set(),
    }
    for (const { delayMs, line } of output.lines) {
      if (delayMs) {
        await delay(delayMs)
      }
      // A stopped turn is interrupted; the session waits for the next prompt.
      if (run.status !== 'running') {
        return false
      }
      if (!line) {
        continue
      }
      await this.playLine(run, decoder, line, turn)
      this.notify(run)
    }
    if (output.hang) {
      await run.ended.promise
    }
    if (run.status !== 'running') {
      return false
    }
    if (output.exitCode || !output.hasResult) {
      return true
    }
    const error = classifyRunError(run.stream, {
      code: 0,
      invalidLineCount: decoder.invalidLineCount,
      signal: null,
      stderr: '',
    })
    if (error) {
      this.finish(run, 'failed', error.message, error.kind, error.detail)
    } else {
      this.finish(run, 'completed')
    }
    return false
  }

  // Like a CLI process that exits, the turns that did not end fail with the
  // output they have so far. The next prompt resumes the session.
  private exitSession(session: MockSession, output: Readonly<MockRunOutput>): void {
    session.closed = true
    this.sessions.delete(session)
    this.log = appendLog(this.log, output.stderr)
    if (output.exitCode) {
      this.log = appendLogLine(this.log, `Claude Code process exited with code ${output.exitCode}.`)
    }
    for (const turn of session.turns.splice(0)) {
      if (turn.status !== 'running') {
        continue
      }
      const error = classifyRunError(turn.stream, {
        code: output.exitCode,
        invalidLineCount: session.decoder.invalidLineCount,
        signal: null,
        stderr: output.stderr,
      })
      if (error) {
        this.finish(turn, 'failed', error.message, error.kind, error.detail)
      } else {
        this.finish(turn, 'completed')
      }
    }
  }

  /**
  Like the mock CLI, waits for the response to a control request and then
  reports the tool result that the Claude CLI would write.
  */
  private async handleControlEvent(run: MockRun, event: unknown, turn: MockTurn): Promise<void> {
    const action = handleControlRequest(event)
    if (!action) {
      return
    }
    let response: string
    switch (action.kind) {
      case 'permission': {
        response = await this.waitForPermission(run, action.request, turn)
        break
      }
      case 'plan': {
        const { promise, resolve } = Promise.withResolvers<string>()
        run.plans = [...run.plans, { request: action.request, respond: resolve }]
        this.notify(run)
        response = await promise
        break
      }
      case 'question': {
        const { promise, resolve } = Promise.withResolvers<string>()
        run.questions = [...run.questions, { request: action.request, respond: resolve }]
        this.notify(run)
        response = await promise
        break
      }
      default:
        ;({ response } = action)
    }
    if (run.status !== 'running') {
      return
    }
    this.applyControlResult(run, event, JSON.parse(response), turn)
  }

  /**
  Waits for the decision about a tool call. Like the Claude CLI, a call that a
  rule saved with "don't ask again" allows runs without asking.
  */
  private async waitForPermission(run: MockRun, request: PermissionRequest, turn: MockTurn): Promise<string> {
    const { input, permission } = request
    if (turn.allowedRules.some((rule) => matchesPermissionRule(rule, permission.toolName, input))) {
      return getControlResponse(permission.requestId, { behavior: 'allow', updatedInput: input })
    }
    const { promise, resolve } = Promise.withResolvers<string>()
    run.permissions = [...run.permissions, { request, respond: resolve }]
    this.notify(run)
    return promise
  }

  /**
  Saves the rules of the response and reports the tool result that follows
  from it. An allowed call keeps its scripted result, such as the output of a
  Bash command; a denied one gets the denial instead.
  */
  private applyControlResult(run: MockRun, event: unknown, responseEvent: unknown, turn: MockTurn): void {
    turn.allowedRules.push(...getAllowedRules(responseEvent))
    const result = getMockControlResult(event, responseEvent, run.stream.sessionId)
    if (!result) {
      return
    }
    const toolUseId = parseControlRequest(event)?.toolUseId || ''
    if (turn.scriptedResultIds.has(toolUseId)) {
      if (isAllowResponse(responseEvent)) {
        return
      }
      turn.skippedResultIds.add(toolUseId)
    }
    run.stream = handleClaudeEvent(run.stream, result)
  }

  answerQuestion(runId: string, requestId: string, answers: QuestionAnswers | null): RunSnapshot {
    const run = this.getRun(runId)
    const pending = run.questions.find((item) => item.request.question.requestId === requestId)
    if (!pending) {
      throw new Error('The question was already answered.')
    }
    run.questions = run.questions.filter((item) => item !== pending)
    pending.respond(getQuestionResponse(requestId, pending.request.input, answers))
    this.notify(run)
    return this.snapshot(run)
  }

  answerPermission(runId: string, requestId: string, decision: PermissionDecision, feedback = '', scope = ''): RunSnapshot {
    assertPermissionDecision(decision)
    const run = this.getRun(runId)
    const pending = run.permissions.find((item) => item.request.permission.requestId === requestId)
    if (!pending) {
      throw new Error('The permission was already answered.')
    }
    const answer = assertPermissionAnswer(pending.request, decision, feedback, scope)
    run.permissions = run.permissions.filter((item) => item !== pending)
    pending.respond(getPermissionResponse(requestId, pending.request, answer))
    this.notify(run)
    return this.snapshot(run)
  }

  answerPlan(runId: string, requestId: string, decision: Readonly<PlanDecision>): RunSnapshot {
    const checked = assertPlanDecision(decision)
    const run = this.getRun(runId)
    const pending = run.plans.find((item) => item.request.plan.requestId === requestId)
    if (!pending) {
      throw new Error('The plan was already answered.')
    }
    run.plans = run.plans.filter((item) => item !== pending)
    pending.respond(getPlanResponse(requestId, pending.request.input, checked))
    this.notify(run)
    return this.snapshot(run)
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
    // The uuid that the CLI would keep for the prompt in the session.
    const promptId = `mock-prompt-${runNumber}`
    const run: MockRun = {
      ended: Promise.withResolvers<void>(),
      error: '',
      errorDetail: '',
      errorKind: '',
      id: `run-${runNumber}`,
      permissions: [],
      plans: [],
      prompt,
      promptId,
      promptInput: getPromptInput(prompt, promptId),
      questions: [],
      status: 'running',
      stream: createStreamState(),
      version: 0,
      waiters: new Set(),
    }
    if (this.data.notInstalled) {
      this.runs.set(run.id, run)
      void this.failNotInstalled(run)
      return this.snapshot(run)
    }
    const session = this.getSession(options)
    this.runs.set(run.id, run)
    if (session.promptCount > 0) {
      run.stream = { ...run.stream, sessionId: session.sessionId }
    }
    session.turns.push(run)
    void this.playSession(session)
    return this.snapshot(run)
  }

  /**
  Ends the session, like the CLI process of a chat that ends. A later prompt
  resumes it.
  */
  endSession(sessionId: string): void {
    for (const session of this.sessions) {
      if (session.sessionId === sessionId) {
        this.closeSession(session)
      }
    }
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

  /**
  Signs in like `claude auth login`. After a successful login, the mock account
  is logged in, with the plan and email of the mock data.
  */
  // Like the CLI, both login methods log in to the same mock account.
  async login(_options: Readonly<LoginOptions>): Promise<LoginResult> {
    if (this.data.notInstalled) {
      return { error: getNotInstalledMessage(mockExecutable), finished: true }
    }
    const login = this.data.login || {}
    if (login.delayMs) {
      await delay(login.delayMs)
    }
    if (login.exitCode) {
      return { error: login.stderr || `"claude auth login" exited with code ${login.exitCode}.`, finished: true }
    }
    const { authMethod, ...account } = this.data.account || {}
    this.data = {
      ...this.data,
      account: { ...account, ...(authMethod && authMethod !== 'none' && { authMethod }), loggedIn: true },
    }
    return { error: '', finished: true }
  }

  /**
  Logs out like `claude auth logout`. After a successful logout, the mock
  account is logged out; a failed logout keeps it.
  */
  async logout(): Promise<LogoutResult> {
    if (this.data.notInstalled) {
      return { error: getNotInstalledMessage(mockExecutable) }
    }
    const logout = this.data.logout || {}
    if (logout.delayMs) {
      await delay(logout.delayMs)
    }
    this.log = appendLog(this.log, logout.stderr || '')
    if (logout.exitCode) {
      return { error: logout.stderr?.trim() || `"claude auth logout" exited with code ${logout.exitCode}.` }
    }
    this.data = {
      ...this.data,
      account: { ...this.data.account, authMethod: 'none', loggedIn: false },
    }
    return { error: '' }
  }

  // The stderr of the mock CLI so far, like getLogs of ClaudeRunner.
  getLogs(): string {
    return this.log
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

  // Like listPlugins of ClaudeRunner, the plugins come from the mock data
  // instead of the plugin list of the CLI.
  async listPlugins(): Promise<PluginListing> {
    if (this.data.notInstalled) {
      return { error: getNotInstalledMessage(mockExecutable), plugins: [] }
    }
    if (this.data.pluginsError) {
      return { error: this.data.pluginsError, plugins: [] }
    }
    return { error: '', plugins: this.data.plugins ?? [] }
  }

  // Like getHooks of ClaudeRunner, the hooks are read from the control
  // response of the mock CLI.
  async getHooks(): Promise<HooksListing> {
    if (this.data.notInstalled) {
      return getHooksErrorListing(getNotInstalledMessage(mockExecutable))
    }
    const delayMs = this.data.delayMs ?? 0
    if (delayMs) {
      await delay(delayMs)
    }
    const output = getMockHooksOutput(this.data, getHooksListingRequest(hooksRequestId)) || ''
    const events = new JsonLineDecoder().push(output)
    for (const event of events) {
      const listing = getHooksResponse(event, hooksRequestId)
      if (listing) {
        return listing
      }
    }
    return getHooksErrorListing('The Claude CLI did not list its hooks.')
  }

  // Like getMcpStatus of ClaudeRunner, the MCP servers are read from the
  // control response of the mock CLI.
  async getMcpStatus(): Promise<McpServerListing> {
    if (this.data.notInstalled) {
      return getMcpErrorListing(getNotInstalledMessage(mockExecutable))
    }
    const delayMs = this.data.delayMs ?? 0
    if (delayMs) {
      await delay(delayMs)
    }
    const output = getMockMcpOutput(this.data, getMcpStatusRequest(mcpStatusRequestId)) || ''
    const events = new JsonLineDecoder().push(output)
    for (const event of events) {
      const listing = getMcpStatusResponse(event, mcpStatusRequestId)
      if (listing) {
        return listing
      }
    }
    return getMcpErrorListing('The Claude CLI did not list its MCP servers.')
  }

  // Like getContextUsage of ClaudeRunner, the context usage is read from the
  // control response of the mock CLI.
  async getContextUsage(): Promise<ContextUsage> {
    if (this.data.notInstalled) {
      return getContextUsageError(getNotInstalledMessage(mockExecutable))
    }
    const delayMs = this.data.delayMs ?? 0
    if (delayMs) {
      await delay(delayMs)
    }
    const output = getMockContextUsageOutput(this.data, getContextUsageRequest(contextUsageRequestId)) || ''
    const events = new JsonLineDecoder().push(output)
    for (const event of events) {
      const usage = getContextUsageResponse(event, contextUsageRequestId)
      if (usage) {
        return usage
      }
    }
    return getContextUsageError('The Claude CLI did not report its context usage.')
  }

  // Like getStatus of ClaudeRunner, the status is read from the control
  // responses of the mock CLI.
  async getStatus(): Promise<StatusReport> {
    if (this.data.notInstalled) {
      return getStatusErrorReport(getNotInstalledMessage(mockExecutable))
    }
    const decoder = new JsonLineDecoder()
    const initializeOutput = getMockCommandsOutput(this.data, getInitializeRequest(statusInitializeRequestId)) || ''
    const initializeResult = decoder
      .push(initializeOutput)
      .map((event) => getControlResult(event, statusInitializeRequestId))
      .find((result) => result !== undefined)
    if (!initializeResult || initializeResult.error) {
      return getStatusErrorReport(initializeResult?.error || 'The Claude CLI did not report its status.')
    }
    const mcpOutput = getMockMcpOutput(this.data, getStatusMcpRequest(statusMcpRequestId)) || ''
    const mcpResult = decoder
      .push(mcpOutput)
      .map((event) => getControlResult(event, statusMcpRequestId))
      .find((result) => result !== undefined)
    return {
      error: '',
      mcpServers: mcpResult ? parseMcpStatus(mcpResult.response).servers : [],
      ...parseInitializeStatus(initializeResult.response),
    }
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

  // Like readSessionTitle, the title of a saved session is read from its
  // transcript. A session that the mock CLI ran has the aiTitle of the mock
  // data. Like the custom title of the CLI, a name given with /rename wins.
  async getSessionTitle(sessionId: string): Promise<string> {
    const renamed = this.renamedSessions.get(sessionId)
    if (renamed) {
      return renamed
    }
    const session = this.data.sessions?.find((candidate) => candidate.sessionId === sessionId)
    const savedTitle = session ? getGeneratedSessionTitle(getMockTranscript(session)) : ''
    if (savedTitle) {
      return savedTitle
    }
    return this.promptedSessionIds.has(sessionId) ? this.data.aiTitle?.trim() || '' : ''
  }

  // Like the generate_session_title control request of the CLI, the next
  // title of the mock data is given to the request. Requests after the last
  // title get none, and generatedTitleError fails every request.
  async generateSessionTitle(description: string): Promise<string> {
    if (this.data.generatedTitleError) {
      this.generatedTitleRequests++
      throw new Error(this.data.generatedTitleError)
    }
    if (!description.trim()) {
      return ''
    }
    return this.data.generatedTitles?.[this.generatedTitleRequests++]?.trim() || ''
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
    for (const session of this.sessions) {
      this.closeSession(session)
    }
  }
}
