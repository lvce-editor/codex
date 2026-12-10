import { expect, test } from '@jest/globals'
import { getPromptCacheExpiresAt } from '../src/parts/GetPromptCacheExpiresAt/GetPromptCacheExpiresAt.ts'
import { getPromptCacheRefreshDelay } from '../src/parts/GetPromptCacheRefreshDelay/GetPromptCacheRefreshDelay.ts'
import { getPromptCacheStatus } from '../src/parts/GetPromptCacheStatus/GetPromptCacheStatus.ts'
import { defaultPromptCacheTtlSeconds } from '../src/parts/PromptCache/PromptCache.ts'

const now = 1_800_000_000_000
const minute = 60_000

test('computes the expiry from the age of the latest cache use', () => {
  expect(
    getPromptCacheExpiresAt(
      { ageMs: 19 * minute, ttlSeconds: 3600 },
      3600,
      now,
    ),
  ).toBe(now + 41 * minute)
})

test('uses the default lifetime when the CLI did not report one', () => {
  expect(getPromptCacheExpiresAt({ ageMs: 0, ttlSeconds: 0 }, 0, now)).toBe(
    now + defaultPromptCacheTtlSeconds * 1000,
  )
})

test('shows the minutes left, rounded up', () => {
  expect(getPromptCacheStatus(now + 41 * minute, now)).toEqual({
    label: '41m',
    title: 'Prompt cache warm, about 41 min left.',
  })
  expect(getPromptCacheStatus(now + 40 * minute + 1, now)?.label).toBe('41m')
  expect(getPromptCacheStatus(now + 1000, now)?.label).toBe('1m')
})

test('hides the indicator when the cache is cold', () => {
  expect(getPromptCacheStatus(0, now)).toBeUndefined()
  expect(getPromptCacheStatus(now, now)).toBeUndefined()
  expect(getPromptCacheStatus(now - 1, now)).toBeUndefined()
})

test('rerenders when the minutes left change and when the cache expires', () => {
  expect(getPromptCacheRefreshDelay(now + 41 * minute + 1500, now)).toBe(1550)
  expect(getPromptCacheRefreshDelay(now + 41 * minute, now)).toBe(minute + 50)
  expect(getPromptCacheRefreshDelay(now + 1000, now)).toBe(1050)
  expect(getPromptCacheRefreshDelay(now, now)).toBe(-1)
  expect(getPromptCacheRefreshDelay(0, now)).toBe(-1)
})
