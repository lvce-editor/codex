import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockAuthStatusOutput } from '../MockClaudeOutput/MockClaudeOutput.ts'

export const getMockAuthStatus = (data: Readonly<MockClaudeData>): MockAuthStatusOutput => {
  const account = data.account || {}
  const loggedIn = account.loggedIn ?? true
  const subscriptionType = account.subscriptionType === undefined ? 'pro' : account.subscriptionType
  const authMethod = account.authMethod ?? (loggedIn ? 'claude.ai' : 'none')
  // Matches the fields printed by `claude auth status --json`.
  const claudeAi = loggedIn && authMethod === 'claude.ai'
  const email = account.email ?? 'user@example.com'
  const status = {
    apiProvider: 'firstParty',
    authMethod,
    loggedIn,
    ...(claudeAi && email && { email, orgName: account.orgName ?? `${email}'s Organization` }),
    ...(loggedIn && subscriptionType !== null && { subscriptionType }),
  }
  return {
    exitCode: loggedIn ? 0 : 1,
    stdout: `${JSON.stringify(status)}\n`,
  }
}
