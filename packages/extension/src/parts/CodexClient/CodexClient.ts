import { createNodeRpc, getPreference } from '@lvce-editor/api'
import type {
  CodexThread,
  StartSessionOptions,
} from '../CodexTypes/CodexTypes.ts'

export interface CodexClient {
  readonly dispose: () => Promise<void>
  readonly listSessions: () => Promise<readonly CodexThread[]>
  readonly readSession: (threadId: string) => Promise<CodexThread>
  readonly startSession: (
    options: Readonly<StartSessionOptions>,
  ) => Promise<CodexThread>
  readonly stopSession: (threadId: string) => Promise<void>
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
  await rpc.invoke('Codex.configure', {
    executable: await getExecutable(options.executable),
  })
  return {
    dispose: () => rpc.dispose(),
    listSessions: async () =>
      (await rpc.invoke('Codex.listSessions')) as readonly CodexThread[],
    readSession: async (threadId) =>
      (await rpc.invoke('Codex.readSession', threadId)) as CodexThread,
    startSession: async (startOptions) =>
      (await rpc.invoke('Codex.startSession', startOptions)) as CodexThread,
    stopSession: async (threadId): Promise<void> => {
      await rpc.invoke('Codex.stopSession', threadId)
    },
  }
}
