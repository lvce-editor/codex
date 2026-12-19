import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
A control request that the Claude CLI writes on stdout, such as can_use_tool
when a tool needs the permission or the answers of the user.
*/
export interface ControlRequest {
  // What the tool call does, such as the description of a Bash command or the
  // URL of WebFetch, or an empty string.
  readonly description: string
  readonly input: JsonRecord
  // The permission updates that the CLI suggests, such as an allow rule for
  // the command, as the CLI sent them.
  readonly permissionSuggestions: readonly JsonRecord[]
  readonly requestId: string
  readonly subtype: string
  readonly toolName: string
  readonly toolUseId: string
}

const getRecords = (value: unknown): readonly JsonRecord[] => (Array.isArray(value) ? value.filter(isRecord) : [])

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
    description: getString(request, 'description'),
    input: isRecord(request.input) ? request.input : {},
    permissionSuggestions: getRecords(request.permission_suggestions),
    requestId,
    subtype: getString(request, 'subtype'),
    toolName: getString(request, 'tool_name'),
    toolUseId: getString(request, 'tool_use_id'),
  }
}
