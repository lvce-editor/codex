import type { ExplorerContext, ExplorerContextMenuEntry } from '@lvce-editor/api'
import { getAttachmentPath } from '../GetAttachmentPath/GetAttachmentPath.ts'

export const addToClaudeCommandId = 'claude.addToChat'

export const addToClaudeLabel = 'Add to Claude'

/**
The entries of Claude Code in the context menu of the Explorer: Add to Claude
for files and folders in the workspace folder, like in the Claude Code VS Code
extension.
*/
export const getExplorerMenuEntries = (context: Readonly<ExplorerContext>, workspaceFolder: string): readonly ExplorerContextMenuEntry[] =>
  getAttachmentPath(context.uri, context.isDirectory, workspaceFolder)
    ? [{ command: addToClaudeCommandId, id: 'addToClaude', label: addToClaudeLabel }]
    : []
