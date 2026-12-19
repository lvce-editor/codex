import type { PermissionRule } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { parsePermissionSuggestion } from '../ParsePermission/ParsePermission.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

// The permission result of a control response line, or undefined when the
// request failed.
const getPermissionResult = (responseEvent: unknown): JsonRecord | undefined => {
  const response = isRecord(responseEvent) && isRecord(responseEvent.response) ? responseEvent.response : {}
  return response.subtype === 'success' && isRecord(response.response) ? response.response : undefined
}

/**
Whether the response to a can_use_tool request allows the tool call.
*/
export const isAllowResponse = (responseEvent: unknown): boolean => getPermissionResult(responseEvent)?.behavior === 'allow'

/**
The allow rules that the response to a can_use_tool request saves with its
updatedPermissions, such as `Bash(npm init *)` after "Yes, and don't ask
again". Returns an empty array for other responses.
*/
export const getAllowedRules = (responseEvent: unknown): readonly PermissionRule[] => {
  const result = getPermissionResult(responseEvent)
  if (result?.behavior !== 'allow' || !Array.isArray(result.updatedPermissions)) {
    return []
  }
  return result.updatedPermissions.filter(isRecord).flatMap((update) => parsePermissionSuggestion(update).rules)
}
