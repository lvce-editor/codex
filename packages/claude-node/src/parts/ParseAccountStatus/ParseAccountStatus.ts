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
      email: '',
      error: 'Could not read the login status from "claude auth status".',
      installed: true,
      loggedIn: false,
      organization: '',
      subscriptionType: '',
    }
  }
  return {
    authMethod: getStringField(parsed, 'authMethod'),
    email: getStringField(parsed, 'email'),
    error: '',
    installed: true,
    loggedIn: parsed.loggedIn,
    organization: getStringField(parsed, 'orgName'),
    subscriptionType: getStringField(parsed, 'subscriptionType'),
  }
}
