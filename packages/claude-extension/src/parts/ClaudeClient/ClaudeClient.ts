import { createNodeRpc, getPreference } from '@lvce-editor/api'
import type {
  AccountStatus,
  RunSnapshot,
  StartRunOptions,
} from '../ClaudeTypes/ClaudeTypes.ts'
import {
  getWorkspaceKind,
  getWorkspaceScheme,
  UnsupportedWorkspaceError,
} from '../Workspace/Workspace.ts'

export interface ClaudeClient {
  readonly dispose: () => Promise<void>
  readonly getAccount: () => Promise<AccountStatus>
  readonly listFiles: (cwd: string) => Promise<readonly string[]>
  readonly readRun: (
    runId: string,
    afterVersion: number,
  ) => Promise<RunSnapshot>
  readonly startRun: (
    options: Readonly<StartRunOptions>,
  ) => Promise<RunSnapshot>
  readonly stopRun: (runId: string) => Promise<RunSnapshot>
}

interface NodeRpc {
  readonly dispose: () => Promise<void>
  readonly invoke: (
    method: string,
    ...params: readonly unknown[]
  ) => Promise<unknown>
}

export interface CreateClaudeClientOptions {
  readonly createRpc?: () => Promise<NodeRpc>
  readonly executable?: string
  /**
  The workspace folder uri. The node process runs where its files are.
  */
  readonly workspaceUri?: string
}

const createDefaultRpc = (): Promise<NodeRpc> => {
  return createNodeRpc({
    id: 'builtin.claude.cli',
  })
}

const getExecutable = async (explicit?: string): Promise<string> => {
  if (explicit) {
    return explicit
  }
  const preference = await getPreference('claude.path')
  return typeof preference === 'string' && preference ? preference : 'claude'
}

export const createClaudeClient = async (
  options: Readonly<CreateClaudeClientOptions> = {},
): Promise<ClaudeClient> => {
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
    dispose: () => rpc.dispose(),
    getAccount: async () =>
      (await rpc.invoke('Claude.getAccount')) as AccountStatus,
    listFiles: async (cwd) =>
      (await rpc.invoke('Claude.listFiles', cwd)) as readonly string[],
    readRun: async (runId, afterVersion) =>
      (await rpc.invoke('Claude.readRun', runId, afterVersion)) as RunSnapshot,
    startRun: async (startOptions) =>
      (await rpc.invoke('Claude.startRun', startOptions)) as RunSnapshot,
    stopRun: async (runId) =>
      (await rpc.invoke('Claude.stopRun', runId)) as RunSnapshot,
  }
}
