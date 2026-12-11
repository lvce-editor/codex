import type { Notice } from '../Notices/Notices.ts'
import { unsupportedWorkspaceCode } from '../Workspace/Workspace.ts'

export const getUnsupportedWorkspaceNotice = (scheme: string): Notice => ({
  code: unsupportedWorkspaceCode,
  id: 'unsupportedWorkspace',
  kind: 'error',
  message: `This workspace is a ${scheme}:// folder, which exists only inside Lvce Editor. The claude CLI needs a folder on disk.`,
  steps: ['Open a local folder.', 'Or open a Remote SSH folder.'],
  title: 'Claude Code does not support this workspace',
})
