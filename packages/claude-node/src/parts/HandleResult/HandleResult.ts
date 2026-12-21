import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getModelContextWindow } from '../GetModelContextWindow/GetModelContextWindow.ts'
import { getString } from '../GetString/GetString.ts'

// The result reports the context window of each model that the turn used.
const withContextWindow = (state: StreamState, event: JsonRecord): StreamState => {
  const window = getModelContextWindow(event.modelUsage, state.model)
  return window ? { ...state, ...window } : state
}

export const handleResult = (state: StreamState, event: JsonRecord): StreamState => {
  const next = withContextWindow(state, event)
  if (event.is_error !== true) {
    return { ...next, hasResult: true }
  }
  const message = getString(event, 'result') || state.error || getString(event, 'subtype') || 'Claude reported an error'
  return {
    ...next,
    error: message,
    hasResult: true,
    isError: true,
    resultApiError: getString(event, 'api_error'),
  }
}
