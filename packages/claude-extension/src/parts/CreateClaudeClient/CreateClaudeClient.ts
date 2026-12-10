import type {
  CreateClaudeClientOptions,
  ClaudeClient,
} from '../ClaudeClient/ClaudeClient.ts'
import type { AccountStatus, RunSnapshot } from '../ClaudeTypes/ClaudeTypes.ts'
import { createDefaultRpc } from '../CreateDefaultRpc/CreateDefaultRpc.ts'
import { getExecutable } from '../GetExecutable/GetExecutable.ts'

export const createClaudeClient = async (
  options: Readonly<CreateClaudeClientOptions> = {},
): Promise<ClaudeClient> => {
  const rpc = await (options.createRpc || createDefaultRpc)()
  await rpc.invoke('Claude.configure', {
    executable: await getExecutable(options.executable),
  })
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
  }
}
