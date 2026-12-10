import { barWidth } from '../RateLimitDisplay/RateLimitDisplay.ts'

export const getProgressBar = (remainingPercent: number): string => {
  const filled = Math.round((remainingPercent / 100) * barWidth)
  return '█'.repeat(filled) + '░'.repeat(barWidth - filled)
}
