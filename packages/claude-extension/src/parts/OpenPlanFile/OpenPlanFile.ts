import { exists, getWorkspaceFolder, getWorkspaceUri, openUri } from '@lvce-editor/api'
import { getPlanFileUri } from '../GetPlanFileUri/GetPlanFileUri.ts'

/**
Opens a plan file of Claude in the editor, like a click on the "Claude's plan"
row of the Claude Code VS Code extension. Returns the message of the problem
that stopped it, such as a missing file, or an empty string when the file
opened.
*/
export const openPlanFile = async (path: string): Promise<string> => {
  const [workspaceFolder, workspaceFolderUri] = await Promise.all([getWorkspaceFolder(), getWorkspaceUri()])
  const uri = getPlanFileUri(path, workspaceFolder, workspaceFolderUri)
  if (!uri) {
    return 'Open a folder to open the plan.'
  }
  if (!(await exists(uri))) {
    return `${path} does not exist.`
  }
  await openUri(uri)
  return ''
}
