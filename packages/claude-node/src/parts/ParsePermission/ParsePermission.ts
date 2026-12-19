import type { PendingPermission, PermissionRule, PermissionSuggestion } from '../ClaudeTypes/ClaudeTypes.ts'
import type { ControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const parseRules = (value: unknown): readonly PermissionRule[] => {
  if (!Array.isArray(value)) {
    return []
  }
  return value
    .filter(isRecord)
    .filter((rule) => getString(rule, 'toolName'))
    .map((rule) => ({ ruleContent: getString(rule, 'ruleContent'), toolName: getString(rule, 'toolName') }))
}

/**
A permission update that the CLI suggests, such as `{ type: 'addRules', rules:
[{ toolName: 'Bash', ruleContent: 'npm init *' }], behavior: 'allow',
destination: 'localSettings' }` of claude 2.1.353. Only allow rules are shown;
other updates keep an empty list of rules.
*/
export const parsePermissionSuggestion = (suggestion: JsonRecord): PermissionSuggestion => {
  const type = getString(suggestion, 'type')
  const allows = type === 'addRules' && getString(suggestion, 'behavior') === 'allow'
  return {
    destination: getString(suggestion, 'destination'),
    rules: allows ? parseRules(suggestion.rules) : [],
    type,
  }
}

/**
The tool call of a can_use_tool request that needs the permission of the user,
such as Edit or Bash in manual mode. The file is the file_path of the input, or
the notebook_path of NotebookEdit. The description is the one of the request,
or the description of a Bash command.
*/
export const parsePermission = (request: Readonly<ControlRequest>): PendingPermission => {
  const { input } = request
  return {
    description: request.description || getString(input, 'description'),
    filePath: getString(input, 'file_path') || getString(input, 'notebook_path'),
    input,
    requestId: request.requestId,
    suggestions: request.permissionSuggestions.map(parsePermissionSuggestion),
    toolName: request.toolName,
    toolUseId: request.toolUseId,
  }
}
