/**
For example "Thu, Dec 10" in English.
*/
export const formatDateLabel = (time: number, locale?: string): string =>
  new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  }).format(time)
