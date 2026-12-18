import type { CommandList } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { parseCommands } from '../ParseCommands/ParseCommands.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Returns the commands of the control response to the initialize request with
the given id, or undefined when the event is not that response.
*/
export const getCommandsResponse = (event: unknown, requestId: string): CommandList | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_response' || !isRecord(event.response)) {
    return undefined
  }
  const { response } = event
  if (getString(response, 'request_id') !== requestId) {
    return undefined
  }
  if (getString(response, 'subtype') === 'error') {
    return {
      commands: [],
      error: getString(response, 'error') || 'The Claude CLI could not list its commands.',
    }
  }
  return {
    commands: parseCommands(isRecord(response.response) ? response.response.commands : undefined),
    error: '',
  }
}

export const getCommandsErrorList = (error: string): CommandList => ({
  commands: [],
  error,
})
