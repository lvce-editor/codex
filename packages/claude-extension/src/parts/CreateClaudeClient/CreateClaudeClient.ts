import type { CreateClaudeClientOptions, ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type {
  AccountStatus,
  ClaudeEntry,
  CommandList,
  HooksListing,
  PluginListing,
  LoginResult,
  LogoutResult,
  McpServerListing,
  ContextUsage,
  RunSnapshot,
  SessionSummary,
  StatusReport,
  UsageReport,
} from '../ClaudeTypes/ClaudeTypes.ts'
import { createDefaultRpc } from '../CreateDefaultRpc/CreateDefaultRpc.ts'
import { getExecutable } from '../GetExecutable/GetExecutable.ts'
import { getLoginArgs } from '../GetLoginArgs/GetLoginArgs.ts'
import { getWorkspaceKind } from '../GetWorkspaceKind/GetWorkspaceKind.ts'
import { getWorkspaceScheme } from '../GetWorkspaceScheme/GetWorkspaceScheme.ts'
import { runInTerminal } from '../RunInTerminal/RunInTerminal.ts'
import { UnsupportedWorkspaceError } from '../Workspace/Workspace.ts'

export const createClaudeClient = async (options: Readonly<CreateClaudeClientOptions> = {}): Promise<ClaudeClient> => {
  const workspaceUri = options.workspaceUri || ''
  // A virtual workspace, such as memfs://, has no folder for the claude CLI.
  // Starting the node process would fail, or run the CLI in an unrelated
  // folder, so report it without starting one.
  if (getWorkspaceKind(workspaceUri) === 'unsupported') {
    throw new UnsupportedWorkspaceError(getWorkspaceScheme(workspaceUri))
  }
  const rpc = await (options.createRpc || createDefaultRpc)()
  const executable = await getExecutable(options.executable)
  await rpc.invoke('Claude.configure', {
    executable,
  })
  return {
    answerPermission: async (runId, requestId, decision, feedback = '', scope = '') =>
      (await rpc.invoke('Claude.answerPermission', runId, requestId, decision, feedback, scope)) as RunSnapshot,
    answerPlan: async (runId, requestId, decision) => (await rpc.invoke('Claude.answerPlan', runId, requestId, decision)) as RunSnapshot,
    answerQuestion: async (runId, requestId, answers) => (await rpc.invoke('Claude.answerQuestion', runId, requestId, answers)) as RunSnapshot,
    dispose: () => rpc.dispose(),
    endSession: async (sessionId): Promise<void> => {
      await rpc.invoke('Claude.endSession', sessionId)
    },
    generateSessionTitle: async (cwd, description, sessionOptions = {}) =>
      (await rpc.invoke('Claude.generateSessionTitle', cwd, description, sessionOptions)) as string,
    getAccount: async () => (await rpc.invoke('Claude.getAccount')) as AccountStatus,
    getContextUsage: async (contextOptions) => (await rpc.invoke('Claude.getContextUsage', contextOptions)) as ContextUsage,
    getHooks: async (hooksOptions) => (await rpc.invoke('Claude.getHooks', hooksOptions)) as HooksListing,
    getLogs: async () => (await rpc.invoke('Claude.getLogs')) as string,
    getMcpStatus: async (mcpOptions) => (await rpc.invoke('Claude.getMcpStatus', mcpOptions)) as McpServerListing,
    getSessionTitle: async (cwd, sessionId, sessionOptions = {}) =>
      (await rpc.invoke('Claude.getSessionTitle', cwd, sessionId, sessionOptions)) as string,
    getStatus: async (statusOptions) => (await rpc.invoke('Claude.getStatus', statusOptions)) as StatusReport,
    getUsage: async (usageOptions) => (await rpc.invoke('Claude.getUsage', usageOptions)) as UsageReport,
    listCommands: async (commandOptions) => (await rpc.invoke('Claude.listCommands', commandOptions)) as CommandList,
    listFiles: async (cwd, listOptions = {}) => (await rpc.invoke('Claude.listFiles', cwd, listOptions)) as readonly string[],
    listPlugins: async () => (await rpc.invoke('Claude.listPlugins')) as PluginListing,
    listSessions: async (cwd, sessionOptions = {}) => (await rpc.invoke('Claude.listSessions', cwd, sessionOptions)) as readonly SessionSummary[],
    // The login can ask to paste a code from the browser, so it runs in an
    // integrated terminal. The terminal does not report when it exits; the
    // view reads the account until it is logged in.
    login: async (loginOptions): Promise<LoginResult> => {
      if (!loginOptions.cwd) {
        return { error: 'Open a folder to sign in from here, or run "claude auth login" in a terminal.', finished: true }
      }
      await (options.runInTerminal || runInTerminal)({ args: getLoginArgs(loginOptions.method), command: executable, cwd: loginOptions.cwd })
      return { error: '', finished: false }
    },
    logout: async () => (await rpc.invoke('Claude.logout')) as LogoutResult,
    readRun: async (runId, afterVersion) => (await rpc.invoke('Claude.readRun', runId, afterVersion)) as RunSnapshot,
    readSession: async (cwd, sessionId, sessionOptions = {}) =>
      (await rpc.invoke('Claude.readSession', cwd, sessionId, sessionOptions)) as readonly ClaudeEntry[],
    rewindFiles: async (rewindOptions): Promise<void> => {
      await rpc.invoke('Claude.rewindFiles', rewindOptions)
    },
    startRun: async (startOptions) => (await rpc.invoke('Claude.startRun', startOptions)) as RunSnapshot,
    stopRun: async (runId) => (await rpc.invoke('Claude.stopRun', runId)) as RunSnapshot,
  }
}
