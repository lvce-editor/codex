import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Returns the id of the first control request of the stream-json input with the
given subtype, such as "initialize", or undefined when there is none.
*/
export const getControlRequestId = (input: string, subtype: string): string | undefined => {
  for (const line of input.split('\n')) {
    let event: unknown
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    if (
      isRecord(event) &&
      getString(event, 'type') === 'control_request' &&
      isRecord(event.request) &&
      getString(event.request, 'subtype') === subtype
    ) {
      return getString(event, 'request_id')
    }
  }
  return undefined
}
