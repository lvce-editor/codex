import type {
  CodexModel,
  CodexSettings,
  CodexThread,
  RateLimits,
  StartSessionOptions,
} from '../CodexTypes/CodexTypes.ts'

export interface CodexClient {
  readonly dispose: () => Promise<void>
  readonly listModels: () => Promise<readonly CodexModel[]>
  readonly listSessions: () => Promise<readonly CodexThread[]>
  readonly readRateLimits: () => Promise<RateLimits>
  readonly readSession: (threadId: string) => Promise<CodexThread>
  readonly readSettings: (cwd: string) => Promise<CodexSettings>
  readonly startSession: (
    options: Readonly<StartSessionOptions>,
  ) => Promise<CodexThread>
  readonly stopSession: (threadId: string) => Promise<void>
}

export interface NodeRpc {
  readonly dispose: () => Promise<void>
  readonly invoke: (
    method: string,
    ...params: readonly unknown[]
  ) => Promise<unknown>
}

export interface CreateCodexClientOptions {
  readonly createRpc?: () => Promise<NodeRpc>
  readonly executable?: string
}
