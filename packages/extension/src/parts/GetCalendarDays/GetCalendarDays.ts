import { dayMs } from '../RecentChats/RecentChats.ts'
import { startOfDay } from '../StartOfDay/StartOfDay.ts'

export const getCalendarDays = (timeMs: number, nowMs: number): number => {
  const difference = startOfDay(nowMs) - startOfDay(timeMs)
  return Math.max(1, Math.round(difference / dayMs))
}
