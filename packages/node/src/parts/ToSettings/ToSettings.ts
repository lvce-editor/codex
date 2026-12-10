import type { CodexSettings } from '../AppServerTypes/AppServerTypes.ts'
import { asNullableString } from '../AsNullableString/AsNullableString.ts'
import { getApprovalPolicy } from '../GetApprovalPolicy/GetApprovalPolicy.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'

export const toSettings = (response: unknown): CodexSettings => {
  const config = isRecord(response) ? response.config : undefined
  if (!isRecord(config)) {
    return {
      approvalPolicy: null,
      approvalsReviewer: null,
      model: null,
      reasoningEffort: null,
      sandboxMode: null,
    }
  }
  return {
    approvalPolicy: getApprovalPolicy(config.approval_policy),
    approvalsReviewer: asNullableString(config.approvals_reviewer),
    model: asNullableString(config.model),
    reasoningEffort: asNullableString(config.model_reasoning_effort),
    sandboxMode: asNullableString(config.sandbox_mode),
  }
}
