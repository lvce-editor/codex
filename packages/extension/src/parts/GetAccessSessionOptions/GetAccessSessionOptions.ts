import type { AccessSelection } from '../AccessModes/AccessModes.ts'
import { findAccessMode } from '../FindAccessMode/FindAccessMode.ts'

/**
The app-server settings for a new chat. They are only sent when an access mode
was chosen in the picker, otherwise the Codex configuration applies.
*/
export const getAccessSessionOptions = (
  state: Readonly<AccessSelection>,
): Readonly<{
  approvalPolicy?: string
  approvalsReviewer?: string
  sandbox?: string
}> => {
  const mode = findAccessMode(state.selectedAccess)
  if (!mode) {
    return {}
  }
  return {
    approvalPolicy: mode.approvalPolicy,
    approvalsReviewer: mode.approvalsReviewer,
    sandbox: mode.sandbox,
  }
}
