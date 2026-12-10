/**
Like the Claude Code VS Code extension, the transcript shows the date, for
example "Thu, Dec 10", between wavy lines above the first prompt of each day.
*/

export interface DatedEntry {
  /**
  When the prompt was sent, in milliseconds. Missing from entries saved before
  the date separator.
  */
  readonly createdAt?: number
}

const isValidTime = (time: number | undefined): time is number =>
  typeof time === 'number' && Number.isFinite(time) && time > 0

const getDayKey = (time: number): string => {
  const date = new Date(time)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

/**
For example "Thu, Dec 10" in English.
*/
export const formatDateLabel = (time: number, locale?: string): string =>
  new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  }).format(time)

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
