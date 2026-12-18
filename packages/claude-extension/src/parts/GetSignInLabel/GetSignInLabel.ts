import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import { apiKeyRegex } from '../Notices/Notices.ts'

/**
How Claude Code is signed in, for the Account & Usage panel.
*/
export const getSignInLabel = (account: Readonly<AccountStatus>): string => {
  if (!account.loggedIn || account.authMethod === 'none' || !account.authMethod) {
    return 'Not signed in'
  }
  if (account.authMethod === 'claude.ai') {
    return 'Claude AI'
  }
  if (apiKeyRegex.test(account.authMethod)) {
    return 'API key'
  }
  return account.authMethod
}
