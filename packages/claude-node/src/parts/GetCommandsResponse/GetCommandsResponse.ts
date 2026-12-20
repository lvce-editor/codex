import type { CommandList } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { parseCommands } from '../ParseCommands/ParseCommands.ts'
import { parseModels } from '../ParseModels/ParseModels.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Returns the commands and models of the control response to the initialize
request with the given id, or undefined when the event is not that response.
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
      models: [],
    }
  }
  const body = isRecord(response.response) ? response.response : undefined
  return {
    commands: parseCommands(body?.commands),
    error: '',
    models: parseModels(body?.models),
  }
}

export const getCommandsErrorList = (error: string): CommandList => ({
  commands: [],
  error,
  models: [],
})
