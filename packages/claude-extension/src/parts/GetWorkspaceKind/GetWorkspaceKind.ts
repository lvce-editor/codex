import type { WorkspaceKind } from '../Workspace/Workspace.ts'
import { getWorkspaceScheme } from '../GetWorkspaceScheme/GetWorkspaceScheme.ts'
import { virtualSchemes } from '../Workspace/Workspace.ts'

export const getWorkspaceKind = (uri: string): WorkspaceKind => {
  const scheme = getWorkspaceScheme(uri)
  if (!scheme || scheme === 'file') {
    return 'local'
  }
  if (virtualSchemes.has(scheme)) {
    return 'unsupported'
  }
  return 'remote'
}
