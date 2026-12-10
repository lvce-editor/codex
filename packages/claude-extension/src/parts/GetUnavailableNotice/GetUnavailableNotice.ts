import type { Notice } from '../Notices/Notices.ts'
import { retry } from '../Notices/Notices.ts'

export const getUnavailableNotice = (reason: string): Notice | undefined => {
  if (!reason) {
    return undefined
  }
  return {
    action: retry,
    id: 'unavailable',
    kind: 'error',
    message: `Claude Code runs the claude CLI through Node.js, which is not available here. Use the Lvce Editor desktop app or a server. (${reason})`,
    title: 'Claude Code is not available',
  }
}
