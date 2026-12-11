import type { Notice } from '../Notices/Notices.ts'
import { getRemoteUnavailableNotice } from '../GetRemoteUnavailableNotice/GetRemoteUnavailableNotice.ts'
import { getUnsupportedWorkspaceNotice } from '../GetUnsupportedWorkspaceNotice/GetUnsupportedWorkspaceNotice.ts'
import { getWorkspaceKind } from '../GetWorkspaceKind/GetWorkspaceKind.ts'
import { getWorkspaceScheme } from '../GetWorkspaceScheme/GetWorkspaceScheme.ts'
import { retry, nodeUnavailableCode } from '../Notices/Notices.ts'

/**
The notice for a node process that could not start. It depends on the
workspace, because the process runs where the workspace files are.
*/
export const getUnavailableNotice = (
  reason: string,
  workspaceUri = '',
): Notice | undefined => {
  if (!reason) {
    return undefined
  }
  const kind = getWorkspaceKind(workspaceUri)
  if (kind === 'unsupported') {
    return getUnsupportedWorkspaceNotice(getWorkspaceScheme(workspaceUri))
  }
  if (kind === 'remote') {
    return getRemoteUnavailableNotice(reason, workspaceUri)
  }
  return {
    action: retry,
    code: nodeUnavailableCode,
    detail: reason,
    id: 'unavailable',
    kind: 'error',
    message:
      'Claude Code runs the claude CLI through Node.js, which is not available here.',
    steps: [
      'Open this folder in the Lvce Editor desktop app.',
      'Or start Lvce Editor as a server and open it in the browser.',
    ],
    title: 'Claude Code is not available',
  }
}
