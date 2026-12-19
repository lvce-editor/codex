import type { PendingPermission } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'

/**
The tool call of a can_use_tool request that needs the permission of the user,
such as Edit or Write in manual mode. The file is the file_path of the input,
or the notebook_path of NotebookEdit.
*/
export const parsePermission = (input: JsonRecord, toolName: string, requestId: string, toolUseId: string): PendingPermission => ({
  filePath: getString(input, 'file_path') || getString(input, 'notebook_path'),
  input,
  requestId,
  toolName,
  toolUseId,
})
