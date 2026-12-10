import { minuteMs, hourMs, dayMs } from '../ChatHistory/ChatHistory.ts'

/**
Formats when a chat was last used: "just now", "5m", "3h", "2d", "1w",
"4mo", "1y".
*/
export const formatRelativeTime = (timeMs: number, nowMs: number): string => {
  if (!timeMs) {
    return ''
  }
  const elapsed = Math.max(0, nowMs - timeMs)
  if (elapsed < minuteMs) {
    return 'just now'
  }
  if (elapsed < hourMs) {
    return `${Math.floor(elapsed / minuteMs)}m`
  }
  if (elapsed < dayMs) {
    return `${Math.floor(elapsed / hourMs)}h`
  }
  const days = Math.floor(elapsed / dayMs)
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
