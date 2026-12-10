import type { DatedEntry } from '../DateSeparator/DateSeparator.ts'
import { formatDateLabel } from '../FormatDateLabel/FormatDateLabel.ts'
import { getDayKey } from '../GetDayKey/GetDayKey.ts'
import { isValidTime } from '../IsValidTime/IsValidTime.ts'

/**
The date label to show above each entry, or an empty string when the entry
was sent on the same local day as the entry before it or has no time.
*/
export const getDateSeparatorLabels = (
  entries: readonly DatedEntry[],
  locale?: string,
): readonly string[] => {
  let previousDay = ''
  return entries.map((entry) => {
    if (!isValidTime(entry.createdAt)) {
      return ''
    }
    const day = getDayKey(entry.createdAt)
    if (day === previousDay) {
      return ''
    }
    previousDay = day
    return formatDateLabel(entry.createdAt, locale)
  })
}
