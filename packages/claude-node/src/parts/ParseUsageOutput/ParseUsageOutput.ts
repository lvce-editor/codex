import type { UsageReport } from '../ClaudeTypes/ClaudeTypes.ts'
import { getStringField } from '../GetStringField/GetStringField.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'
import { parseUsageText } from '../ParseUsageText/ParseUsageText.ts'

export const getUsageErrorReport = (error: string): UsageReport => ({
  error,
  limits: [],
  note: '',
  periods: [],
  summary: '',
  text: '',
})

/**
Reads the output of `claude -p /usage --output-format json`, a result event
whose text is the output of the command.
*/
export const parseUsageOutput = (stdout: string): UsageReport => {
  let parsed: unknown
  try {
    parsed = JSON.parse(stdout)
  } catch {
    parsed = undefined
  }
  if (!isRecord(parsed)) {
    return getUsageErrorReport('Could not read the plan usage from "claude /usage".')
  }
  const text = getStringField(parsed, 'result').trim()
  if (parsed.is_error === true) {
    return getUsageErrorReport(text || 'The Claude CLI could not read the plan usage.')
  }
  if (!text) {
    return getUsageErrorReport('The Claude CLI did not report any plan usage.')
  }
  return parseUsageText(text)
}
