import type { ToolBlock, ToolStatus } from '../ClaudeTypes/ClaudeTypes.ts'

export type ToolBadgeKind = 'cancelled' | 'denied' | 'exitCode' | 'failed'

export interface ToolBadge {
  readonly kind: ToolBadgeKind
  readonly label: string
}

/**
The badge that shows next to the tool name. A tool that was cancelled shows
Cancelled. A denied permission and a Bash exit code show their own badge, and
any other failure shows Failed. A successful tool has no badge.
*/
export const getToolBadge = (block: Readonly<ToolBlock>, status: ToolStatus): ToolBadge | undefined => {
  if (status === 'cancelled') {
    return { kind: 'cancelled', label: 'Cancelled' }
  }
  if (block.failure?.kind === 'denied') {
    return { kind: 'denied', label: 'Denied' }
  }
  if (block.failure?.kind === 'exitCode') {
    return { kind: 'exitCode', label: `Exit code ${block.failure.exitCode}` }
  }
  if (status === 'error') {
    return { kind: 'failed', label: 'Failed' }
  }
  return undefined
}
