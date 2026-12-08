import type { RateLimits, RateLimitWindow } from '../CodexTypes/CodexTypes.ts'

export interface RateLimitRow {
  readonly bar: string
  readonly label: string
  readonly remaining: string
  readonly reset: string
}

export const barWidth = 20

const minutesPerHour = 60
const minutesPerDay = 24 * minutesPerHour
const minutesPerWeek = 7 * minutesPerDay

export const getWindowLabel = (minutes: number | null): string => {
  if (!minutes || minutes <= 0) {
    return 'Usage limit:'
  }
  if (minutes % minutesPerWeek === 0) {
    const weeks = minutes / minutesPerWeek
    return weeks === 1 ? 'Weekly limit:' : `${weeks}w limit:`
  }
  if (minutes % minutesPerDay === 0) {
    return `${minutes / minutesPerDay}d limit:`
  }
  if (minutes % minutesPerHour === 0) {
    return `${minutes / minutesPerHour}h limit:`
  }
  return `${minutes}m limit:`
}

export const getRemainingPercent = (usedPercent: number): number =>
  Math.min(100, Math.max(0, Math.round(100 - usedPercent)))

export const getProgressBar = (remainingPercent: number): string => {
  const filled = Math.round((remainingPercent / 100) * barWidth)
  return '█'.repeat(filled) + '░'.repeat(barWidth - filled)
}

export const formatResetTime = (
  resetsAt: number | null,
  now: number = Date.now(),
): string => {
  if (!resetsAt) {
    return ''
  }
  const date = new Date(resetsAt * 1000)
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  const sameDay = new Date(now).toDateString() === date.toDateString()
  if (sameDay) {
    return `resets ${time}`
  }
  const day = date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  })
  return `resets ${time} on ${day}`
}

const toRow = (
  window: Readonly<RateLimitWindow>,
  now: number,
): RateLimitRow => {
  const remaining = getRemainingPercent(window.usedPercent)
  const reset = formatResetTime(window.resetsAt, now)
  return {
    bar: getProgressBar(remaining),
    label: getWindowLabel(window.windowDurationMins),
    remaining: `${remaining}% left`,
    reset: reset ? `(${reset})` : '',
  }
}

export const getRateLimitRows = (
  rateLimits: Readonly<RateLimits>,
  now: number = Date.now(),
): readonly RateLimitRow[] =>
  [rateLimits.primary, rateLimits.secondary]
    .filter((window): window is RateLimitWindow => Boolean(window))
    .map((window) => toRow(window, now))
