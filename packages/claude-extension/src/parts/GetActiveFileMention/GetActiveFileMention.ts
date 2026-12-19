import { getWorkspaceFolder } from '@lvce-editor/api'
import { getActiveEditorSelections } from '../GetActiveEditorSelections/GetActiveEditorSelections.ts'
import { getActiveEditorUri } from '../GetActiveEditorUri/GetActiveEditorUri.ts'
import { getSelectionLineRange } from '../GetSelectionLineRange/GetSelectionLineRange.ts'
import { getWorkspaceRelativePath } from '../GetWorkspaceRelativePath/GetWorkspaceRelativePath.ts'

/**
The workspace relative path of the file of the active editor, with the lines
of its selection, such as src/math.js#L5-10, for an @ mention. Returns an
empty string when no editor is open and for files that the Claude CLI cannot
read, such as untitled editors and files outside of the workspace folder.
*/
// Older versions of Lvce Editor do not offer the command of the active editor.
const getUri = async (): Promise<string> => {
  try {
    return await getActiveEditorUri()
  } catch {
    return ''
  }
}

const getFolder = async (): Promise<string> => {
  try {
    return await getWorkspaceFolder()
  } catch {
    return ''
  }
}

export const getActiveFileMention = async (): Promise<string> => {
  const [uri, workspaceFolder] = await Promise.all([getUri(), getFolder()])
  const path = getWorkspaceRelativePath(uri, workspaceFolder)
  if (!path) {
    return ''
  }
  return `${path}${getSelectionLineRange(await getActiveEditorSelections())}`
}
