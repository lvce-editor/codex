import type { UsageReport } from '../ClaudeTypes/ClaudeTypes.ts'

// The Account & Usage panel of the /usage command, like the panel of the
// Claude Code VS Code extension: the login, the plan usage limits and what
// contributes to the usage.

export type UsagePeriodId = 'day' | 'week'

export interface UsagePanelState {
  // Why the usage could not be read, or an empty string.
  readonly error: string
  // Whether the usage is being read. The previous report stays visible
  // meanwhile.
  readonly loading: boolean
  // The period of "What's contributing to your limits usage?".
  readonly period: UsagePeriodId
  readonly report: UsageReport | null
  readonly visible: boolean
}

export interface UsagePeriodOption {
  readonly id: UsagePeriodId
  readonly label: string
  // The period label of the /usage command, such as "Last 24h".
  readonly match: string
}

export const usagePeriodOptions: readonly UsagePeriodOption[] = [
  { id: 'day', label: 'Day', match: '24h' },
  { id: 'week', label: 'Week', match: '7d' },
]

export const closedUsagePanel: UsagePanelState = {
  error: '',
  loading: false,
  period: 'day',
  report: null,
  visible: false,
}

export const usagePanelTitle = 'Account & Usage'

export const usagePanelContextKey = 'claude.usagePanelFocus'

export const usagePanelFocusSelector = '.ClaudeUsagePanel'
