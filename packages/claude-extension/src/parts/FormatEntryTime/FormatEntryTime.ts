import { isValidTime } from '../IsValidTime/IsValidTime.ts'

/**
The time that a prompt was sent, for example "3:38 PM" in English. Returns an
empty string when the time is missing or invalid, so no "Invalid Date" is
shown, and never the current time in its place.
*/
export const formatEntryTime = (time: number | undefined, locale?: string): string => {
  if (!isValidTime(time)) {
    return ''
  }
  const date = new Date(time)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}
