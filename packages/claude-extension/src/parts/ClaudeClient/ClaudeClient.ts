import type {
  AccountStatus,
  ClaudeEntry,
  CommandList,
  CommandOptions,
  HooksListing,
  HooksOptions,
  ListFilesOptions,
  LoginOptions,
  LoginResult,
  LogoutResult,
  PermissionDecision,
  PlanDecision,
  QuestionAnswers,
  RewindFilesOptions,
  RunSnapshot,
  SessionOptions,
  SessionSummary,
  StartRunOptions,
  UsageOptions,
  UsageReport,
} from '../ClaudeTypes/ClaudeTypes.ts'
import type { TerminalExecution } from '../RunInTerminal/RunInTerminal.ts'

export interface ClaudeClient {
  // Sends the decision about a tool call that needs a permission, such as an
  // Edit in manual mode.
  readonly answerPermission: (
    runId: string,
    requestId: string,
    decision: PermissionDecision,
    feedback?: string,
    scope?: string,
  ) => Promise<RunSnapshot>
  // Sends the decision about a plan of the ExitPlanMode tool.
  readonly answerPlan: (runId: string, requestId: string, decision: Readonly<PlanDecision>) => Promise<RunSnapshot>
  // Sends the answers to questions of the AskUserQuestion tool, or cancels
  // them without answers.
  readonly answerQuestion: (runId: string, requestId: string, answers: QuestionAnswers | null) => Promise<RunSnapshot>
  readonly dispose: () => Promise<void>
  // Ends the Claude CLI process of a session, for example when a new chat
  // starts. A later prompt of the session resumes it in a new process.
  readonly endSession: (sessionId: string) => Promise<void>
  readonly getAccount: () => Promise<AccountStatus>
  // The hooks of the settings of the Claude CLI, grouped by event.
  readonly getHooks: (options: Readonly<HooksOptions>) => Promise<HooksListing>
  // The stderr of the Claude CLI processes so far, for the Show Logs command.
  readonly getLogs: () => Promise<string>
  // The title that the Claude CLI gave a session, or an empty string when it
  // has none yet.
  readonly getSessionTitle: (cwd: string, sessionId: string, options?: Readonly<SessionOptions>) => Promise<string>
  // The plan usage, from the /usage command of the Claude CLI.
  readonly getUsage: (options: Readonly<UsageOptions>) => Promise<UsageReport>
  // The commands, skills and custom commands of the Claude CLI.
  readonly listCommands: (options: Readonly<CommandOptions>) => Promise<CommandList>
  readonly listFiles: (cwd: string, options?: Readonly<ListFilesOptions>) => Promise<readonly string[]>
  // The saved sessions of the Claude CLI in the workspace folder.
  readonly listSessions: (cwd: string, options?: Readonly<SessionOptions>) => Promise<readonly SessionSummary[]>
  // Signs in with `claude auth login`, which runs in an integrated terminal.
  readonly login: (options: Readonly<LoginOptions>) => Promise<LoginResult>
  // Logs out with `claude auth logout`.
  readonly logout: () => Promise<LogoutResult>
  readonly readRun: (runId: string, afterVersion: number) => Promise<RunSnapshot>
  // The prompts and replies of a saved session.
  readonly readSession: (cwd: string, sessionId: string, options?: Readonly<SessionOptions>) => Promise<readonly ClaudeEntry[]>
  // Restores the files that Claude changed since a prompt.
  readonly rewindFiles: (options: Readonly<RewindFilesOptions>) => Promise<void>
  readonly startRun: (options: Readonly<StartRunOptions>) => Promise<RunSnapshot>
  readonly stopRun: (runId: string) => Promise<RunSnapshot>
}

export interface NodeRpc {
  readonly dispose: () => Promise<void>
  readonly invoke: (method: string, ...params: readonly unknown[]) => Promise<unknown>
}

export interface CreateClaudeClientOptions {
  readonly createRpc?: () => Promise<NodeRpc>
  readonly executable?: string
  readonly runInTerminal?: (execution: Readonly<TerminalExecution>) => Promise<void>
  /**
  The workspace folder uri. The node process runs where its files are.
  */
  readonly workspaceUri?: string
}
