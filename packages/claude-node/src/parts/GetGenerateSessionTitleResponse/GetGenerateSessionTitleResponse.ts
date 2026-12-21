import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export interface GenerateSessionTitleResult {
  // Why the CLI could not generate a title, or an empty string.
  readonly error: string
  // The generated title, or an empty string when the CLI generated none.
  readonly title: string
}

/**
Returns the title of the control response to the generate_session_title
request with the given id, or undefined when the event is not that response.
*/
export const getGenerateSessionTitleResponse = (event: unknown, requestId: string): GenerateSessionTitleResult | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_response' || !isRecord(event.response)) {
    return undefined
  }
  const { response } = event
  if (getString(response, 'request_id') !== requestId) {
    return undefined
  }
  if (getString(response, 'subtype') === 'error') {
    return {
      error: getString(response, 'error') || 'The Claude CLI could not generate a session title.',
      title: '',
    }
  }
  const body = isRecord(response.response) ? response.response : undefined
  return {
    error: '',
    title: getString(body ?? {}, 'title').trim(),
  }
}

export const getGenerateSessionTitleErrorResult = (error: string): GenerateSessionTitleResult => ({
  error,
  title: '',
})
