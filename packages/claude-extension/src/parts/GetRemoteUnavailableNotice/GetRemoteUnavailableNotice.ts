import type { Notice } from '../Notices/Notices.ts'
import { getWorkspaceHost } from '../GetWorkspaceHost/GetWorkspaceHost.ts'
import { retry, remoteUnavailableCode } from '../Notices/Notices.ts'

export const getRemoteUnavailableNotice = (
  reason: string,
  workspaceUri: string,
): Notice => {
  const host = getWorkspaceHost(workspaceUri)
  const where = host ? `the remote host ${host}` : 'the remote host'
  return {
    action: retry,
    code: remoteUnavailableCode,
    id: 'remoteUnavailable',
    kind: 'error',
    message: `In a remote workspace, Claude Code runs the claude CLI on ${where}, but it could not start there. Make sure Lvce Editor is up to date, so that its server on the remote host includes Claude Code, then click Retry. (${reason})`,
    title: 'Claude Code is not available on the remote host',
  }
}
