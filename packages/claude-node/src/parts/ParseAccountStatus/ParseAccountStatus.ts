import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import { getStringField } from '../GetStringField/GetStringField.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'

/**
Reads the output of `claude auth status --json`.
*/
export const parseAccountStatus = (stdout: string): AccountStatus => {
  let parsed: unknown
  try {
    parsed = JSON.parse(stdout)
  } catch {
    parsed = undefined
  }
  if (!isRecord(parsed) || typeof parsed.loggedIn !== 'boolean') {
    return {
      authMethod: '',
      error: 'Could not read the login status from "claude auth status".',
      installed: true,
      loggedIn: false,
      subscriptionType: '',
    }
  }
  return {
    authMethod: getStringField(parsed, 'authMethod'),
    error: '',
    installed: true,
    loggedIn: parsed.loggedIn,
    subscriptionType: getStringField(parsed, 'subscriptionType'),
  }
}
