import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
A control request that the Claude CLI writes on stdout, such as can_use_tool
when a tool needs the permission or the answers of the user.
*/
export interface ControlRequest {
  readonly input: JsonRecord
  readonly requestId: string
  readonly subtype: string
  readonly toolName: string
  readonly toolUseId: string
}

export const parseControlRequest = (event: unknown): ControlRequest | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_request' || !isRecord(event.request)) {
    return undefined
  }
  const requestId = getString(event, 'request_id')
  if (!requestId) {
    return undefined
  }
  const { request } = event
  return {
    input: isRecord(request.input) ? request.input : {},
    requestId,
    subtype: getString(request, 'subtype'),
    toolName: getString(request, 'tool_name'),
    toolUseId: getString(request, 'tool_use_id'),
  }
}
