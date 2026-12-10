import type { MockThreadSettings } from '../MockCodexTypes/MockCodexTypes.ts'
import { asOptionalString } from '../AsOptionalString/AsOptionalString.ts'

export const getThreadSettings = (
  params: Readonly<Record<string, unknown>>,
): MockThreadSettings => {
  const approvalPolicy = asOptionalString(params.approvalPolicy)
  const approvalsReviewer = asOptionalString(params.approvalsReviewer)
  const sandbox = asOptionalString(params.sandbox)
  return {
    ...(approvalPolicy && { approvalPolicy }),
    ...(approvalsReviewer && { approvalsReviewer }),
    ...(sandbox && { sandbox }),
  }
}
