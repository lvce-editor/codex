import { exists, getWorkspaceFolder, getWorkspaceUri, openUri, readFile, setEditorSelections } from '@lvce-editor/api'
import type { ToolFileTarget } from '../GetToolFileTarget/GetToolFileTarget.ts'
import { findTextLine } from '../FindTextLine/FindTextLine.ts'
import { getToolFileUri } from '../GetToolFileUri/GetToolFileUri.ts'

/**
Opens the file of a tool card in the editor and, for an edit or a read with an
offset, puts the cursor on its line. Returns the message of the problem that
stopped it, such as a missing file, or an empty string when the file opened.
The file is read only to find the edited line.
*/
export const openToolFile = async (target: Readonly<ToolFileTarget>): Promise<string> => {
  const [workspaceFolder, workspaceFolderUri] = await Promise.all([getWorkspaceFolder(), getWorkspaceUri()])
  if (!workspaceFolderUri) {
    return 'Open a folder to open the file.'
  }
  const uri = getToolFileUri(target.path, workspaceFolder, workspaceFolderUri)
  if (!uri) {
    return `${target.path} is outside of the workspace folder.`
  }
  if (!(await exists(uri))) {
    return `${target.path} does not exist.`
  }
  await openUri(uri)
  const line = target.searchText ? findTextLine(await readFile(uri), target.searchText) : target.line
  if (line > 0) {
    const row = line - 1
    await setEditorSelections([{ endColumnIndex: 0, endRowIndex: row, startColumnIndex: 0, startRowIndex: row }])
  }
  return ''
}
