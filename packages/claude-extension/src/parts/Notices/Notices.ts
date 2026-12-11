export type NoticeKind = 'error' | 'info' | 'warning'

export interface NoticeAction {
  readonly label: string
  readonly name: string
}

export interface Notice {
  readonly action?: NoticeAction
  /**
  A stable error code, for example to search for or to mention in a bug report.
  */
  readonly code?: string
  /**
  The technical reason, for example the error of the node process. Shown apart
  from the message, so that the message stays short and readable.
  */
  readonly detail?: string
  readonly id: string
  readonly kind: NoticeKind
  readonly message: string
  /**
  What the user can do about it, shown as a list.
  */
  readonly steps?: readonly string[]
  readonly title: string
}

export const retry: NoticeAction = { label: 'Retry', name: 'refreshAccount' }

export const planNames: Readonly<Record<string, string>> = {
  enterprise: 'Enterprise',
  free: 'Free',
  max: 'Max',
  pro: 'Pro',
  team: 'Team',
}

export const apiKeyRegex = /api|key/i

export const notLoggedInMessage =
  'Run "claude auth login" in a terminal to log in with your Claude account or an API key, then click Retry.'

export const nodeUnavailableCode = 'CLAUDE_NODE_UNAVAILABLE'

export const remoteUnavailableCode = 'CLAUDE_REMOTE_UNAVAILABLE'

export const limitNames: Readonly<Record<string, string>> = {
  five_hour: '5-hour limit',
  overage: 'extra usage limit',
  seven_day: 'weekly limit',
  seven_day_opus: 'weekly Opus limit',
  seven_day_sonnet: 'weekly Sonnet limit',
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
