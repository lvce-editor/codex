import { getCalendarDays } from '../GetCalendarDays/GetCalendarDays.ts'
import { minuteMs } from '../RecentChats/RecentChats.ts'

/**
Formats the time of a chat like the recent chats menu of the Codex VS Code
extension: "just now", "5m", "3h", "2d", "1w", "4mo", "1y". Days are counted
in calendar days, like there.
*/
export const formatRelativeTime = (
  timestampSeconds: number,
  nowMs: number,
): string => {
  if (!timestampSeconds) {
    return ''
  }
  const timeMs = timestampSeconds * 1000
  if (nowMs - timeMs < minuteMs) {
    return 'just now'
  }
  const minutes = Math.max(1, Math.floor((nowMs - timeMs) / minuteMs))
  if (minutes < 60) {
    return `${minutes}m`
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours}h`
  }
  const days = getCalendarDays(timeMs, nowMs)
  if (days < 7) {
    return `${days}d`
  }
  if (days < 30) {
    return `${Math.floor(days / 7)}w`
  }
  if (days < 365) {
    return `${Math.floor(days / 30)}mo`
  }
  return `${Math.floor(days / 365)}y`
}
