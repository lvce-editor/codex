import type { ContextUsage } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { parseContextUsage } from '../ParseContextUsage/ParseContextUsage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getContextUsageError = (error: string): ContextUsage => ({
  categories: [],
  error,
  maxTokens: 0,
  model: '',
  percentage: 0,
  totalTokens: 0,
})

/**
Returns the context usage of the control response to the get_context_usage
request with the given id, or undefined when the event is not that response.
*/
export const getContextUsageResponse = (event: unknown, requestId: string): ContextUsage | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_response' || !isRecord(event.response)) {
    return undefined
  }
  const { response } = event
  if (getString(response, 'request_id') !== requestId) {
    return undefined
  }
  if (getString(response, 'subtype') === 'error') {
    return getContextUsageError(getString(response, 'error') || 'The Claude CLI could not report its context usage.')
  }
  return parseContextUsage(response.response)
}
