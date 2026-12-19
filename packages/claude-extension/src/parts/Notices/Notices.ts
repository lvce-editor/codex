import type { SignInState } from '../ClaudeTypes/ClaudeTypes.ts'

export type NoticeKind = 'error' | 'info' | 'warning'

export interface NoticeAction {
  readonly label: string
  readonly name: string
  /**
  Whether the action is the main one of the notice, shown as a filled button.
  */
  readonly primary?: boolean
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
  /**
  A link after the buttons, for example to documentation.
  */
  readonly link?: NoticeAction
  readonly message: string
  /**
  More buttons after the action.
  */
  readonly secondaryActions?: readonly NoticeAction[]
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
  'Sign in with your Claude subscription or an Anthropic Console account. Sign in runs "claude auth login" in a terminal and refreshes the account once it is done.'

export const signingInMessage = 'Finish signing in in the terminal. The account refreshes once "claude auth login" is done.'

export const signInFailedMessage = 'Could not sign in to Claude Code. Try again, or run "claude auth login" in a terminal and click Retry.'

export const signInRequiredMessage = 'Sign in to Claude Code before sending a prompt. Click Sign in above, or run "claude auth login" in a terminal.'

export const idleSignIn: SignInState = { error: '', status: 'idle' }

export const signIn: NoticeAction = { label: 'Sign in', name: 'signIn', primary: true }

export const signInConsole: NoticeAction = { label: 'Anthropic Console', name: 'signInConsole' }

export const providerDocs: NoticeAction = { label: 'Bedrock, Foundry or Vertex setup guide', name: 'openProviderDocs' }

export const providerDocsUrl = 'https://code.claude.com/docs/en/third-party-integrations'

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
