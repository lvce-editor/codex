import { expect, test } from '@jest/globals'
import { formatResetTime } from '../src/parts/FormatResetTime/FormatResetTime.ts'
import { getProgressBar } from '../src/parts/GetProgressBar/GetProgressBar.ts'
import { getRateLimitRows } from '../src/parts/GetRateLimitRows/GetRateLimitRows.ts'
import { getRemainingPercent } from '../src/parts/GetRemainingPercent/GetRemainingPercent.ts'
import { getWindowLabel } from '../src/parts/GetWindowLabel/GetWindowLabel.ts'

test('labels rate limit windows by duration', () => {
  expect(getWindowLabel(300)).toBe('5h limit:')
  expect(getWindowLabel(1440)).toBe('1d limit:')
  expect(getWindowLabel(10_080)).toBe('Weekly limit:')
  expect(getWindowLabel(45)).toBe('45m limit:')
  expect(getWindowLabel(null)).toBe('Usage limit:')
})

test('clamps the remaining percentage', () => {
  expect(getRemainingPercent(16)).toBe(84)
  expect(getRemainingPercent(120)).toBe(0)
  expect(getRemainingPercent(-5)).toBe(100)
})

test('renders a fixed width block bar', () => {
  expect(getProgressBar(100)).toBe('█'.repeat(20))
  expect(getProgressBar(0)).toBe('░'.repeat(20))
  expect(getProgressBar(50)).toBe(`${'█'.repeat(10)}${'░'.repeat(10)}`)
})

const sameDayRegex = /^resets \d{1,2}:\d{2}\s?[AP]M$/
const otherDayRegex = /^resets \d{1,2}:\d{2}\s?[AP]M on [A-Z][a-z]{2} \d{1,2}$/

test('formats reset times', () => {
  const resetsAt = Date.UTC(2026, 0, 2, 12, 36) / 1000
  expect(formatResetTime(null)).toBe('')
  expect(formatResetTime(resetsAt, resetsAt * 1000)).toMatch(sameDayRegex)
  expect(formatResetTime(resetsAt, resetsAt * 1000 + 3 * 86_400_000)).toMatch(
    otherDayRegex,
  )
})

test('creates rows for available windows only', () => {
  const rows = getRateLimitRows({
    limitName: null,
    primary: { resetsAt: null, usedPercent: 16, windowDurationMins: 300 },
    secondary: { resetsAt: null, usedPercent: 60, windowDurationMins: 10_080 },
  })
  expect(rows).toEqual([
    {
      bar: `${'█'.repeat(17)}${'░'.repeat(3)}`,
      label: '5h limit:',
      remaining: '84% left',
      reset: '',
    },
    {
      bar: `${'█'.repeat(8)}${'░'.repeat(12)}`,
      label: 'Weekly limit:',
      remaining: '40% left',
      reset: '',
    },
  ])
})
