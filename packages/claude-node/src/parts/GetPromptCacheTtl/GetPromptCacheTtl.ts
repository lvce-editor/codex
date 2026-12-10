import { getNumber } from '../GetNumber/GetNumber.ts'
import {
  isRecord,
  oneHour,
  fiveMinutes,
} from '../StreamJsonParser/StreamJsonParser.ts'

/**
The prompt cache lifetime in seconds from the `usage` of an API response: 0
when the response used the cache without reporting a lifetime, or -1 when it
did not use the cache.
*/
export const getPromptCacheTtl = (usage: unknown): number => {
  if (!isRecord(usage)) {
    return -1
  }
  const creation = isRecord(usage.cache_creation) ? usage.cache_creation : {}
  if (getNumber(creation, 'ephemeral_1h_input_tokens', 0) > 0) {
    return oneHour
  }
  if (getNumber(creation, 'ephemeral_5m_input_tokens', 0) > 0) {
    return fiveMinutes
  }
  const used =
    getNumber(usage, 'cache_creation_input_tokens', 0) > 0 ||
    getNumber(usage, 'cache_read_input_tokens', 0) > 0
  return used ? 0 : -1
}
