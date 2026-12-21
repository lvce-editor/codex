import type {
  AccountStatus,
  CommandList,
  CommandOptions,
  ConfigureOptions,
  HooksListing,
  HooksOptions,
  ListFilesOptions,
  LogoutResult,
  McpServerListing,
  McpStatusOptions,
  ContextUsage,
  ContextUsageOptions,
  MockClaudeData,
  PermissionDecision,
  PlanDecision,
  PluginListing,
  QuestionAnswers,
  RewindFilesOptions,
  RunSnapshot,
  SessionEntry,
  SessionOptions,
  SessionSummary,
  StartRunOptions,
  StatusOptions,
  StatusReport,
  UsageOptions,
  UsageReport,
} from './parts/ClaudeTypes/ClaudeTypes.ts'
import { ClaudeRunner } from './parts/ClaudeRunner/ClaudeRunner.ts'
import { listSessions, readSession, readSessionTitle } from './parts/ListSessions/ListSessions.ts'
import { listWorkspaceFiles } from './parts/ListWorkspaceFiles/ListWorkspaceFiles.ts'

export { ClaudeRunner, getClaudeArgs, parseAccountStatus } from './parts/ClaudeRunner/ClaudeRunner.ts'

const runner = new ClaudeRunner()

export const commandMap = {
  'Claude.answerPermission': (runId: string, requestId: string, decision: PermissionDecision, feedback?: string, scope?: string): RunSnapshot =>
    runner.answerPermission(runId, requestId, decision, feedback, scope),
  'Claude.answerPlan': (runId: string, requestId: string, decision: Readonly<PlanDecision>): RunSnapshot =>
    runner.answerPlan(runId, requestId, decision),
  'Claude.answerQuestion': (runId: string, requestId: string, answers: QuestionAnswers | null): RunSnapshot =>
    runner.answerQuestion(runId, requestId, answers),
  'Claude.configure': (options: Readonly<ConfigureOptions>): void => runner.configure(options),
  'Claude.endSession': (sessionId: string): void => runner.endSession(sessionId),
  'Claude.generateSessionTitle': (cwd: string, description: string, options?: Readonly<SessionOptions>): Promise<string> =>
    runner.generateSessionTitle(description, { cwd, ...options }),
  'Claude.getAccount': (): Promise<AccountStatus> => runner.getAccount(),
  'Claude.getContextUsage': (options: Readonly<ContextUsageOptions>): Promise<ContextUsage> => runner.getContextUsage(options),
  'Claude.getHooks': (options: Readonly<HooksOptions>): Promise<HooksListing> => runner.getHooks(options),
  'Claude.getLogs': (): string => runner.getLogs(),
  'Claude.getMcpStatus': (options: Readonly<McpStatusOptions>): Promise<McpServerListing> => runner.getMcpStatus(options),
  'Claude.getSessionTitle': (cwd: string, sessionId: string, options?: Readonly<SessionOptions>): Promise<string> =>
    readSessionTitle(cwd, sessionId, options),
  'Claude.getStatus': (options: Readonly<StatusOptions>): Promise<StatusReport> => runner.getStatus(options),
  'Claude.getUsage': (options: Readonly<UsageOptions>): Promise<UsageReport> => runner.getUsage(options),
  'Claude.listCommands': (options: Readonly<CommandOptions>): Promise<CommandList> => runner.listCommands(options),
  'Claude.listFiles': (cwd: string, options?: Readonly<ListFilesOptions>): Promise<readonly string[]> => listWorkspaceFiles(cwd, options),
  'Claude.listPlugins': (): Promise<PluginListing> => runner.listPlugins(),
  'Claude.listSessions': (cwd: string, options?: Readonly<SessionOptions>): Promise<readonly SessionSummary[]> => listSessions(cwd, options),
  'Claude.logout': (): Promise<LogoutResult> => runner.logout(),
  'Claude.readRun': (runId: string, afterVersion?: number): Promise<RunSnapshot> => runner.read(runId, afterVersion),
  'Claude.readSession': (cwd: string, sessionId: string, options?: Readonly<SessionOptions>): Promise<readonly SessionEntry[]> =>
    readSession(cwd, sessionId, options),
  'Claude.rewindFiles': (options: Readonly<RewindFilesOptions>): Promise<void> => runner.rewindFiles(options),
  'Claude.startRun': (options: Readonly<StartRunOptions>): RunSnapshot => runner.start(options),
  'Claude.stopRun': (runId: string): RunSnapshot => runner.stop(runId),
  'Claude.test.useMockData': (data: Readonly<MockClaudeData>): void => runner.useMockData(data),
}
