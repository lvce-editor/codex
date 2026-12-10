import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'

export const getUpgradeSentence = (
  account: Readonly<AccountStatus> | null,
): string => {
  if (account?.authMethod !== 'claude.ai') {
    return ''
  }
  if (account.subscriptionType === 'pro') {
    return ' Upgrade to Max for higher limits.'
  }
  if (account.subscriptionType === 'free') {
    return ' Upgrade to Pro or Max to use Claude Code.'
  }
  return ''
}
