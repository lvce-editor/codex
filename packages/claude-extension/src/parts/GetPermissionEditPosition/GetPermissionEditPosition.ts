import { getWorkspaceFolder, getWorkspaceUri, readFile } from '@lvce-editor/api'
import type { EditPosition, PendingPermission } from '../ClaudeTypes/ClaudeTypes.ts'
import { getEditPosition } from '../GetEditPosition/GetEditPosition.ts'
import { getToolFileUri } from '../GetToolFileUri/GetToolFileUri.ts'

const getInputString = (input: Readonly<Record<string, unknown>>, key: string): string => {
  const value = input[key]
  return typeof value === 'string' ? value : ''
}

/**
The position of an Edit permission in its file, read before the edit is made.
A file that cannot be read, a missing folder and an old_string that does not
occur once give no position, and the diff is then shown without line numbers.
No error is shown for it.
*/
export const getPermissionEditPosition = async (pending: Readonly<PendingPermission>): Promise<EditPosition | undefined> => {
  if (pending.toolName !== 'Edit' || !pending.filePath) {
    return undefined
  }
  try {
    const [workspaceFolder, workspaceFolderUri] = await Promise.all([getWorkspaceFolder(), getWorkspaceUri()])
    const uri = getToolFileUri(pending.filePath, workspaceFolder, workspaceFolderUri)
    if (!uri) {
      return undefined
    }
    const fileText = await readFile(uri)
    return getEditPosition(fileText, getInputString(pending.input, 'old_string'), getInputString(pending.input, 'new_string'))
  } catch {
    return undefined
  }
}
