import type {
  AccountStatus,
  ClaudeEntry,
  RateLimitInfo,
} from '../ClaudeTypes/ClaudeTypes.ts'

export type NoticeKind = 'error' | 'info' | 'warning'

export interface NoticeAction {
  readonly label: string
  readonly name: string
}

export interface Notice {
  readonly action?: NoticeAction
  readonly id: string
  readonly kind: NoticeKind
  readonly message: string
  readonly title: string
}

const retry: NoticeAction = { label: 'Retry', name: 'refreshAccount' }

const planNames: Readonly<Record<string, string>> = {
  enterprise: 'Enterprise',
  free: 'Free',
  max: 'Max',
  pro: 'Pro',
  team: 'Team',
}

const apiKeyRegex = /api|key/i

const getPlanName = (subscriptionType: string): string =>
  planNames[subscriptionType] ||
  subscriptionType.charAt(0).toUpperCase() + subscriptionType.slice(1)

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

export const notLoggedInMessage =
  'Run "claude auth login" in a terminal to log in with your Claude account or an API key, then click Retry.'

export const getUnavailableNotice = (reason: string): Notice | undefined => {
  if (!reason) {
    return undefined
  }
  return {
    action: retry,
    id: 'unavailable',
    kind: 'error',
    message: `Claude Code runs the claude CLI through Node.js, which is not available here. Use the Lvce Editor desktop app or a server. (${reason})`,
    title: 'Claude Code is not available',
  }
}

export const getAccountNotice = (
  account: Readonly<AccountStatus> | null,
): Notice | undefined => {
  if (!account) {
    return undefined
  }
  if (!account.installed) {
    return {
      action: retry,
      id: 'notInstalled',
      kind: 'error',
      message: account.error,
      title: 'Claude Code CLI not found',
    }
  }
  if (!account.loggedIn) {
    return {
      action: retry,
      id: 'notLoggedIn',
      kind: 'warning',
      message: account.error || notLoggedInMessage,
      title: 'Not logged in',
    }
  }
  if (account.subscriptionType === 'free') {
    return {
      id: 'freePlan',
      kind: 'warning',
      message:
        'The Claude Free plan does not include Claude Code. Upgrade to Pro or Max, or log in with an Anthropic API key.',
      title: 'Claude Free plan',
    }
  }
  return undefined
}

const limitNames: Readonly<Record<string, string>> = {
  five_hour: '5-hour limit',
  overage: 'extra usage limit',
  seven_day: 'weekly limit',
  seven_day_opus: 'weekly Opus limit',
  seven_day_sonnet: 'weekly Sonnet limit',
}

const getLimitName = (rateLimitType: string): string =>
  limitNames[rateLimitType] || 'usage limit'

export const formatResetTime = (resetsAt: number): string => {
  if (!resetsAt) {
    return ''
  }
  return new Date(resetsAt * 1000).toLocaleString(undefined, {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
  })
}

const getResetSentence = (rateLimit: Readonly<RateLimitInfo>): string => {
  const time = formatResetTime(rateLimit.resetsAt)
  return time ? ` It resets ${time}.` : ''
}

const getUpgradeSentence = (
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

export const getUsageLimitMessage = (
  rateLimit: Readonly<RateLimitInfo> | null,
  account: Readonly<AccountStatus> | null,
): string => {
  const name = getLimitName(rateLimit?.rateLimitType || '')
  const reset = rateLimit ? getResetSentence(rateLimit) : ''
  return `You've hit your ${name}.${reset}${getUpgradeSentence(account)}`
}

/**
The warning strip above the prompt, shown while a limit is close but not hit.
*/
export interface UsageWarning {
  /**
  Identifies one limit window. Dismissing a warning hides only this key, so a
  different limit or a later reset window shows the strip again.
  */
  readonly key: string
  /**
  For example "You've used 77% of your weekly limit".
  */
  readonly message: string
  /**
  Formatted reset time, or an empty string when the CLI did not report one.
  */
  readonly resetTime: string
}

export const upgradeUrl = 'https://claude.ai/upgrade'
export const usageUrl = 'https://claude.ai/settings/usage'

export const getUsageWarning = (
  rateLimit: Readonly<RateLimitInfo> | null,
): UsageWarning | undefined => {
  if (rateLimit?.status !== 'allowed_warning') {
    return undefined
  }
  const name = getLimitName(rateLimit.rateLimitType)
  const message =
    rateLimit.utilization >= 0
      ? `You've used ${Math.round(rateLimit.utilization)}% of your ${name}`
      : `You're close to your ${name}`
  return {
    key: `${rateLimit.rateLimitType}:${rateLimit.resetsAt}`,
    message,
    resetTime: formatResetTime(rateLimit.resetsAt),
  }
}

/**
The actionable message shown for a failed prompt.
*/
export const getEntryErrorMessage = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
): string => {
  if (entry.errorKind === 'usageLimit') {
    return getUsageLimitMessage(entry.rateLimit, account)
  }
  return entry.error
}
