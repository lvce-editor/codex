import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import type { NoticeAction } from '../Notices/Notices.ts'

/**
The upgrade link of the usage limit banner. Only Claude subscriptions that a
higher plan can raise get one: Pro can upgrade to Max and Free to a paid plan.
Max, Team, Enterprise and API key logins have no upgrade.
*/
export const getUpgradeAction = (account: Readonly<AccountStatus> | null): NoticeAction | undefined => {
  if (account?.authMethod !== 'claude.ai') {
    return undefined
  }
  if (account.subscriptionType === 'pro') {
    return { label: 'Upgrade to Max', name: 'openUpgradePage' }
  }
  if (account.subscriptionType === 'free') {
    return { label: 'Upgrade', name: 'openUpgradePage' }
  }
  return undefined
}
