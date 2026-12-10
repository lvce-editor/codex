import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import { getPlanName } from '../GetPlanName/GetPlanName.ts'
import { apiKeyRegex } from '../Notices/Notices.ts'

/**
A short description of how Claude Code is logged in, such as "Claude Pro".
*/
export const getAccountLabel = (account: Readonly<AccountStatus>): string => {
  if (!account.loggedIn) {
    return ''
  }
  if (account.authMethod === 'claude.ai') {
    return account.subscriptionType
      ? `Claude ${getPlanName(account.subscriptionType)}`
      : 'Claude account'
  }
  if (apiKeyRegex.test(account.authMethod)) {
    return 'API key'
  }
  return account.authMethod === 'none' ? '' : account.authMethod
}
