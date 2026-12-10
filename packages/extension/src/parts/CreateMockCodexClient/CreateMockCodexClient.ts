import type { CodexClient } from '../CodexClient/CodexClient.ts'
import type {
  CodexModel,
  CodexSettings,
  CodexThread,
  MockCodexData,
  RateLimits,
} from '../CodexTypes/CodexTypes.ts'
import { getMockConfig } from '../../../../node/src/parts/GetMockConfig/GetMockConfig.ts'
import { getMockModels } from '../../../../node/src/parts/GetMockModels/GetMockModels.ts'
import { MockThreadStore } from '../../../../node/src/parts/MockThreadStore/MockThreadStore.ts'
import { toModels } from '../../../../node/src/parts/ToModels/ToModels.ts'
import { toRateLimits } from '../../../../node/src/parts/ToRateLimits/ToRateLimits.ts'
import { toSettings } from '../../../../node/src/parts/ToSettings/ToSettings.ts'
import { delay } from '../Delay/Delay.ts'
import {
  maximumSessionCount,
  activeStatus,
} from '../MockCodexClient/MockCodexClient.ts'
import { toThread } from '../ToThread/ToThread.ts'

/**
A Codex client that answers with mock data in the extension worker, like the
mock app-server in the node process. Tests use it so that they do not need the
node process, which is not available on the web, for example on the GitHub
Pages test site.
*/
export const createMockCodexClient = (
  data: Readonly<MockCodexData>,
): CodexClient => {
  const threads = Array.isArray(data.threads) ? data.threads : []
  const store = new MockThreadStore(threads)
  const pageSize = Math.max(1, Number(data.pageSize) || 100)
  const listDelayMs = Math.max(0, Number(data.listDelayMs) || 0)
  const settingsData = {
    ...(data.config && { config: data.config }),
    ...(data.models && { models: data.models }),
  }

  const readSession = async (threadId: string): Promise<CodexThread> => {
    const thread = store.read(threadId)
    if (!thread) {
      throw new Error(`Unknown thread: ${threadId}`)
    }
    return toThread(thread)
  }

  return {
    dispose: async (): Promise<void> => {},
    listModels: async (): Promise<readonly CodexModel[]> =>
      toModels({ data: getMockModels(settingsData) }),
    listSessions: async (): Promise<readonly CodexThread[]> => {
      const page = store.list(null, maximumSessionCount, pageSize, 'desc')
      if (listDelayMs) {
        await delay(listDelayMs)
      }
      return page.data.map(toThread)
    },
    readRateLimits: async (): Promise<RateLimits> => {
      if (!data.rateLimits) {
        throw new Error('Rate limits are unavailable for this account')
      }
      return toRateLimits({ rateLimits: data.rateLimits })
    },
    readSession,
    readSettings: async (): Promise<CodexSettings> =>
      toSettings({ config: getMockConfig(settingsData) }),
    startSession: async (options): Promise<CodexThread> => {
      const thread = toThread(
        store.start(options.cwd || undefined, {
          ...(options.approvalPolicy && {
            approvalPolicy: options.approvalPolicy,
          }),
          ...(options.approvalsReviewer && {
            approvalsReviewer: options.approvalsReviewer,
          }),
          ...(options.sandbox && { sandbox: options.sandbox }),
        }),
      )
      store.startTurn(
        thread.id,
        [{ text: options.prompt, text_elements: [], type: 'text' }],
        {
          ...(options.effort && { effort: options.effort }),
          ...(options.model && { model: options.model }),
        },
      )
      return { ...thread, status: activeStatus }
    },
    stopSession: async (threadId): Promise<void> => {
      const thread = await readSession(threadId)
      const turn = thread.turns.findLast(
        (candidate) => candidate.status === 'inProgress',
      )
      if (turn) {
        store.interrupt(threadId, turn.id)
      }
    },
  }
}
