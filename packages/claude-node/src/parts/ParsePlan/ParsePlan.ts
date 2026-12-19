import type { PendingPlan } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'

/**
The plan of a can_use_tool request of the ExitPlanMode tool. The Claude CLI
sends the plan as Markdown in the `plan` input, and where it saved it in
`planFilePath`.
*/
export const parsePlan = (input: JsonRecord, requestId: string, toolUseId: string): PendingPlan => ({
  plan: getString(input, 'plan'),
  planFilePath: getString(input, 'planFilePath'),
  requestId,
  toolUseId,
})
