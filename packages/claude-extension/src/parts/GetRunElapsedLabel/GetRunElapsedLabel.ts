import { formatDuration } from '../FormatDuration/FormatDuration.ts'
import { isValidTime } from '../IsValidTime/IsValidTime.ts'

// The first seconds of a turn show no elapsed time, so that short turns
// only show their spinner and label.
const minimumElapsedMs = 2000

/**
The elapsed time of a running turn, such as "9s" or "2m 5s". It is empty
during the first two seconds and when the start time is unknown.
*/
export const getRunElapsedLabel = (startedAt: number | undefined, now: number): string => {
  if (!isValidTime(startedAt)) {
    return ''
  }
  const elapsed = now - startedAt
  return elapsed < minimumElapsedMs ? '' : formatDuration(elapsed)
}
