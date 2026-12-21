import type { HooksListing } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { parseHookEvents, parseHooks } from '../ParseHooks/ParseHooks.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getHooksErrorListing = (error: string): HooksListing => ({
  error,
  events: [],
  hooks: [],
})

/**
Returns the hooks of the control response to the get_hooks_listing request
with the given id, or undefined when the event is not that response.
*/
export const getHooksResponse = (event: unknown, requestId: string): HooksListing | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_response' || !isRecord(event.response)) {
    return undefined
  }
  const { response } = event
  if (getString(response, 'request_id') !== requestId) {
    return undefined
  }
  if (getString(response, 'subtype') === 'error') {
    return getHooksErrorListing(getString(response, 'error') || 'The Claude CLI could not list its hooks.')
  }
  const body = isRecord(response.response) ? response.response : undefined
  return {
    error: '',
    events: parseHookEvents(body?.events),
    hooks: parseHooks(body?.hooks),
  }
}
