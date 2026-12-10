import type { RateLimitWindow } from '../CodexTypes/CodexTypes.ts'
import type { RateLimitRow } from '../RateLimitDisplay/RateLimitDisplay.ts'
import { formatResetTime } from '../FormatResetTime/FormatResetTime.ts'
import { getProgressBar } from '../GetProgressBar/GetProgressBar.ts'
import { getRemainingPercent } from '../GetRemainingPercent/GetRemainingPercent.ts'
import { getWindowLabel } from '../GetWindowLabel/GetWindowLabel.ts'

export const toRow = (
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
