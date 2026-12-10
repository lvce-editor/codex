import type { CodexClient } from '../CodexClient/CodexClient.ts'
import type { MockCodexData } from '../CodexTypes/CodexTypes.ts'
import {
  dependencyState,
  activeInstances,
} from '../CreateInstance/CreateInstance.ts'
import { createMockCodexClient } from '../CreateMockCodexClient/CreateMockCodexClient.ts'

/**
Answers requests with mock data in this worker instead of the node process, so
tests also work where there is no node process, for example on the web.
*/
export const useMockData = async (
  data: Readonly<MockCodexData>,
): Promise<void> => {
  dependencyState.factory = async (): Promise<CodexClient> =>
    createMockCodexClient(data)
  await Promise.all(
    Array.from(activeInstances, (instance) => instance.useClient()),
  )
}
