import type { CreateClaudeClientOptions, ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type { AccountStatus, ClaudeEntry, CommandList, RunSnapshot, SessionSummary, UsageReport } from '../ClaudeTypes/ClaudeTypes.ts'
import { createDefaultRpc } from '../CreateDefaultRpc/CreateDefaultRpc.ts'
import { getExecutable } from '../GetExecutable/GetExecutable.ts'
import { getWorkspaceKind } from '../GetWorkspaceKind/GetWorkspaceKind.ts'
import { getWorkspaceScheme } from '../GetWorkspaceScheme/GetWorkspaceScheme.ts'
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
  await rpc.invoke('Claude.configure', {
    executable: await getExecutable(options.executable),
  })
  return {
    answerPermission: async (runId, requestId, decision, feedback = '') =>
      (await rpc.invoke('Claude.answerPermission', runId, requestId, decision, feedback)) as RunSnapshot,
    answerPlan: async (runId, requestId, decision) => (await rpc.invoke('Claude.answerPlan', runId, requestId, decision)) as RunSnapshot,
    answerQuestion: async (runId, requestId, answers) => (await rpc.invoke('Claude.answerQuestion', runId, requestId, answers)) as RunSnapshot,
    dispose: () => rpc.dispose(),
    endSession: async (sessionId): Promise<void> => {
      await rpc.invoke('Claude.endSession', sessionId)
    },
    getAccount: async () => (await rpc.invoke('Claude.getAccount')) as AccountStatus,
    getSessionTitle: async (cwd, sessionId, sessionOptions = {}) =>
      (await rpc.invoke('Claude.getSessionTitle', cwd, sessionId, sessionOptions)) as string,
    getUsage: async (usageOptions) => (await rpc.invoke('Claude.getUsage', usageOptions)) as UsageReport,
    listCommands: async (commandOptions) => (await rpc.invoke('Claude.listCommands', commandOptions)) as CommandList,
    listFiles: async (cwd, listOptions = {}) => (await rpc.invoke('Claude.listFiles', cwd, listOptions)) as readonly string[],
    listSessions: async (cwd, sessionOptions = {}) => (await rpc.invoke('Claude.listSessions', cwd, sessionOptions)) as readonly SessionSummary[],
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
