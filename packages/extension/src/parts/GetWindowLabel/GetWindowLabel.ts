import {
  minutesPerWeek,
  minutesPerDay,
  minutesPerHour,
} from '../RateLimitDisplay/RateLimitDisplay.ts'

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
