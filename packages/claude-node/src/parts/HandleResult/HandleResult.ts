import type {
  StreamState,
  JsonRecord,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'

export const handleResult = (
  state: StreamState,
  event: JsonRecord,
): StreamState => {
  if (event.is_error !== true) {
    return { ...state, hasResult: true }
  }
  const message =
    getString(event, 'result') ||
    state.error ||
    getString(event, 'subtype') ||
    'Claude reported an error'
  return {
    ...state,
    error: message,
    hasResult: true,
    isError: true,
    resultApiError: getString(event, 'api_error'),
  }
}
