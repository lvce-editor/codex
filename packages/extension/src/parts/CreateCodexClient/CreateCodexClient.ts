import type {
  CreateCodexClientOptions,
  CodexClient,
} from '../CodexClient/CodexClient.ts'
import type {
  CodexModel,
  CodexSettings,
  CodexThread,
  RateLimits,
} from '../CodexTypes/CodexTypes.ts'
import { createDefaultRpc } from '../CreateDefaultRpc/CreateDefaultRpc.ts'
import { getExecutable } from '../GetExecutable/GetExecutable.ts'

export const createCodexClient = async (
  options: Readonly<CreateCodexClientOptions> = {},
): Promise<CodexClient> => {
  const rpc = await (options.createRpc || createDefaultRpc)()
  await rpc.invoke('Codex.configure', {
    executable: await getExecutable(options.executable),
  })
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
  }
}
