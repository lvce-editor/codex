import type { JsonRecord, StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'

/**
Handles the init system event that the Claude CLI writes when it starts a
turn, such as `{ type: 'system', subtype: 'init', model: 'claude-opus-5-5' }`.
It tells which model the CLI resolved its default or alias to.
*/
export const handleInitEvent = (state: StreamState, event: JsonRecord): StreamState => {
  const model = getString(event, 'model')
  return model && model !== state.model ? { ...state, model } : state
}
