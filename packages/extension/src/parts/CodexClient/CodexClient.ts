import { createNodeRpc, getPreference } from '@lvce-editor/api'
import type {
  CodexModel,
  CodexSettings,
  CodexThread,
  MockCodexData,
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
  readonly useMockData: (data: Readonly<MockCodexData>) => Promise<void>
}

interface NodeRpc {
  readonly dispose: () => Promise<void>
  readonly invoke: (
    method: string,
    ...params: readonly unknown[]
  ) => Promise<unknown>
}

export interface CreateCodexClientOptions {
  readonly createRpc?: () => Promise<NodeRpc>
  readonly executable?: string
  readonly mockData?: Readonly<MockCodexData>
}

const createDefaultRpc = (): Promise<NodeRpc> => {
  return createNodeRpc({
    id: 'builtin.codex.app-server',
  })
}

const getExecutable = async (explicit?: string): Promise<string> => {
  if (explicit) {
    return explicit
  }
  const preference = await getPreference('codex.path')
  return typeof preference === 'string' && preference ? preference : 'codex'
}

export const createCodexClient = async (
  options: Readonly<CreateCodexClientOptions> = {},
): Promise<CodexClient> => {
  const rpc = await (options.createRpc || createDefaultRpc)()
  if (options.mockData) {
    await rpc.invoke('Codex.test.useMockData', options.mockData)
  } else {
    await rpc.invoke('Codex.configure', {
      executable: await getExecutable(options.executable),
    })
  }
  return {
    dispose: () => rpc.dispose(),
    listModels: async () =>
      (await rpc.invoke('Codex.listModels')) as readonly CodexModel[],
    listSessions: async () =>
      (await rpc.invoke('Codex.listSessions')) as readonly CodexThread[],
    readRateLimits: async () =>
      (await rpc.invoke('Codex.readRateLimits')) as RateLimits,
    readSession: async (threadId) =>
      (await rpc.invoke('Codex.readSession', threadId)) as CodexThread,
    readSettings: async (cwd) =>
      (await rpc.invoke('Codex.readSettings', cwd)) as CodexSettings,
    startSession: async (startOptions) =>
      (await rpc.invoke('Codex.startSession', startOptions)) as CodexThread,
    stopSession: async (threadId): Promise<void> => {
      await rpc.invoke('Codex.stopSession', threadId)
    },
    useMockData: async (data): Promise<void> => {
      await rpc.invoke('Codex.test.useMockData', data)
    },
  }
}
