import { expect, test } from '@jest/globals'
import { getWebFetchUrl } from '../src/parts/GetWebFetchUrl/GetWebFetchUrl.ts'

test('returns the full URL of a WebFetch call', () => {
  expect(getWebFetchUrl('{"url":"https://example.com/docs/getting-started?x=1","prompt":"Summarize"}')).toBe(
    'https://example.com/docs/getting-started?x=1',
  )
  expect(getWebFetchUrl('{"url":"  https://example.com/  "}')).toBe('https://example.com/')
})

test('returns an empty string without a URL', () => {
  expect(getWebFetchUrl('{"prompt":"Summarize"}')).toBe('')
  expect(getWebFetchUrl('{"url":42}')).toBe('')
  expect(getWebFetchUrl('{"url":"https://example.com/')).toBe('')
  expect(getWebFetchUrl('')).toBe('')
})
