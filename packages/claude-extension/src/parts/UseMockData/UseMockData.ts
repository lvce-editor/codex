import type { ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { activeInstances, clientState, defaultStartTimeout } from '../CreateInstance/CreateInstance.ts'
import { createMockClaudeClient } from '../MockClaudeClient/MockClaudeClient.ts'
import { useMockWebPageOpener } from '../WebPageOpener/WebPageOpener.ts'

/**
Answers prompts with mock data in this worker instead of the node process, so
tests also work where there is no node process, for example on the web.
*/
export const useMockData = async (data: Readonly<MockClaudeData>): Promise<void> => {
  const previous = clientState.promise
  const client = createMockClaudeClient(data)
  clientState.generation++
  clientState.promise = Promise.resolve(client)
  // A client dropped after a start that did not answer comes back with its
  // mock data.
  clientState.create = async (): Promise<ClaudeClient> => client
  clientState.startTimeout = data.startTimeoutMs ?? defaultStartTimeout
  clientState.focusOnOpen = data.focusOnOpen ?? false
  useMockWebPageOpener(data.openWebPageError)
  try {
    const previousClient = await previous
    await previousClient?.dispose()
  } catch {
    // The previous client could not start, for example on the web.
  }
  await Promise.all(Array.from(activeInstances, (instance) => instance.reset()))
}
