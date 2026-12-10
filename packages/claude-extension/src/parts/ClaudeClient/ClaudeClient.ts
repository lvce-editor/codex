import type {
  AccountStatus,
  RunSnapshot,
  StartRunOptions,
} from '../ClaudeTypes/ClaudeTypes.ts'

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

export interface NodeRpc {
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
