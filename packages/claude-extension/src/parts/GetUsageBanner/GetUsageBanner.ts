import type { AccountStatus, ClaudeEntry, RateLimitInfo } from '../ClaudeTypes/ClaudeTypes.ts'
import type { NoticeAction } from '../Notices/Notices.ts'
import { formatResetTime } from '../FormatResetTime/FormatResetTime.ts'
import { getLimitName } from '../GetLimitName/GetLimitName.ts'
import { getUpgradeAction } from '../GetUpgradeAction/GetUpgradeAction.ts'
import { getUsageWarning } from '../GetUsageWarning/GetUsageWarning.ts'

export type UsageBannerKind = 'limit' | 'warning'

/**
The banner above the composer about the plan usage, like the Claude Code VS
Code extension: a warning while a limit is close, and the limit once a
prompt failed because of it.
*/
export interface UsageBanner {
  /**
  The links after the message, in order.
  */
  readonly actions: readonly NoticeAction[]
  /**
  Dismissing the banner hides only this key, see getUsageWarning.
  */
  readonly key: string
  readonly kind: UsageBannerKind
  /**
  For example "You've hit your 5-hour limit · resets Dec 18, 5:34 PM".
  */
  readonly message: string
}

const viewUsageAction: NoticeAction = { label: 'View usage', name: 'showUsage' }

const getResetSuffix = (resetTime: string): string => (resetTime ? ` · resets ${resetTime}` : '')

const getLimitBanner = (entry: Readonly<ClaudeEntry>, account: Readonly<AccountStatus> | null): UsageBanner => {
  const name = getLimitName(entry.rateLimit?.rateLimitType || '')
  const upgrade = getUpgradeAction(account)
  return {
    actions: upgrade ? [upgrade, viewUsageAction] : [viewUsageAction],
    // A later prompt that hits the limit again shows the banner again.
    key: `limit:${entry.id}`,
    kind: 'limit',
    message: `You've hit your ${name}${getResetSuffix(formatResetTime(entry.rateLimit?.resetsAt || 0))}`,
  }
}

export const getUsageBanner = (
  entries: readonly ClaudeEntry[],
  rateLimit: Readonly<RateLimitInfo> | null,
  account: Readonly<AccountStatus> | null,
): UsageBanner | undefined => {
  // The limit stays visible until the next prompt, which either works again
  // or fails with its own error.
  const last = entries.at(-1)
  if (last?.errorKind === 'usageLimit' && last.status !== 'running') {
    return getLimitBanner(last, account)
  }
  const warning = getUsageWarning(rateLimit)
  if (!warning) {
    return undefined
  }
  return {
    actions: [
      { label: 'Get more usage', name: 'openUpgradePage' },
      { label: 'View usage', name: 'openUsagePage' },
    ],
    key: warning.key,
    kind: 'warning',
    message: `${warning.message}${getResetSuffix(warning.resetTime)}`,
  }
}
