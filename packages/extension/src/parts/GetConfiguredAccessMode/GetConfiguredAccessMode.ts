import type { AccessModeId } from '../AccessModes/AccessModes.ts'
import type { CodexSettings } from '../CodexTypes/CodexTypes.ts'
import { autoReviewers, askPolicies } from '../AccessModes/AccessModes.ts'

/**
The access mode that matches the Codex configuration, or an empty string
when the configuration matches none of the modes, for example a read-only
sandbox.
*/
export const getConfiguredAccessMode = (
  settings: CodexSettings | undefined,
): AccessModeId | '' => {
  if (!settings) {
    return ''
  }
  const { approvalPolicy, approvalsReviewer, sandboxMode } = settings
  if (sandboxMode === 'danger-full-access') {
    return 'full'
  }
  if (sandboxMode !== 'workspace-write') {
    return ''
  }
  if (approvalsReviewer && autoReviewers.has(approvalsReviewer)) {
    return 'auto'
  }
  if (!approvalPolicy || askPolicies.has(approvalPolicy)) {
    return 'ask'
  }
  return ''
}
