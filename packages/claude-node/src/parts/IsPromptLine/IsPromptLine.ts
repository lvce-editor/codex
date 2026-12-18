import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Whether a stdin line of the mock CLI is a stream-json user message, which
starts a prompt run.
*/
export const isPromptLine = (line: string): boolean => {
  try {
    const event: unknown = JSON.parse(line)
    return isRecord(event) && getString(event, 'type') === 'user'
  } catch {
    return false
  }
}
