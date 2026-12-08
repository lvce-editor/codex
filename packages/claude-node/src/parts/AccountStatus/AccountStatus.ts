import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'

type JsonRecord = Readonly<Record<string, unknown>>

const isRecord = (value: unknown): value is JsonRecord =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const getStringField = (record: JsonRecord, key: string): string => {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}

export const getNotInstalledMessage = (executable: string): string =>
  `Could not find the Claude CLI at "${executable}". Install Claude Code or set the claude.path setting.`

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
