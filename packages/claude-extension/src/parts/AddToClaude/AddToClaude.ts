import { executeCommand, getWorkspaceFolder } from '@lvce-editor/api'
import { carryAttachments, takeCarriedAttachments } from '../CarriedAttachments/CarriedAttachments.ts'
import { viewId } from '../ClaudeView/ClaudeView.ts'
import { isExplorerDirectory } from '../ExplorerResources/ExplorerResources.ts'
import { getActiveEditorUri } from '../GetActiveEditorUri/GetActiveEditorUri.ts'
import { getActiveInstance } from '../GetActiveInstance/GetActiveInstance.ts'
import { getAttachmentPath } from '../GetAttachmentPath/GetAttachmentPath.ts'

/**
Adds a file or folder, such as from the context menu of the Explorer, as an
attachment to the prompt of the Claude view and shows the view, like Add to
Claude in the Claude Code VS Code extension. Without a uri, such as from the
command palette, it adds the file of the active editor. Does nothing for files
and folders outside of the workspace folder.
*/
export const addToClaude = async (uri?: unknown): Promise<void> => {
  const resource = typeof uri === 'string' && uri ? uri : await getActiveEditorUri()
  if (!resource) {
    return
  }
  const path = getAttachmentPath(resource, isExplorerDirectory(resource), await getWorkspaceFolder())
  if (!path) {
    return
  }
  // The files attached before the Explorer replaced the Claude view.
  const carried = takeCarriedAttachments()
  await executeCommand('SideBar.show', viewId, false)
  const instance = getActiveInstance()
  if (!instance) {
    carryAttachments(carried)
    return
  }
  instance.addAttachments([...carried, path])
}
