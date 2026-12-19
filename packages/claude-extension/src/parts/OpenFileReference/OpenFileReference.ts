import { exists, getWorkspaceFolder, getWorkspaceUri, openUri, readFile, setEditorSelections } from '@lvce-editor/api'
import type { FileReference } from '../ParseFileReference/ParseFileReference.ts'
import { getToolFileUri } from '../GetToolFileUri/GetToolFileUri.ts'

const lineBreakRegex = /\r?\n/

/**
Opens the file of a file reference in a reply, such as src/a.ts:12:5, and puts
the cursor on its line and column. A line past the end of the file puts it on
the last line, and a column past the end of its line at the end of the line.
Returns the message of
the problem that stopped it, such as a missing file or a file outside of the
workspace folder, or an empty string when the file opened.
*/
export const openFileReference = async (reference: Readonly<FileReference>): Promise<string> => {
  const [workspaceFolder, workspaceFolderUri] = await Promise.all([getWorkspaceFolder(), getWorkspaceUri()])
  if (!workspaceFolderUri) {
    return 'Open a folder to open the file.'
  }
  const uri = getToolFileUri(reference.path, workspaceFolder, workspaceFolderUri)
  if (!uri) {
    return `${reference.path} is outside of the workspace folder.`
  }
  if (!(await exists(uri))) {
    return `${reference.path} does not exist.`
  }
  await openUri(uri)
  if (reference.line > 0) {
    const content = await readFile(uri)
    const lines = content.split(lineBreakRegex)
    const row = Math.min(reference.line, lines.length) - 1
    const column = reference.column > 0 ? Math.min(reference.column - 1, lines[row].length) : 0
    await setEditorSelections([{ endColumnIndex: column, endRowIndex: row, startColumnIndex: column, startRowIndex: row }])
  }
  return ''
}
