import { createNodeRpc, getPreference } from '@lvce-editor/api'
import type {
  AccountStatus,
  MockClaudeData,
  RunSnapshot,
  StartRunOptions,
} from '../ClaudeTypes/ClaudeTypes.ts'

export interface ClaudeClient {
  readonly dispose: () => Promise<void>
  readonly getAccount: () => Promise<AccountStatus>
  readonly readRun: (
    runId: string,
    afterVersion: number,
  ) => Promise<RunSnapshot>
  readonly startRun: (
    options: Readonly<StartRunOptions>,
  ) => Promise<RunSnapshot>
  readonly stopRun: (runId: string) => Promise<RunSnapshot>
  readonly useMockData: (data: Readonly<MockClaudeData>) => Promise<void>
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
  readonly mockData?: Readonly<MockClaudeData>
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
  const rpc = await (options.createRpc || createDefaultRpc)()
  if (options.mockData) {
    await rpc.invoke('Claude.test.useMockData', options.mockData)
  } else {
    await rpc.invoke('Claude.configure', {
      executable: await getExecutable(options.executable),
    })
  }
  return {
    dispose: () => rpc.dispose(),
    getAccount: async () =>
      (await rpc.invoke('Claude.getAccount')) as AccountStatus,
    readRun: async (runId, afterVersion) =>
      (await rpc.invoke('Claude.readRun', runId, afterVersion)) as RunSnapshot,
    startRun: async (startOptions) =>
      (await rpc.invoke('Claude.startRun', startOptions)) as RunSnapshot,
    stopRun: async (runId) =>
      (await rpc.invoke('Claude.stopRun', runId)) as RunSnapshot,
    useMockData: async (data): Promise<void> => {
      await rpc.invoke('Claude.test.useMockData', data)
    },
  }
}
