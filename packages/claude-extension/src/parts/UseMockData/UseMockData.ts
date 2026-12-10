import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import {
  clientState,
  activeInstances,
} from '../CreateInstance/CreateInstance.ts'
import { createMockClaudeClient } from '../MockClaudeClient/MockClaudeClient.ts'

/**
Answers prompts with mock data in this worker instead of the node process, so
tests also work where there is no node process, for example on the web.
*/
export const useMockData = async (
  data: Readonly<MockClaudeData>,
): Promise<void> => {
  const previous = clientState.promise
  clientState.generation++
  clientState.promise = Promise.resolve(createMockClaudeClient(data))
  try {
    const client = await previous
    await client?.dispose()
  } catch {
    // The previous client could not start, for example on the web.
  }
  await Promise.all(Array.from(activeInstances, (instance) => instance.reset()))
}
