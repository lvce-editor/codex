import type {
  StreamState,
  JsonRecord,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { parseRateLimitInfo } from '../ParseRateLimitInfo/ParseRateLimitInfo.ts'

export const handleRateLimitEvent = (
  state: StreamState,
  event: JsonRecord,
): StreamState => {
  const rateLimit = parseRateLimitInfo(event.rate_limit_info)
  return rateLimit ? { ...state, rateLimit } : state
}
